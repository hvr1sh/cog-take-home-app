import { AppId } from '../types';

/**
 * Real source for every file under `src/applications`, inlined at build time.
 *
 * This is the single source of truth for the Code tab. It replaces the
 * hand-maintained string literals that used to live in `Workspace.tsx`, which
 * were a copy of the source rather than the source itself — and had already
 * drifted from the files the Preview tab actually renders.
 *
 * Because the glob is resolved by Vite, adding or renaming a file under
 * `src/applications` shows up in the explorer with no further wiring.
 */
const rawModules = import.meta.glob('../applications/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface SourceFile {
  /** Repo-relative path, e.g. `src/applications/kyc-review/KYCList.tsx`. */
  path: string;
  /** Basename, e.g. `KYCList.tsx`. */
  name: string;
  /** Path relative to the app root, e.g. `hooks/useKYCData.ts`. */
  relativePath: string;
  appId: AppId;
  content: string;
  lineCount: number;
}

/**
 * Explorer ordering. The app's main component leads because it's what someone
 * opening the builder wants to read first; the `index.tsx` re-export wrapper is
 * only a few lines and ranks below it.
 */
function rank(relativePath: string): number {
  const nested = relativePath.includes('/');
  if (nested) return 3;
  if (relativePath === 'index.tsx') return 1;
  if (relativePath.endsWith('.tsx')) return 0;
  return 2;
}

function toSourceFile(globKey: string, content: string): SourceFile | null {
  // Glob keys arrive as `../applications/<appId>/<...>` relative to this file.
  const segments = globKey.replace('../applications/', '').split('/');
  const [appId, ...rest] = segments;
  if (!appId || rest.length === 0) return null;

  const relativePath = rest.join('/');
  return {
    path: `src/applications/${appId}/${relativePath}`,
    name: rest[rest.length - 1],
    relativePath,
    appId: appId as AppId,
    content,
    lineCount: content.split('\n').length,
  };
}

export const sourceFiles: SourceFile[] = Object.entries(rawModules)
  .map(([key, content]) => toSourceFile(key, content))
  .filter((f): f is SourceFile => f !== null)
  .sort(
    (a, b) =>
      a.appId.localeCompare(b.appId) ||
      rank(a.relativePath) - rank(b.relativePath) ||
      a.relativePath.localeCompare(b.relativePath)
  );

/** Files belonging to one application, in explorer order. */
export function getAppSources(appId: AppId): SourceFile[] {
  return sourceFiles.filter((f) => f.appId === appId);
}
