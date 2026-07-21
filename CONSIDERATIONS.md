# Design Considerations

A short account of the decisions that shaped this prototype, and why we made them.

## The demo lives or dies on the agent's response

The entire pitch is "describe a change in chat, watch your internal tool update."
If the agent returns something broken, unstyled, or invisible, the pitch collapses
in front of the person you're demoing to. So the quality bar wasn't "plausible
text" — it was **the change has to actually work, and you have to be able to see
it.** Three consequences followed:

- **The edits are real, not mocked.** Every canned response produces an anchored
  find-and-replace against the file's *current* source, and we render-test all of
  them (`npm run test:responder`, 40 checks) so a proposal can't compile in theory
  but break in the preview.
- **We chose visible changes.** "Add a CSV export button," "add an Assigned To
  column" — things that show up on screen — over invisible refactors that leave
  the demo watcher wondering if anything happened.
- **It's deterministic.** A live model can stall, refuse, or hallucinate a broken
  edit mid-demo. Scripted responses can't, so the demo is repeatable.

## The UI is the product

This is positioned against drag-and-drop builders like Retool, for engineers. The
differentiator isn't that an AI writes code — it's the **workflow around the
change**: you see a diff, you review it, you apply it, you can revert it, and the
preview is the real running app, not a mockup. That review-before-apply gate is a
deliberate UX decision — a proposed change sits in the Changes tab *without*
touching the running app until you approve it, which is what makes an AI editing
your production tools feel trustworthy instead of reckless. We also invested in a
distinctive, coherent design system because polish is the signal that this is a
tool engineers would actually want to use.

## Bypassing the model call

There is no model behind the chat. `src/workspace/responder.ts` is a keyword
matcher: it scans the message for trigger words, picks one of four canned intents
per app, and returns a reply plus a set of anchored edits. No network request, no
API key, no inference. The *matching* is fake; the *code generation* is real.

The important property is the seam. `ChatPanel` depends only on the
`ResponderResult` shape (`{ reply, patch? }`). Swapping the stub for a real
backend — a hosted model behind a proxy, or Devin's session API — means replacing
one function and nothing else.

## Why the Devin API key path didn't work

We tried to wire the real API first. It failed for three independent reasons, any
one of which is fatal on its own:

1. **The key was rejected.** Read-only probes to `api.devin.ai` returned `403
   Unauthorized` — the key is expired, scoped to a different environment, or never
   provisioned. Not a code problem.
2. **The endpoint doesn't exist.** The app POSTed to `/v1/chat`, which returns
   `404`. Devin's real API is *session-shaped* (`/v1/sessions`) — an async agent
   that clones a repo and works for minutes, not a synchronous chat endpoint. That
   is an architectural mismatch with an interactive, sub-second, in-browser editing
   loop, not just a wrong URL.
3. **A browser can't hold the key.** Vite inlines every `VITE_*` variable into the
   client bundle, so the key would ship to every visitor in plain text. Even a
   valid key can't be used this way — it needs a server proxy.

Given all three, a scripted responder was the honest way to make the loop real for
the demo, with a clean path to a real backend later.

## Compiling the code in the browser

The Preview tab is a *live* preview because it compiles and runs the current source
in the browser. **Sucrase** transpiles the TSX to JavaScript (`compile.ts`); a
small module-graph evaluator walks the imports with a `require` shim
(`runtime.ts`), resolving `react`, `react/jsx-runtime`, and `lucide-react` to the
real bundled modules plus relative paths inside the app. The automatic JSX runtime
is required — the app files import named hooks but never `React` itself, so the
classic runtime would reference an undefined binding. Failures are separated into
three states — compile error, unresolved import, render throw — each with its own
UI, so a broken edit tells you *what* broke and *where*. The whole runtime
(~573 KB, mostly the icon set and the compiler) is lazy-loaded, so nobody pays for
it unless they open the Preview tab.
