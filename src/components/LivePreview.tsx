import { createElement, useMemo } from 'react';
import { AppId } from '../types';
import { useAppFiles } from '../workspace/WorkspaceStore';
import { CompileError } from '../workspace/compile';
import { EvaluateError, ResolveError, evaluateApp, hashSources } from '../workspace/runtime';
import { PreviewErrorBoundary } from './PreviewErrorBoundary';
import { AlertTriangle } from 'lucide-react';

interface FailureProps {
  phase: string;
  title: string;
  detail: string;
  location?: string;
  onRetry?: () => void;
}

function Failure({ phase, title, detail, location, onRetry }: FailureProps) {
  return (
    <div className="border border-critical/50 p-6">
      <div className="mb-4 flex items-center gap-3">
        <AlertTriangle size={18} strokeWidth={1.5} className="shrink-0 text-critical" />
        <span className="label-mono text-critical">{phase}</span>
      </div>
      <h3 className="text-xl font-semibold tracking-tight text-foreground">{title}</h3>
      {location && <p className="mt-2 font-mono text-xs text-muted-foreground">{location}</p>}
      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-words border border-border bg-muted p-4 font-mono text-xs leading-6 text-critical">
        {detail}
      </pre>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary mt-6">
          Retry render
        </button>
      )}
    </div>
  );
}

/**
 * Compiles the application's current source — original files with any applied
 * patches overlaid — and renders the result.
 *
 * The three failure modes are reported separately because they mean different
 * things: the source didn't parse, a module failed to load, or the component
 * threw while rendering.
 */
interface LivePreviewProps {
  appId: AppId;
  /**
   * Bumping this forces a fresh compile and a clean remount even when the
   * source is unchanged. Source edits rebuild on their own via the content
   * hash — this is for discarding the previewed app's own state.
   */
  rebuildNonce?: number;
}

function LivePreview({ appId, rebuildNonce = 0 }: LivePreviewProps) {
  const files = useAppFiles(appId);

  const sources = useMemo(
    () => files.map((f) => ({ path: f.path, content: f.content })),
    [files]
  );

  // Keying on the content hash means a source change produces a genuinely new
  // component instance; without it React would reuse the old one and carry
  // stale hook state across recompiles.
  const hash = useMemo(() => hashSources(sources), [sources]);
  const instanceKey = `${hash}:${rebuildNonce}`;

  const result = useMemo(() => {
    try {
      return { Component: evaluateApp(appId, sources), error: null as Error | null };
    } catch (error) {
      return { Component: null, error: error as Error };
    }
    // `instanceKey` stands in for `sources`: same content and nonce, same result.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId, instanceKey]);

  if (result.error) {
    const error = result.error;

    if (error instanceof CompileError) {
      return (
        <Failure
          phase="Compile error"
          title="This source didn't parse"
          location={
            error.line !== undefined
              ? `${error.path}:${error.line}${error.column !== undefined ? `:${error.column}` : ''}`
              : error.path
          }
          detail={error.message}
        />
      );
    }

    if (error instanceof ResolveError) {
      return (
        <Failure
          phase="Unresolved import"
          title={`Cannot resolve "${error.specifier}"`}
          location={error.importer}
          detail={`The preview runtime only provides react, react/jsx-runtime, lucide-react, and modules inside src/applications.\n\nAdd "${error.specifier}" to the runtime's module map to make it available here.`}
        />
      );
    }

    if (error instanceof EvaluateError) {
      return (
        <Failure
          phase="Evaluation error"
          title="A module threw while loading"
          location={error.path}
          detail={error.message}
        />
      );
    }

    return <Failure phase="Preview error" title="Preview failed" detail={error.message} />;
  }

  const Component = result.Component!;

  return (
    <PreviewErrorBoundary
      key={instanceKey}
      fallback={(error, reset) => (
        <Failure
          phase="Render error"
          title="The component threw while rendering"
          detail={error.stack ?? error.message}
          onRetry={reset}
        />
      )}
    >
      {createElement(Component)}
    </PreviewErrorBoundary>
  );
}

/* Default export so Workspace can pull this in with React.lazy. The compiler
   (sucrase, ~212 KB) and the lucide namespace import needed to resolve any
   icon a patch might introduce (~395 KB) both live behind this boundary, so
   they ship as a separate chunk fetched when the Preview tab is first opened
   rather than on initial page load. */
export default LivePreview;
