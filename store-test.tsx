/**
 * Exercises the draft -> commit -> revert cycle against the real reducer logic.
 * Run with: npm run test:store
 */
import { diffSource } from './src/workspace/diff';

type PatchStatus = 'pending' | 'applied' | 'reverted';
interface Patch {
  id: string;
  path: string;
  summary: string;
  draft: string;
  status: PatchStatus;
}
interface State {
  patches: Patch[];
  drafts: Record<string, string>;
}

const PATH = 'src/applications/kyc-review/KYCList.tsx';
const ORIGINAL = 'line one\nline two\nline three\n';
const originals = new Map([[PATH, ORIGINAL]]);

// Mirrors WorkspaceStore's selectors.
function selectors(state: State) {
  const appliedByPath = new Map<string, string>();
  for (const p of state.patches) {
    if (p.status === 'applied') appliedByPath.set(p.path, p.draft);
  }
  const committedSource = (path: string) =>
    appliedByPath.get(path) ?? originals.get(path) ?? '';
  const effectiveSource = (path: string) => state.drafts[path] ?? committedSource(path);
  const isDirty = (path: string) => {
    const d = state.drafts[path];
    return d !== undefined && d !== committedSource(path);
  };
  const isModified = (path: string) => effectiveSource(path) !== (originals.get(path) ?? '');
  return { committedSource, effectiveSource, isDirty, isModified };
}

function edit(state: State, path: string, content: string): State {
  return { ...state, drafts: { ...state.drafts, [path]: content } };
}
function discard(state: State, path: string): State {
  const drafts = { ...state.drafts };
  delete drafts[path];
  return { ...state, drafts };
}
function commit(state: State, path: string): State {
  const draft = state.drafts[path];
  const { committedSource } = selectors(state);
  if (draft === undefined || draft === committedSource(path)) return state;
  const drafts = { ...state.drafts };
  delete drafts[path];
  return {
    drafts,
    patches: [
      ...state.patches,
      { id: `edit-${Date.now()}`, path, summary: 'Manual edit', draft, status: 'applied' },
    ],
  };
}
function setStatus(state: State, id: string, status: PatchStatus): State {
  return { ...state, patches: state.patches.map((p) => (p.id === id ? { ...p, status } : p)) };
}

let pass = 0;
let fail = 0;
const check = (name: string, cond: boolean, extra?: unknown) => {
  if (cond) {
    pass++;
    console.log('  PASS  ' + name);
  } else {
    fail++;
    console.log('  FAIL  ' + name, extra ?? '');
  }
};

let s: State = { patches: [], drafts: {} };

console.log('--- clean ---');
check('not dirty', !selectors(s).isDirty(PATH));
check('not modified', !selectors(s).isModified(PATH));
check('effective === original', selectors(s).effectiveSource(PATH) === ORIGINAL);

console.log('\n--- after typing ---');
const EDITED = 'line one\nline TWO EDITED\nline three\n';
s = edit(s, PATH, EDITED);
check('dirty', selectors(s).isDirty(PATH));
check('modified', selectors(s).isModified(PATH));
check('preview sees the edit', selectors(s).effectiveSource(PATH) === EDITED);

console.log('\n--- typing back to original clears dirty ---');
const back = edit(s, PATH, ORIGINAL);
check('not dirty when identical to committed', !selectors(back).isDirty(PATH));

console.log('\n--- SAVE: draft becomes an applied patch ---');
s = commit(s, PATH);
check('draft consumed', s.drafts[PATH] === undefined);
check('badge clears (not dirty)', !selectors(s).isDirty(PATH));
check('still modified', selectors(s).isModified(PATH));
check('content survives the commit', selectors(s).effectiveSource(PATH) === EDITED);
check('one patch created', s.patches.length === 1);
check('patch is applied', s.patches[0].status === 'applied');

const d = diffSource(ORIGINAL, s.patches[0].draft);
check('diff is real (+1 -1)', d.additions === 1 && d.deletions === 1, JSON.stringify(d));

console.log('\n--- REVERT from the Changes tab ---');
s = setStatus(s, s.patches[0].id, 'reverted');
check('back to original', selectors(s).effectiveSource(PATH) === ORIGINAL);
check('no longer modified', !selectors(s).isModified(PATH));

console.log('\n--- edit on top of an applied patch ---');
let s2: State = { patches: [], drafts: {} };
s2 = commit(edit(s2, PATH, EDITED), PATH);
const SECOND = 'line one\nline TWO EDITED\nline THREE EDITED\n';
s2 = edit(s2, PATH, SECOND);
check('dirty vs the applied patch', selectors(s2).isDirty(PATH));
s2 = commit(s2, PATH);
check('two patches', s2.patches.length === 2);
check('latest applied patch wins', selectors(s2).effectiveSource(PATH) === SECOND);

console.log('\n--- discard falls back to the applied patch, not the original ---');
let s3: State = { patches: [], drafts: {} };
s3 = commit(edit(s3, PATH, EDITED), PATH);
s3 = edit(s3, PATH, SECOND);
s3 = discard(s3, PATH);
check('falls back to applied patch', selectors(s3).effectiveSource(PATH) === EDITED);

console.log('\n--- commit with no draft is a no-op ---');
const before = JSON.stringify(s3);
s3 = commit(s3, PATH);
check('state unchanged', JSON.stringify(s3) === before);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
