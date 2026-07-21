# Devin Internal Platform

A prototype of an AI-native internal-tooling platform: three demo apps
(**KYC Review**, **Refunds**, **Feature Flags**) that you can read, edit, patch,
and **preview live in the browser** — with an assistant that proposes real code
changes you review before they take effect.

The interesting part isn't the three apps. It's the **workspace**: a small
in-browser virtual file system where hand-edits, assistant proposals, and a live
compiler all read and write through one source of truth. This README explains
how that works.

> **Honesty up front.** This is a prototype. The assistant is a scripted
> keyword-matcher, not a model (see [What's real vs. mocked](#whats-real-vs-mocked)).
> But the *edits it produces are real* — compiled and render-tested — and the
> whole review/apply/preview loop is genuine.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | `tsc && vite build` — **tsc runs first and is the real gate** |
| `npm test` | All three suites below (86 checks) |
| `npm run test:runtime` | 25 — compile / evaluate / render pipeline |
| `npm run test:store` | 21 — draft / commit / revert cycle |
| `npm run test:responder` | 40 — every canned reply compiles + renders |

> ⚠️ **`vite build` alone does not typecheck.** esbuild only strips types — it
> will happily bundle a file that references an undefined identifier and fail at
> runtime with a blank screen. `npx tsc --noEmit` is the real gate.

**Stack:** React 18 · TypeScript · Vite 6 · Tailwind 3.4 · Sucrase (in-browser
TSX compiler). No state library, no component library, no test framework — plain
`useState`/`useReducer` and three hand-rolled test harnesses.

---

## The big picture

The app shell is ordinary React. Everything interesting hangs off the
**`WorkspaceProvider`**, which owns the virtual file system and the list of
patches. The Code editor, the Changes diff view, and the Live Preview are three
different *views* of that same state.

```mermaid
flowchart TD
    App[App.tsx<br/>shell: sidebar, header, routing]
    App --> WP[WorkspaceProvider<br/>the VFS + patches + drafts]

    WP --> Code[Code tab<br/>CodeEditor]
    WP --> Changes[Changes tab<br/>ChangesView]
    WP --> Preview[Preview tab<br/>LivePreview]
    WP --> Chat[Chat panel<br/>ChatPanel]

    Code -->|edit| WP
    Chat -->|propose patch| WP
    Changes -->|apply / revert| WP
    WP -->|effectiveSource| Preview

    Preview --> Runtime[compile.ts + runtime.ts<br/>TSX → JS → React component]
```

Everything routes through one selector — `effectiveSource(path)` — so a change
made in any view is instantly visible in all the others.

---

## The workspace VFS — the core abstraction

`src/workspace/` is the heart of the app. It answers one question: **"what is the
current content of this file?"** — and layers three sources to do it.

```mermaid
flowchart LR
    subgraph sources["src/workspace/sources.ts"]
        glob["import.meta.glob('?raw')<br/>real files, inlined at build time"]
    end

    glob --> original[(original<br/>on disk)]
    original --> ES

    patch[(applied patch<br/>from Changes tab)] --> ES
    draft[(draft<br/>unsaved editor buffer)] --> ES

    ES["effectiveSource(path) =<br/>draft ?? appliedPatch ?? original"]
```

**The one rule:** always read through `effectiveSource()` / `useAppFiles()`,
**never** `sourceFiles` directly. `sourceFiles` is the on-disk baseline; anything
user-facing must see unsaved drafts and applied patches layered on top. Reading
the wrong one produces patches whose anchors no longer match the code.

### Why `sources.ts` exists

The Code tab used to hold **hand-maintained string copies** of each file's
source. Those silently drifted from the files the Preview actually rendered — the
tab would show `useState, useEffect` while the real file imported only `useState`.

`sources.ts` replaced that with `import.meta.glob('...', { query: '?raw' })`,
which inlines the *real* file contents at build time. Add or rename a file under
`src/applications/` and it flows through with zero wiring.

### Patches are anchored find-and-replace

A patch is not a line-number diff or a full-file rewrite. It's a set of
`{ anchor, replacement }` edits, and `applySeed` requires each anchor to match
**exactly once**:

```
0 matches  → the file moved on          → refuse
2+ matches → the anchor is ambiguous    → refuse
1 match    → apply
```

This contract is deliberate. It's verifiable *before* applying, there's no
line-number arithmetic to get wrong, and it's exactly the right shape for a
model-generated edit — the same reason production coding agents prefer it over
unified diffs.

---

## The four flows

### 1. Reading code — the Code tab

`CodeView` calls `useAppFiles(appId)`, which maps each file through
`effectiveSource`. The editor is a plain textarea over a synced line-number
gutter (`CodeEditor.tsx`) — no CodeMirror, because the view it replaced was a
read-only `<pre>` and a textarea is feature-parity at zero bundle cost.

Typing debounces for **300ms**, then commits the buffer to the store as a
**draft**. The Preview recompiles from it immediately — there is no save step to
make an edit take effect.

### 2. The edit lifecycle — draft, commit, apply, revert

This is the state machine every change moves through, whether it came from your
keyboard or the assistant.

```mermaid
stateDiagram-v2
    [*] --> original
    original --> draft: type in Code tab (300ms debounce)
    draft --> original: Discard
    draft --> applied: Save (commitDraft)
    original --> pending: chat / seed proposes a patch
    pending --> applied: Apply (in Changes tab or chat card)
    pending --> reverted: Reject
    applied --> reverted: Revert
    reverted --> applied: Apply again

    note right of draft
        Live in the preview immediately.
        "Draft" badge in the editor header.
    end note
    note right of pending
        NOT in the preview yet —
        this is the review gate.
    end note
```

The key distinction:

- **A draft** (you typing) is live in the preview *immediately* — it's your code,
  you're already looking at it.
- **A pending patch** (chat or seed proposing) is *not* in the preview until you
  **Apply** it. That gap is the review step — you see the diff in the Changes tab
  first. `effectiveSource` only reads patches whose status is `applied`.

`Save` (`commitDraft`) converts a draft into an `applied` patch, so a hand-edit
becomes a reviewable, revertable entry in the Changes tab. Hand-edits and
assistant proposals then share one path.

### 3. The diff — the Changes tab

`ChangesView` computes each diff from the **real original** against the patch
draft using `diff.ts` (a longest-common-subsequence line diff with
context-trimmed hunks). The `+N / -N` counts are *measured*, not authored — so
they can't lie about what the patch does.

### 4. The chat — proposing changes

`ChatPanel` calls `respond()` in `responder.ts`. It's a keyword matcher, not a
model — but the edits are anchored against **current** source, so proposals stack
correctly on drafts and prior patches, and inherit the match-exactly-once
refusal.

```mermaid
sequenceDiagram
    participant U as You
    participant C as ChatPanel
    participant R as responder.ts
    participant S as WorkspaceStore
    participant P as Preview

    U->>C: "export the queue to csv"
    C->>R: respond(appId, text, effectiveSource)
    R->>R: keyword match → anchored edits
    R-->>C: { reply, patch }
    C->>S: proposePatch(...)  → status: pending
    Note over S,P: preview unchanged (pending is not live)
    U->>S: Apply
    S->>S: status → applied
    S->>P: effectiveSource flips → recompile
    P-->>U: Export CSV button appears
```

---

## The preview runtime — how live preview actually works

This is the part that makes it a *live* preview and not a screenshot. When you
open the Preview tab, the app **compiles and runs the current source in your
browser.**

```mermaid
flowchart TD
    src["effectiveSource() for every file in the app"]
    src --> compile["compile.ts (Sucrase)<br/>TSX → CommonJS"]
    compile -->|parse fails| CE[CompileError<br/>shows line/col]
    compile --> evaluate["runtime.ts: evaluateApp()<br/>walk module graph with a require shim"]
    evaluate -->|unknown import| RE[ResolveError]
    evaluate -->|module throws| EE[EvaluateError]
    evaluate --> render["React renders the default export"]
    render -->|component throws| PB[PreviewErrorBoundary]
    render --> ok["Live preview ✓"]
```

Three details that are load-bearing:

- **`jsxRuntime: 'automatic'` is required, not a preference.** The app sources
  import named hooks from React but never `React` itself, so the classic
  runtime's `React.createElement` output would reference an undefined binding.
  The automatic runtime emits `require('react/jsx-runtime')` instead.
- **The `require` shim resolves exactly three bare specifiers** — `react`,
  `react/jsx-runtime`, `lucide-react` — plus relative paths inside
  `src/applications`, plus one registered external (`src/components/StatTile`).
  Anything else throws `ResolveError` rather than silently resolving to
  `undefined` and rendering nothing.
- **`LivePreview` is keyed on a content hash**, so a recompile gets a clean mount
  rather than stale hook state.

### Error taxonomy — three states, three UIs

These are kept distinct on purpose, because they mean different things:

| Error | Phase | What broke |
|---|---|---|
| `CompileError` | parse | Source didn't parse (also raised when `new Function` throws) |
| `ResolveError` | module resolution | An import the runtime doesn't provide |
| render throw | React render | The component threw — caught by `PreviewErrorBoundary` |

### Bundle discipline

```
initial chunk    ~320 KB
LivePreview      ~573 KB   ← lazy, loads only when the Preview tab opens
```

The runtime uses `import * as lucide` (**395 KB** vs 9 KB for named imports).
That's intentional — an explicit icon map would break any patch that introduces a
*new* icon, defeating the whole point of live preview. The cost is contained by
lazy-loading the entire runtime behind `React.lazy`, so nobody pays for the
compiler or the icon set unless they open the Preview tab.

---

## What's real vs. mocked

| Piece | Status |
|---|---|
| VFS, drafts, applied patches | ✅ Real — one source of truth, layered |
| Anchored patch model | ✅ Real — match-exactly-once, verifiable |
| In-browser compile → evaluate → render | ✅ Real — Sucrase + a module-graph evaluator |
| Diff computation | ✅ Real — measured from source, not authored |
| Edit → apply → live preview loop | ✅ Real — end-to-end |
| **Chat intelligence** | ❌ **Scripted** — `responder.ts` is `String.includes`, no model |
| **App data** | ❌ Mock — `mockData.ts` + `setTimeout`, no backend |
| **Persistence** | ❌ In-memory — reload resets to the seeded patches |
| **Devin API** | ❌ Not wired — the old `/v1/chat` endpoint returns 404 |

The seam is clean: `ChatPanel` only depends on the `ResponderResult` shape.
Swapping the scripted responder for a real backend (a hosted model via a server
proxy, or Devin's session API) means replacing `respond()` and nothing else.

---

## Project structure

```
src/
├── App.tsx                    shell + view routing, wraps everything in WorkspaceProvider
├── workspace/                 ← the core
│   ├── sources.ts             real file contents via import.meta.glob('?raw')
│   ├── WorkspaceStore.tsx     the VFS: effectiveSource, drafts, patches (useReducer)
│   ├── patches.ts / seeds.ts  anchored find-and-replace patch model
│   ├── diff.ts                LCS line diff → context-trimmed hunks
│   ├── compile.ts             Sucrase TSX → JS
│   ├── runtime.ts             evaluateApp(): module-graph evaluator + require shim
│   └── responder.ts           scripted stand-in for the Devin API
├── components/
│   ├── Workspace.tsx          Code / Preview / Changes tabs
│   ├── CodeEditor.tsx         textarea editor with debounced commit
│   ├── ChangesView.tsx        the diff review UI
│   ├── LivePreview.tsx        compile + render, three error UIs (lazy-loaded)
│   ├── ChatPanel.tsx          chat → proposePatch
│   └── ...                    shell: Sidebar, Header, AppDashboard, StatTile, ...
└── applications/              the three demo apps (this is what gets patched)
    ├── kyc-review/
    ├── refunds/
    └── feature-flags/
```

---

## Testing

No test framework. Each suite is a standalone script that esbuild-bundles and runs
under Node, asserting against the **real** workspace modules.

- **`test:runtime`** — every app compiles, evaluates, and renders; a patched
  source actually changes the rendered DOM; unknown imports throw `ResolveError`;
  malformed source throws `CompileError`.
- **`test:store`** — the draft → commit → revert cycle: dirty-state tracking,
  content surviving a commit, latest-patch-wins, discard falling back to the
  applied patch (not the original).
- **`test:responder`** — every canned reply produces code that compiles *and*
  renders, with a before/after DOM check that the new UI element is genuinely
  absent before and present after; patches stack; stale anchors are refused.

---

## Known limitations

- **No persistence.** Drafts and patches are in-memory; reload resets to the four
  seeded patches. `localStorage` would fix reload-survival; real disk writes need
  a server.
- **Tailwind is scanned at build time**, so a patch introducing a class name that
  appears nowhere in `src/` compiles and renders but is unstyled.
- **The chat is scripted.** It matches four intents per app via `String.includes`.
  Real intelligence means swapping `respond()` for a model behind a server proxy —
  a browser can't hold an API key safely (`VITE_*` vars inline into the bundle).
