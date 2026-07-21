import { AppId } from '../types';
import { sourceFiles } from './sources';
import { SEEDS, applySeed } from './seeds';

export type PatchStatus = 'pending' | 'applied' | 'reverted';

export interface Patch {
  id: string;
  /** Repo-relative path, matching `SourceFile.path`. */
  path: string;
  appId: AppId;
  summary: string;
  /** Full replacement source for the file. */
  draft: string;
  status: PatchStatus;
  proposedAt: string;
  reviewer?: string;
  reviewedAt?: string;
}

/**
 * Turn the seed table into patches against the real files on disk.
 *
 * Because the drafts are produced by editing actual source, every diff the UI
 * renders is computed from two real strings rather than being authored by hand.
 */
function buildSeedPatches(): Patch[] {
  const byPath = new Map(sourceFiles.map((f) => [f.path, f]));

  return SEEDS.flatMap((seed, index) => {
    const file = byPath.get(seed.path);
    if (!file) return [];

    const draft = applySeed(file.content, seed);
    if (draft === null) {
      if (import.meta.env.DEV) {
        console.warn(
          `[workspace] Skipping seed patch for ${seed.path} — an anchor no longer matches exactly once.`
        );
      }
      return [];
    }

    return [
      {
        id: `seed-${index + 1}`,
        path: seed.path,
        appId: file.appId,
        summary: seed.summary,
        draft,
        status: 'pending' as const,
        proposedAt: '2024-01-15T10:30:00Z',
        reviewer: seed.reviewer,
        reviewedAt: seed.reviewedAt,
      },
    ];
  });
}

export const seedPatches: Patch[] = buildSeedPatches();
