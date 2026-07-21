export type DiffLineType = 'context' | 'add' | 'remove';

export interface DiffLine {
  type: DiffLineType;
  text: string;
  /** 1-based line number in the original file (absent for added lines). */
  oldLine?: number;
  /** 1-based line number in the new file (absent for removed lines). */
  newLine?: number;
}

export interface Hunk {
  oldStart: number;
  newStart: number;
  lines: DiffLine[];
}

export interface FileDiff {
  hunks: Hunk[];
  additions: number;
  deletions: number;
}

/**
 * Longest-common-subsequence table over lines, walked backwards.
 *
 * Sources here are a few hundred lines, so the O(n·m) table is comfortably
 * small; a Uint32Array keeps it to ~4 bytes per cell rather than boxing every
 * entry in a nested JS array.
 */
function buildLcsTable(a: string[], b: string[]): Uint32Array {
  const width = b.length + 1;
  const table = new Uint32Array((a.length + 1) * width);

  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + (j + 1)] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + (j + 1)]);
    }
  }
  return table;
}

/** Full line-by-line diff with no context trimming. */
function diffLines(a: string[], b: string[]): DiffLine[] {
  const table = buildLcsTable(a, b);
  const width = b.length + 1;
  const out: DiffLine[] = [];

  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ type: 'context', text: a[i], oldLine: i + 1, newLine: j + 1 });
      i++;
      j++;
    } else if (table[(i + 1) * width + j] >= table[i * width + (j + 1)]) {
      out.push({ type: 'remove', text: a[i], oldLine: i + 1 });
      i++;
    } else {
      out.push({ type: 'add', text: b[j], newLine: j + 1 });
      j++;
    }
  }
  while (i < a.length) out.push({ type: 'remove', text: a[i], oldLine: ++i });
  while (j < b.length) out.push({ type: 'add', text: b[j], newLine: ++j });

  return out;
}

/**
 * Diff two sources, collapsing unchanged regions to `contextLines` on either
 * side of each change so the UI shows hunks rather than the whole file.
 */
export function diffSource(original: string, draft: string, contextLines = 3): FileDiff {
  if (original === draft) return { hunks: [], additions: 0, deletions: 0 };

  const lines = diffLines(original.split('\n'), draft.split('\n'));

  const additions = lines.filter((l) => l.type === 'add').length;
  const deletions = lines.filter((l) => l.type === 'remove').length;

  // Mark every line within `contextLines` of a change as worth keeping.
  const keep = new Array<boolean>(lines.length).fill(false);
  lines.forEach((line, index) => {
    if (line.type === 'context') return;
    const from = Math.max(0, index - contextLines);
    const to = Math.min(lines.length - 1, index + contextLines);
    for (let k = from; k <= to; k++) keep[k] = true;
  });

  const hunks: Hunk[] = [];
  let current: Hunk | null = null;

  lines.forEach((line, index) => {
    if (!keep[index]) {
      current = null;
      return;
    }
    if (!current) {
      current = {
        oldStart: line.oldLine ?? 0,
        newStart: line.newLine ?? 0,
        lines: [],
      };
      hunks.push(current);
    }
    current.lines.push(line);
  });

  return { hunks, additions, deletions };
}

/** `@@ -a,b +c,d @@` header for a hunk. */
export function hunkHeader(hunk: Hunk): string {
  const oldCount = hunk.lines.filter((l) => l.type !== 'add').length;
  const newCount = hunk.lines.filter((l) => l.type !== 'remove').length;
  return `@@ -${hunk.oldStart},${oldCount} +${hunk.newStart},${newCount} @@`;
}
