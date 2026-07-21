import { createContext, useContext, useMemo, useReducer } from 'react';
import { AppId } from '../types';
import { getAppSources, sourceFiles } from './sources';
import { Patch, PatchStatus, seedPatches } from './patches';

interface State {
  patches: Patch[];
  /** Unsaved editor buffers, keyed by path. Layered over applied patches. */
  drafts: Record<string, string>;
}

type Action =
  | { type: 'PROPOSE'; patch: Omit<Patch, 'status' | 'proposedAt'> }
  | { type: 'PROPOSE_APPLIED'; patch: Omit<Patch, 'status' | 'proposedAt'> }
  | { type: 'SET_STATUS'; id: string; status: PatchStatus }
  | { type: 'EDIT'; path: string; content: string }
  | { type: 'DISCARD_DRAFT'; path: string }
  | { type: 'RESET' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'PROPOSE':
      return {
        ...state,
        patches: [
          ...state.patches,
          { ...action.patch, status: 'pending', proposedAt: new Date().toISOString() },
        ],
      };

    case 'SET_STATUS': {
      const target = state.patches.find((p) => p.id === action.id);
      // Applying a patch to a file with an open draft would leave the draft
      // shadowing the very change the user just accepted. The explicit action
      // wins, so the buffer is dropped.
      const drafts = { ...state.drafts };
      if (target && action.status === 'applied') delete drafts[target.path];

      return {
        drafts,
        patches: state.patches.map((p) =>
          p.id === action.id ? { ...p, status: action.status } : p
        ),
      };
    }

    case 'PROPOSE_APPLIED': {
      // The draft becomes the patch, so the buffer is consumed — leaving it
      // would shadow the very patch it just produced.
      const drafts = { ...state.drafts };
      delete drafts[action.patch.path];
      return {
        drafts,
        patches: [
          ...state.patches,
          { ...action.patch, status: 'applied', proposedAt: new Date().toISOString() },
        ],
      };
    }

    case 'EDIT':
      return { ...state, drafts: { ...state.drafts, [action.path]: action.content } };

    case 'DISCARD_DRAFT': {
      const drafts = { ...state.drafts };
      delete drafts[action.path];
      return { ...state, drafts };
    }

    case 'RESET':
      return { patches: seedPatches, drafts: {} };
  }
}

interface WorkspaceContextValue {
  patches: Patch[];
  /** Patches touching a given app, in proposal order. */
  patchesForApp: (appId: AppId) => Patch[];
  /**
   * Source as it stands now: the most recently applied patch for the file, or
   * the original on disk. This is what both the Code tab and (in Stage 3) the
   * compiler read from.
   */
  effectiveSource: (path: string) => string;
  /** The unmodified file as it exists on disk — the diff baseline. */
  originalSource: (path: string) => string;
  /** True when a draft or applied patch has moved the file off its original. */
  isModified: (path: string) => boolean;
  /** True when an unsaved editor buffer differs from what's underneath it. */
  isDirty: (path: string) => boolean;
  proposePatch: (patch: Omit<Patch, 'status' | 'proposedAt'>) => void;
  applyPatch: (id: string) => void;
  revertPatch: (id: string) => void;
  /** Record an editor buffer for a file. */
  editSource: (path: string, content: string) => void;
  /** Throw the buffer away, falling back to the applied patch or the original. */
  discardDraft: (path: string) => void;
  /**
   * Turn an open draft into an applied patch so it shows up in the Changes tab
   * with a real diff. Returns false when there's nothing to commit.
   */
  commitDraft: (path: string, summary?: string) => boolean;
  resetAll: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { patches: seedPatches, drafts: {} });

  const value = useMemo<WorkspaceContextValue>(() => {
    const originals = new Map(sourceFiles.map((f) => [f.path, f.content]));

    // Last applied patch wins, so re-applying a newer patch to the same file
    // supersedes an older one rather than the order being ambiguous.
    const appliedByPath = new Map<string, string>();
    for (const patch of state.patches) {
      if (patch.status === 'applied') appliedByPath.set(patch.path, patch.draft);
    }

    /** What a file looks like with patches applied but before editor drafts. */
    const committedSource = (path: string) =>
      appliedByPath.get(path) ?? originals.get(path) ?? '';

    // Drafts sit on top: an open buffer is what you see and what compiles.
    const effectiveSource = (path: string) => state.drafts[path] ?? committedSource(path);

    const isDirty = (path: string) => {
      const draft = state.drafts[path];
      return draft !== undefined && draft !== committedSource(path);
    };

    return {
      patches: state.patches,
      patchesForApp: (appId) => state.patches.filter((p) => p.appId === appId),
      effectiveSource,
      originalSource: (path) => originals.get(path) ?? '',
      isModified: (path) => effectiveSource(path) !== (originals.get(path) ?? ''),
      isDirty,
      proposePatch: (patch) => dispatch({ type: 'PROPOSE', patch }),
      applyPatch: (id) => dispatch({ type: 'SET_STATUS', id, status: 'applied' }),
      revertPatch: (id) => dispatch({ type: 'SET_STATUS', id, status: 'reverted' }),
      editSource: (path, content) => dispatch({ type: 'EDIT', path, content }),
      discardDraft: (path) => dispatch({ type: 'DISCARD_DRAFT', path }),
      commitDraft: (path, summary) => {
        const draft = state.drafts[path];
        if (draft === undefined || draft === committedSource(path)) return false;

        const file = sourceFiles.find((f) => f.path === path);
        if (!file) return false;

        // Lands as 'applied' rather than 'pending': the user wrote this code, so
        // it's already in effect — the Changes entry is a record to review and
        // revert, not a proposal awaiting approval.
        dispatch({
          type: 'PROPOSE_APPLIED',
          patch: {
            id: `edit-${path}-${Date.now()}`,
            path,
            appId: file.appId,
            summary: summary ?? `Manual edit to ${path.split('/').pop()}`,
            draft,
            reviewer: 'You',
            reviewedAt: new Date().toISOString(),
          },
        });
        return true;
      },
      resetAll: () => dispatch({ type: 'RESET' }),
    };
  }, [state.patches, state.drafts]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace must be used within a WorkspaceProvider');
  return ctx;
}

/**
 * An app's files with pending patches overlaid — the list the Code tab renders.
 */
export function useAppFiles(appId: AppId) {
  const { effectiveSource, isModified, isDirty } = useWorkspace();

  return useMemo(
    () =>
      getAppSources(appId).map((file) => {
        const content = effectiveSource(file.path);
        return {
          ...file,
          content,
          lineCount: content.split('\n').length,
          modified: isModified(file.path),
          dirty: isDirty(file.path),
        };
      }),
    [appId, effectiveSource, isModified, isDirty]
  );
}
