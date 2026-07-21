import { useMemo, useState } from 'react';
import { App } from '../types';
import { useWorkspace } from '../workspace/WorkspaceStore';
import { diffSource, hunkHeader } from '../workspace/diff';
import { PatchStatus } from '../workspace/patches';
import { EmptyState } from './EmptyState';
import { CheckCircle, Clock, GitCompare, RefreshCw, X } from 'lucide-react';

function StatusIcon({ status }: { status: PatchStatus }) {
  if (status === 'applied')
    return <CheckCircle size={14} strokeWidth={1.5} className="shrink-0 text-success" />;
  if (status === 'reverted')
    return <X size={14} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />;
  return <Clock size={14} strokeWidth={1.5} className="shrink-0 text-warning" />;
}

export function ChangesView({ app }: { app: App }) {
  const { patchesForApp, originalSource, applyPatch, revertPatch } = useWorkspace();

  const changes = patchesForApp(app.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreatingPR, setIsCreatingPR] = useState(false);

  // Every diff is computed from the real file on disk against the patch draft,
  // so the +/- counts shown are measured rather than authored.
  const diffs = useMemo(() => {
    const map = new Map<string, ReturnType<typeof diffSource>>();
    for (const patch of changes) {
      map.set(patch.id, diffSource(originalSource(patch.path), patch.draft));
    }
    return map;
  }, [changes, originalSource]);

  if (changes.length === 0) {
    return (
      <EmptyState
        icon={GitCompare}
        eyebrow="Clean"
        title="No pending changes"
        description="Ask Devin in the chat panel to modify this application. Proposed edits appear here for review before they touch the code."
      />
    );
  }

  const selected = changes.find((c) => c.id === selectedId) ?? changes[0];
  const selectedDiff = diffs.get(selected.id);

  const totals = changes.reduce(
    (acc, c) => {
      const d = diffs.get(c.id);
      return { add: acc.add + (d?.additions ?? 0), del: acc.del + (d?.deletions ?? 0) };
    },
    { add: 0, del: 0 }
  );

  const appliedCount = changes.filter((c) => c.status === 'applied').length;
  const pendingCount = changes.filter((c) => c.status === 'pending').length;

  const handleCreatePR = () => {
    setIsCreatingPR(true);
    setTimeout(() => setIsCreatingPR(false), 2000);
  };

  return (
    <div className="flex h-full">
      {/* Change list */}
      <div className="flex w-96 shrink-0 flex-col border-r border-border bg-background">
        <div className="border-b border-border px-5 py-5">
          <span className="accent-bar mb-4" />
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            Devin Modifications
          </h2>
          <p className="label-mono mt-2">Review AI-generated changes</p>
        </div>

        <div className="flex-1 overflow-y-auto">
          {changes.map((change) => {
            const active = change.id === selected.id;
            const d = diffs.get(change.id);
            return (
              <button
                key={change.id}
                onClick={() => setSelectedId(change.id)}
                aria-current={active ? 'true' : undefined}
                className={`relative w-full border-b border-border px-5 py-4 text-left transition-colors duration-150 ease-crisp ${
                  active ? 'bg-muted' : 'hover:bg-muted/50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 h-full w-0.5 bg-accent transition-transform duration-150 ease-crisp ${
                    active ? 'scale-y-100' : 'scale-y-0'
                  }`}
                />
                <div className="mb-2 flex items-start justify-between gap-3">
                  <span className="truncate font-mono text-xs text-foreground">
                    {change.path.split('/').pop()}
                  </span>
                  <StatusIcon status={change.status} />
                </div>

                <p className="line-clamp-2 text-sm leading-normal text-muted-foreground">
                  {change.summary}
                </p>

                <div className="mt-3 flex items-center justify-between font-mono text-[0.6875rem]">
                  <span className="flex items-center gap-2">
                    <span className="text-success">+{d?.additions ?? 0}</span>
                    <span className="text-critical">&minus;{d?.deletions ?? 0}</span>
                  </span>
                  {change.reviewer && (
                    <span className="truncate text-muted-foreground">by {change.reviewer}</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="shrink-0 border-t border-border px-5 py-5">
          <div className="mb-4 flex items-center justify-between font-mono text-xs">
            <span className="label-mono">
              {changes.length} file{changes.length === 1 ? '' : 's'} changed
            </span>
            <span className="flex items-center gap-2">
              <span className="text-success">+{totals.add}</span>
              <span className="text-critical">&minus;{totals.del}</span>
            </span>
          </div>

          <div className="mb-5 flex items-center gap-2">
            <span className="badge badge-success">{appliedCount} Applied</span>
            <span className="badge badge-warning">{pendingCount} Pending</span>
          </div>

          <button
            onClick={handleCreatePR}
            disabled={isCreatingPR || appliedCount === 0}
            className="btn-primary w-full"
            title={appliedCount === 0 ? 'Apply at least one change first' : undefined}
          >
            {isCreatingPR ? (
              <>
                <RefreshCw size={14} strokeWidth={1.5} className="animate-spin" />
                Creating&hellip;
              </>
            ) : (
              <>
                <GitCompare size={14} strokeWidth={1.5} />
                Create Pull Request
              </>
            )}
          </button>
        </div>
      </div>

      {/* Diff */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-border px-4">
          <span className="truncate font-mono text-xs text-muted-foreground">{selected.path}</span>

          <div className="flex shrink-0 items-center gap-3">
            {selected.status === 'pending' ? (
              <>
                <button
                  onClick={() => applyPatch(selected.id)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-success transition-opacity duration-150 ease-crisp hover:opacity-70"
                >
                  <CheckCircle size={13} strokeWidth={1.5} /> Apply
                </button>
                <span aria-hidden="true" className="h-4 w-px bg-border" />
                <button
                  onClick={() => revertPatch(selected.id)}
                  className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-critical transition-opacity duration-150 ease-crisp hover:opacity-70"
                >
                  <X size={13} strokeWidth={1.5} /> Reject
                </button>
              </>
            ) : (
              <>
                <span className={`badge ${selected.status === 'applied' ? 'badge-success' : ''}`}>
                  {selected.status}
                </span>
                <button
                  onClick={() =>
                    selected.status === 'applied'
                      ? revertPatch(selected.id)
                      : applyPatch(selected.id)
                  }
                  className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp hover:text-foreground"
                >
                  {selected.status === 'applied' ? 'Revert' : 'Apply'}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="border-b border-border px-4 py-4">
            <p className="text-sm leading-normal text-foreground">{selected.summary}</p>
            <p className="label-mono mt-2">
              <span className="text-success">+{selectedDiff?.additions ?? 0} added</span>
              <span className="mx-2 text-border">/</span>
              <span className="text-critical">&minus;{selectedDiff?.deletions ?? 0} removed</span>
              {selected.reviewer && (
                <>
                  <span className="mx-2 text-border">/</span>
                  reviewed by {selected.reviewer}
                </>
              )}
            </p>
          </div>

          {selected.status === 'applied' && (
            <p className="label-mono border-b border-border px-4 py-3 text-accent">
              Applied &mdash; the Code tab now shows this version
            </p>
          )}

          <div className="font-mono text-xs">
            {selectedDiff?.hunks.map((hunk, hunkIndex) => (
              <div key={hunkIndex}>
                <div className="bg-muted px-4 py-1.5 text-accent">{hunkHeader(hunk)}</div>
                {hunk.lines.map((line, lineIndex) => (
                  <div
                    key={lineIndex}
                    className={`flex gap-4 px-4 leading-6 ${
                      line.type === 'add'
                        ? 'bg-success/10 text-success'
                        : line.type === 'remove'
                          ? 'bg-critical/10 text-critical'
                          : 'text-muted-foreground'
                    }`}
                  >
                    <span className="w-8 shrink-0 select-none text-right opacity-40">
                      {line.oldLine ?? ''}
                    </span>
                    <span className="w-8 shrink-0 select-none text-right opacity-40">
                      {line.newLine ?? ''}
                    </span>
                    <span className="shrink-0 select-none">
                      {line.type === 'add' ? '+' : line.type === 'remove' ? '−' : ' '}
                    </span>
                    <pre className="whitespace-pre-wrap break-all">{line.text}</pre>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
