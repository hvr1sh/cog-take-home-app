import { Suspense, lazy, useEffect, useState } from 'react';
import { App, AppId, BuilderView } from '../types';
import { mockApps } from '../mockData';
import { useAppFiles, useWorkspace } from '../workspace/WorkspaceStore';
import { EmptyState } from './EmptyState';
import { ChangesView } from './ChangesView';
import { CodeEditor } from './CodeEditor';

// The preview runtime bundles a TSX compiler and the full lucide icon set so
// patches can introduce new imports. That's ~600 KB nobody should pay for
// unless they open the Preview tab, so it loads on demand.
const LivePreview = lazy(() => import('./LivePreview'));
import { Check, CheckCircle, FileCode, GitCompare, Play, RotateCcw, Settings, X } from 'lucide-react';

interface WorkspaceProps {
  currentApp: AppId | null;
  currentView: BuilderView;
  isLoading: boolean;
  onViewChange: (view: BuilderView) => void;
}

const BUILDER_TABS: { view: BuilderView; icon: typeof FileCode; label: string }[] = [
  { view: 'code', icon: FileCode, label: 'Code' },
  { view: 'preview', icon: Play, label: 'Preview' },
  { view: 'changes', icon: GitCompare, label: 'Changes' },
];

export function Workspace({ currentApp, currentView, isLoading, onViewChange }: WorkspaceProps) {
  const app = currentApp ? mockApps.find(a => a.id === currentApp) : null;

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <div>
          {/* A sweeping accent rule rather than a spinner — a spinning ring
              would be the only circular element left in the system. */}
          <div className="mb-5 h-1 w-40 overflow-hidden bg-border">
            <div className="h-full w-1/3 animate-loading bg-accent" />
          </div>
          <p className="label-mono">Loading application</p>
        </div>
      </div>
    );
  }

  if (!app) {
    return (
      <EmptyState
        icon={FileCode}
        eyebrow="No selection"
        title="No application selected"
        description="Pick an application from the dashboard to read its source, preview it, and review Devin's changes."
      />
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'code':
        return <CodeView app={app} />;
      case 'preview':
        return <PreviewView app={app} />;
      case 'changes':
        return <ChangesView app={app} />;
      default:
        return <CodeView app={app} />;
    }
  };

  return (
    <main className="flex flex-1 flex-col overflow-hidden">
      {/* Underline tabs — the system's primary interactive affordance. */}
      <div
        role="tablist"
        aria-label="Builder view"
        className="flex h-11 shrink-0 items-stretch gap-6 border-b border-border bg-background px-4 md:px-6"
      >
        {BUILDER_TABS.map(({ view, icon: Icon, label }) => {
          const active = currentView === view;
          return (
            <button
              key={view}
              role="tab"
              aria-selected={active}
              onClick={() => onViewChange(view)}
              className={`relative inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider transition-colors duration-150 ease-crisp ${
                active ? 'text-accent' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={14} strokeWidth={1.5} />
              {label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-px h-0.5 bg-accent transition-transform duration-150 ease-crisp ${
                  active ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>
          );
        })}
      </div>
      <div className="flex-1 overflow-hidden">
        {renderContent()}
      </div>
    </main>
  );
}

function CodeView({ app }: { app: App }) {
  const files = useAppFiles(app.id);
  const { editSource, discardDraft, commitDraft } = useWorkspace();

  const [activeFile, setActiveFile] = useState(0);
  const [openTabs, setOpenTabs] = useState([0]);

  // Switching apps changes the file list, so any tab indices from the previous
  // app now point at the wrong files (or past the end).
  useEffect(() => {
    setActiveFile(0);
    setOpenTabs([0]);
  }, [app.id]);

  const handleFileClick = (index: number) => {
    setActiveFile(index);
    if (!openTabs.includes(index)) {
      setOpenTabs([...openTabs, index]);
    }
  };

  const closeTab = (index: number) => {
    const remaining = openTabs.filter((i) => i !== index);
    setOpenTabs(remaining);
    if (activeFile === index) {
      // Fall back to the nearest surviving tab rather than indexing into the
      // pre-close array, which could land on the tab just removed.
      setActiveFile(remaining[remaining.length - 1] ?? 0);
    }
  };

  if (files.length === 0) {
    return (
      <EmptyState
        icon={FileCode}
        eyebrow="No source"
        title="No files found"
        description={`Nothing matched src/applications/${app.id}. Check that the application directory exists.`}
      />
    );
  }

  const currentFile = files[activeFile];

  return (
    <div className="flex h-full">
      {/* File Tree */}
      <div className="w-60 shrink-0 overflow-y-auto border-r border-border bg-background">
        <div className="flex h-11 items-center justify-between border-b border-border pl-4 pr-2">
          <h3 className="label-mono">Explorer</h3>
          <button className="btn-icon h-8 w-8" aria-label="Explorer settings">
            <Settings size={14} strokeWidth={1.5} />
          </button>
        </div>

        <div className="py-3">
          <p className="label-mono px-4 py-1">src / applications / {app.id}</p>

          <div className="mt-2">
            {files.map((file, index) => {
              const active = activeFile === index;
              return (
                <button
                  key={file.path}
                  onClick={() => handleFileClick(index)}
                  aria-current={active ? 'true' : undefined}
                  className={`relative flex w-full items-center justify-between gap-2 py-2 pl-4 pr-3 text-left font-mono text-xs transition-colors duration-150 ease-crisp ${
                    active
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 h-full w-0.5 bg-accent transition-transform duration-150 ease-crisp ${
                      active ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />
                  <span className="flex min-w-0 items-center gap-2">
                    <FileCode size={13} strokeWidth={1.5} className="shrink-0" />
                    {/* relativePath, so nested files read as `hooks/useKYCData.ts`
                        rather than collapsing to an ambiguous basename. */}
                    <span className="truncate">{file.relativePath}</span>
                  </span>
                  {file.modified ? (
                    <span className="shrink-0 text-accent" title="Modified by an applied patch">
                      M
                    </span>
                  ) : (
                    <span className="shrink-0 text-muted-foreground" title={`${file.lineCount} lines`}>
                      {file.lineCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Code Editor */}
      <div className="flex-1 flex flex-col">
        {/* Tabs */}
        <div className="h-10 bg-card border-b border-border flex items-center px-2 overflow-x-auto">
          {openTabs.map((tabIndex) => {
            const active = activeFile === tabIndex;
            return (
              /* Two sibling buttons in a wrapper. Previously the close control
                 was nested inside the tab button — invalid HTML, and clicking
                 it also selected the tab. */
              <div
                key={tabIndex}
                className={`group relative flex items-center transition-colors duration-150 ease-crisp ${
                  active ? 'text-accent' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <button
                  onClick={() => setActiveFile(tabIndex)}
                  className="inline-flex items-center gap-2 py-2 pl-3 pr-1 font-mono text-xs"
                >
                  <FileCode size={13} strokeWidth={1.5} />
                  <span>{files[tabIndex].name}</span>
                  {files[tabIndex].modified && (
                    <span aria-label="Modified" className="h-1.5 w-1.5 shrink-0 bg-accent" />
                  )}
                </button>
                <button
                  onClick={() => closeTab(tabIndex)}
                  className="p-1.5 opacity-0 transition-opacity duration-150 ease-crisp hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
                  aria-label={`Close ${files[tabIndex].name}`}
                >
                  <X size={12} strokeWidth={1.5} />
                </button>
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px h-0.5 bg-accent transition-transform duration-150 ease-crisp ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Editor Header */}
        <div className="flex h-10 shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4">
          <span className="truncate font-mono text-xs text-muted-foreground">
            {currentFile.path}
          </span>
          <div className="flex shrink-0 items-center gap-3">
            {/* "Draft", not "Unsaved" — edits are already live in the preview.
                What's pending is recording them as a reviewable change. */}
            {currentFile.dirty ? (
              <span className="badge badge-warning">Draft</span>
            ) : (
              currentFile.modified && <span className="badge badge-info">Modified</span>
            )}
            <span className="label-mono">{currentFile.lineCount} lines</span>

            {currentFile.dirty && (
              <>
                <button
                  onClick={() => commitDraft(currentFile.path)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-success transition-opacity duration-150 ease-crisp hover:opacity-70"
                  title="Record these edits as a reviewable change in the Changes tab"
                >
                  <Check size={13} strokeWidth={1.5} />
                  Save
                </button>
                <span aria-hidden="true" className="h-4 w-px bg-border" />
                <button
                  onClick={() => discardDraft(currentFile.path)}
                  className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp hover:text-foreground"
                  title="Discard edits and fall back to the applied patch or the original file"
                >
                  Discard
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <CodeEditor
            // Remount on file switch so the buffer and scroll position reset
            // rather than carrying over from the previous file.
            key={currentFile.path}
            value={currentFile.content}
            onChange={(content) => editSource(currentFile.path, content)}
          />
        </div>
      </div>
    </div>
  );
}

function PreviewView({ app }: { app: App }) {
  const files = useAppFiles(app.id);
  const modifiedCount = files.filter((f) => f.modified).length;

  // Applied patches rebuild the preview on their own. This is for throwing away
  // the previewed app's own state — active filters, selections, whatever the
  // mock hooks have loaded — without leaving the tab.
  const [rebuildNonce, setRebuildNonce] = useState(0);

  return (
    <div className="h-full overflow-auto bg-background">
      <div className="mx-auto max-w-7xl px-6 py-8 md:px-8">
        <header className="mb-10 flex items-start justify-between gap-6 border-b border-border pb-6">
          <div>
            <span className="accent-bar mb-5" />
            <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              {app.name}
            </h2>
            <p className="mt-3 max-w-xl text-base leading-normal text-muted-foreground">
              {app.description}
            </p>
          </div>
          {/* The badge distinguishes "running the committed source" from
              "running your applied patches" — otherwise a live preview that
              reflects edits is indistinguishable from one that doesn't. */}
          <div className="flex shrink-0 items-center gap-4">
            <button
              onClick={() => setRebuildNonce((n) => n + 1)}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp hover:text-foreground"
              title="Recompile and remount, discarding the preview's current state"
            >
              <RotateCcw size={13} strokeWidth={1.5} />
              Rebuild
            </button>
            <span
              className={`badge gap-1.5 ${modifiedCount > 0 ? 'badge-info' : 'badge-success'}`}
            >
              <CheckCircle size={11} strokeWidth={1.5} />
              {modifiedCount > 0
                ? `Live · ${modifiedCount} patched file${modifiedCount === 1 ? '' : 's'}`
                : 'Live'}
            </span>
          </div>
        </header>

        <Suspense
          fallback={
            <div className="py-16">
              <div className="mb-5 h-1 w-40 overflow-hidden bg-border">
                <div className="h-full w-1/3 animate-loading bg-accent" />
              </div>
              <p className="label-mono">Loading preview runtime</p>
            </div>
          }
        >
          <LivePreview appId={app.id} rebuildNonce={rebuildNonce} />
        </Suspense>
      </div>
    </div>
  );
}

