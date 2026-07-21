import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as fs from 'fs';
import * as path from 'path';
import { evaluateApp, hashSources, ResolveError } from './src/workspace/runtime';
import { compile } from './src/workspace/compile';
import { SEEDS, applySeed } from './src/workspace/seeds';

const ROOT = process.cwd();
const APPS = path.join(ROOT, 'src/applications');

type File = { path: string; content: string };

function readAppFiles(): File[] {
  const files: File[] = [];
  (function walk(dir: string) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(e.name)) {
        files.push({
          path: path.relative(ROOT, p).split(path.sep).join('/'),
          content: fs.readFileSync(p, 'utf8'),
        });
      }
    }
  })(APPS);
  return files;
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

const files = readAppFiles();
const render = (fs_: File[], appId: 'kyc-review' | 'refunds' | 'feature-flags') =>
  renderToStaticMarkup(createElement(evaluateApp(appId, fs_)));

console.log(`loaded ${files.length} source files\n`);

console.log('--- pipeline ---');
for (const appId of ['kyc-review', 'refunds', 'feature-flags'] as const) {
  try {
    check(`${appId}: compiles, evaluates, renders`, render(files, appId).length > 0);
  } catch (err) {
    check(`${appId}: compiles, evaluates, renders`, false, err);
  }
}

console.log('\n--- source changes reach the render ---');
const before = render(files, 'kyc-review');
check('baseline paints the loading state', before.includes('Loading...'));

const marked = files.map((f) =>
  f.path === 'src/applications/kyc-review/KYCList.tsx'
    ? { ...f, content: f.content.replace('Loading...', 'PATCHED_MARKER') }
    : f
);
const after = render(marked, 'kyc-review');
check('patched source changes rendered output', after.includes('PATCHED_MARKER'));
check('patched output differs from baseline', before !== after);

console.log('\n--- the real seed patches ---');
const byPath = new Map(files.map((f) => [f.path, f]));
for (const seed of SEEDS) {
  const file = byPath.get(seed.path);
  if (!file) {
    check(`${seed.path}: file exists`, false);
    continue;
  }
  const draft = applySeed(file.content, seed);
  if (draft === null) {
    check(`${seed.path}: anchors match exactly once`, false);
    continue;
  }
  check(`${seed.path}: anchors match, draft differs`, draft !== file.content);

  // The draft must be valid, compilable, evaluatable code — not just a string
  // that produces a nice-looking diff.
  const patchedFiles = files.map((f) => (f.path === seed.path ? { ...f, content: draft } : f));
  const appId = seed.path.split('/')[2] as 'kyc-review' | 'refunds' | 'feature-flags';
  try {
    compile(draft, seed.path);
    check(`${seed.path}: draft compiles`, true);
  } catch (err) {
    check(`${seed.path}: draft compiles`, false, err);
    continue;
  }
  try {
    check(`${seed.path}: app still renders with patch applied`, render(patchedFiles, appId).length > 0);
  } catch (err) {
    check(`${seed.path}: app still renders with patch applied`, false, err);
  }
}

console.log('\n--- the visible seed actually reaches the DOM ---');
{
  const seed = SEEDS[0];
  const file = byPath.get(seed.path)!;
  const draft = applySeed(file.content, seed)!;
  const patchedFiles = files.map((f) => (f.path === seed.path ? { ...f, content: draft } : f));

  // The button sits behind the loading gate, so force the loaded state to prove
  // it renders rather than merely compiling.
  const loaded = patchedFiles.map((f) =>
    f.path === 'src/applications/kyc-review/hooks/useKYCData.ts'
      ? { ...f, content: f.content.replace('useState(true)', 'useState(false)') }
      : f
  );
  const unpatchedLoaded = files.map((f) =>
    f.path === 'src/applications/kyc-review/hooks/useKYCData.ts'
      ? { ...f, content: f.content.replace('useState(true)', 'useState(false)') }
      : f
  );

  const withButton = render(loaded, 'kyc-review');
  const withoutButton = render(unpatchedLoaded, 'kyc-review');

  check('unpatched render has no Clear Filters control', !withoutButton.includes('Clear Filters'));
  check('patched render DOES contain Clear Filters control', withButton.includes('Clear Filters'), withButton.slice(0, 200));
  check('the two renders differ', withButton !== withoutButton);
}

console.log('\n--- failure modes ---');
check('hash stable', hashSources(files) === hashSources(files));
check('hash changes on edit', hashSources(files) !== hashSources(marked));

try {
  evaluateApp(
    'kyc-review',
    files.map((f) =>
      f.path === 'src/applications/kyc-review/KYCList.tsx'
        ? { ...f, content: `import _x from 'left-pad';\nconsole.log(_x);\n${f.content}` }
        : f
    )
  );
  check('unknown bare import -> ResolveError', false, 'no throw');
} catch (err) {
  check('unknown bare import -> ResolveError', err instanceof ResolveError, (err as Error).name);
}

try {
  evaluateApp(
    'kyc-review',
    files.map((f) =>
      f.path === 'src/applications/kyc-review/KYCList.tsx'
        ? { ...f, content: f.content + '\nfunction ( { oops' }
        : f
    )
  );
  check('syntax error -> CompileError', false, 'no throw');
} catch (err) {
  check('syntax error -> CompileError', (err as Error).name === 'CompileError', (err as Error).name);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
