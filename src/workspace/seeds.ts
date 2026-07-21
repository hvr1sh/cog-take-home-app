/**
 * Seed change proposals, expressed as anchored edits against the real files.
 *
 * Kept free of any Vite-specific imports (notably `sources.ts`, which uses
 * `import.meta.glob`) so this module can be exercised directly by tests.
 */

export interface SeedEdit {
  anchor: string;
  replacement: string;
}

export interface SeedSpec {
  path: string;
  summary: string;
  /** Applied in order; every anchor must match exactly once. */
  edits: SeedEdit[];
  reviewer?: string;
  reviewedAt?: string;
}

export const SEEDS: SeedSpec[] = [
  {
    // Deliberately a *visible* change: applying this adds a control the preview
    // actually renders, so the code -> preview loop is observable rather than
    // something you have to take on faith.
    path: 'src/applications/kyc-review/KYCList.tsx',
    summary: 'Add a Clear Filters control so reviewers can reset the queue in one action',
    edits: [
      {
        anchor: '  const countries = Array.from(new Set(data.map(r => r.country)));',
        replacement: `  const countries = Array.from(new Set(data.map(r => r.country)));

  const hasActiveFilters =
    searchQuery !== '' || riskFilter !== 'all' || statusFilter !== 'all' || countryFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setRiskFilter('all');
    setStatusFilter('all');
    setCountryFilter('all');
  };`,
      },
      {
        anchor: `              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>`,
        replacement: `              {countries.map(country => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>

            <button
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp hover:text-foreground disabled:opacity-40"
            >
              Clear Filters
            </button>`,
      },
    ],
  },
  {
    path: 'src/applications/kyc-review/hooks/useKYCData.ts',
    summary: 'Expose a high-risk count so the stat band does not recompute it on every render',
    edits: [
      {
        anchor: '  return { data, loading, error };',
        replacement: `  const highRiskCount = data.filter(record => record.riskLevel === 'high').length;

  return { data, loading, error, highRiskCount };`,
      },
    ],
    reviewer: 'Jane Smith',
    reviewedAt: '2024-01-15T10:30:00Z',
  },
  {
    path: 'src/applications/refunds/hooks/useRefundsData.ts',
    summary: 'Return a pending-request count alongside the existing stats',
    edits: [
      {
        anchor: '  return { requests, stats, loading, error };',
        replacement: `  const pendingCount = requests.filter(request => request.status === 'pending').length;

  return { requests, stats, loading, error, pendingCount };`,
      },
    ],
  },
  {
    path: 'src/applications/feature-flags/hooks/useFeatureFlags.ts',
    summary: 'Return an enabled-flag count to avoid duplicating the filter in the panel',
    edits: [
      {
        anchor: '  return { flags, loading, error };',
        replacement: `  const enabledCount = flags.filter(flag => flag.enabled).length;

  return { flags, loading, error, enabledCount };`,
      },
    ],
    reviewer: 'Sarah Williams',
    reviewedAt: '2024-01-15T11:15:00Z',
  },
];

/**
 * Apply a seed's edits to a file's contents.
 *
 * Returns null when any anchor fails to match exactly once — zero means the
 * file has moved on, more than one means the anchor is ambiguous and could
 * patch the wrong place. Either way it's safer to drop the seed than to show a
 * diff that doesn't correspond to a real edit.
 */
export function applySeed(content: string, seed: SeedSpec): string | null {
  let draft = content;
  for (const edit of seed.edits) {
    if (draft.split(edit.anchor).length - 1 !== 1) return null;
    draft = draft.replace(edit.anchor, edit.replacement);
  }
  return draft;
}
