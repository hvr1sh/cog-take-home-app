/**
 * Every canned response must produce code that actually compiles and renders.
 * Run with: npm run test:responder
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as fs from 'fs';
import * as path from 'path';
import { respond } from './src/workspace/responder';
import { evaluateApp } from './src/workspace/runtime';
import { compile } from './src/workspace/compile';
import { diffSource } from './src/workspace/diff';
import { AppId } from './src/types';

const ROOT = process.cwd();
const APPS = path.join(ROOT, 'src/applications');

type File = { path: string; content: string };
const files: File[] = [];
(function walk(dir: string) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(e.name))
      files.push({
        path: path.relative(ROOT, p).split(path.sep).join('/'),
        content: fs.readFileSync(p, 'utf8'),
      });
  }
})(APPS);

const byPath = new Map(files.map((f) => [f.path, f.content]));
const currentSource = (p: string) => byPath.get(p) ?? '';

let pass = 0;
let fail = 0;
const check = (name: string, cond: boolean, extra?: unknown) => {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name, extra ?? ''); }
};

const CASES: { app: AppId; msg: string; expectPatch: boolean; marker?: string }[] = [
  { app: 'kyc-review',    msg: 'can you export the queue to csv?', expectPatch: true,  marker: 'Export CSV' },
  { app: 'kyc-review',    msg: 'show who each case is assigned to', expectPatch: true, marker: 'Assigned To' },
  { app: 'refunds',       msg: 'add an approval rate stat',         expectPatch: true, marker: 'Approval Rate' },
  { app: 'feature-flags', msg: 'I need a kill switch to disable everything', expectPatch: true, marker: 'Disable All' },
  { app: 'kyc-review',    msg: 'what is the meaning of life',       expectPatch: false },
];

console.log(`loaded ${files.length} source files\n`);

for (const c of CASES) {
  console.log(`[${c.app}] "${c.msg}"`);
  const r = respond(c.app, c.msg, currentSource);

  check('  reply is non-empty', r.reply.length > 0);
  check(`  patch ${c.expectPatch ? 'produced' : 'withheld'}`, !!r.patch === c.expectPatch);
  if (!r.patch) { console.log(); continue; }

  const original = currentSource(r.patch.path);
  check('  draft differs from source', r.patch.draft !== original);

  const d = diffSource(original, r.patch.draft);
  check(`  real diff (+${d.additions} -${d.deletions})`, d.additions > 0);

  try {
    compile(r.patch.draft, r.patch.path);
    check('  draft compiles', true);
  } catch (e) {
    check('  draft compiles', false, e);
    console.log();
    continue;
  }

  const patched = files.map((f) => (f.path === r.patch!.path ? { ...f, content: r.patch!.draft } : f));
  try {
    const html = renderToStaticMarkup(createElement(evaluateApp(c.app, patched)));
    check('  app still renders', html.length > 0);
  } catch (e) {
    check('  app still renders', false, e);
  }

  // Force past the loading gate so the new UI is actually in the DOM.
  if (c.marker) {
    // Must be scoped to THIS app — `files` spans all three, and clearing another
    // app's loading flag leaves this one painting its spinner.
    const hookPath = patched.find(
      (f) => f.path.includes(`/${c.app}/`) && /hooks\//.test(f.path)
    )!.path;
    const loaded = patched.map((f) =>
      f.path === hookPath ? { ...f, content: f.content.replace('useState(true)', 'useState(false)') } : f
    );
    const base = files.map((f) =>
      f.path === hookPath ? { ...f, content: f.content.replace('useState(true)', 'useState(false)') } : f
    );
    try {
      const after = renderToStaticMarkup(createElement(evaluateApp(c.app, loaded)));
      const before = renderToStaticMarkup(createElement(evaluateApp(c.app, base)));
      check(`  "${c.marker}" absent before`, !before.includes(c.marker));
      check(`  "${c.marker}" present after`, after.includes(c.marker));
    } catch (e) {
      check(`  "${c.marker}" reaches the DOM`, false, e);
    }
  }
  console.log();
}

console.log('--- anchors must be unique, and stack ---');
{
  // Applying one patch must not break the next one's anchors.
  const r1 = respond('kyc-review', 'export to csv', currentSource);
  const staged = new Map(byPath);
  staged.set(r1.patch!.path, r1.patch!.draft);
  const r2 = respond('kyc-review', 'show assigned reviewer', (p) => staged.get(p) ?? '');
  check('second patch applies on top of the first', !!r2.patch);
  if (r2.patch) {
    check('both changes present', r2.patch.draft.includes('Export CSV') && r2.patch.draft.includes('Assigned To'));
    try { compile(r2.patch.draft, r2.patch.path); check('stacked draft compiles', true); }
    catch (e) { check('stacked draft compiles', false, e); }
  }
}

console.log('\n--- refuses when the anchor is gone ---');
{
  const mangled = (p: string) => currentSource(p).split('Assigned to:').join('XXX').split('const getInitials').join('const gone');
  const r = respond('kyc-review', 'export to csv', mangled);
  check('no patch when anchor missing', !r.patch);
  check('explains why', /moved on|couldn't find/i.test(r.reply), r.reply);
}

console.log('\n--- wrong app is redirected, not silently ignored ---');
{
  const r = respond('refunds', 'export to csv', currentSource);
  check('mentions the right app', /kyc/i.test(r.reply), r.reply);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
