# CLAUDE.md

Project memory for Claude Code. Read this before changing anything.

@AGENTS.md

The app name is a placeholder ("MathViz") and lives only in `APP_NAME` in `src/config.ts`. Never hard-code it anywhere else.

## Product

- The user types a question, and the app shows an interactive visual scene for it.
- Every scene has 3 phases:
  1. **Predict**: a quick multiple-choice guess, asked before anything is shown.
  2. **Guided beats**: 3–5 animated steps. Each has a short caption that points at exactly what to notice.
  3. **Free play**: every slider and input is unlocked, and the user can type their own function.
- Audience: every age, from school to first-year engineering.
- Captions: plain, short, friendly. No jargon unless the concept needs it.

## Architecture rules (never break these)

1. **The AI never writes rendering code.** An LLM turns the question into a JSON "scene spec". The spec is validated with Zod. Our own React components ("blocks") render it.
2. **Validation failure:** retry once, with the validation error in the prompt. If it fails again, fall back to the closest handmade scene.
3. **All math values are computed by our code, never by the LLM.** The LLM only picks blocks, parameters, captions and the prediction question.
4. **User-typed expressions** are evaluated ONLY with the restricted math.js instance in `src/lib/math/safe.ts`. Inside expressions, `import`, `createUnit`, `evaluate`, `parse`, `compile`, `simplify`, `derivative`, `resolve` and `reviver` are disabled. Never use `eval` or `new Function`.
5. **Caching:** generated specs are cached by normalized question, so a repeated question is instant and free.
6. **No Desmos or GeoGebra embeds** (commercial licensing). Use Mafs for 2D interactive math, manim-web later for animated transitions, and KaTeX for equations.

## Blocks (planned, v1)

Built: `growth-compare`, `function-plotter` (with an optional `slider`: one letter in the formula the lesson changes, a in a·x²), `vectors-2d`, `unit-circle`, `matrix-transform`, `dot-product`, `fraction-bars`, `riemann-area`, `pythagoras` (sliding-triangles proof), `chance-bars` (exact chances of k successes in n tries), `long-run` (seeded random runs, so captions stay true).

Ideas left: `number-line`, `geometry-construct`, `sequence-series`, `limit-zoom`.

Every block:

- has typed props defined by a Zod schema;
- declares its params (the player renders their controls in free play);
- can be driven by guided beats: highlight something, animate a parameter from A to B, show a caption.

### Block contract (`src/blocks/types.ts`)

A block's `index.ts` exports a `BlockDefinition`: `name`, `purpose`, `goodFor` / `notFor` (one line each, for the LLM catalog), `propsSchema` (Zod), `params(props)`, `targets(props)` (highlightable ids), `readouts(props, params)` + `readoutInfo`, `Component`, optional `Panel`.

- **Readouts** are named, already-formatted values from the block's own maths (`{ "exp.steps": "33,554,432", "tangent.slope": "2.000", "sin": "0.50" }`). Which names exist depends only on props, never on params. `readoutInfo` gives each name a one-line description (`<curve>` style names stand for a family). Captions use them as `{name}` placeholders.

- **Blocks never own param state.** The player owns it and passes `{ props, params, highlighted, mode, setParam }` down. That's what lets beats animate any block the same way.
- `setParam` is for direct manipulation (dragging a point) and only works in `"free"` mode; the player passes a no-op during beats.
- Param kinds: `number` (min/max/step/default), `boolean`, and `expression` (a user-typed function: `variable`, optional `constants`). Expression params are shown in free play only when `freePlay.allowCustomExpression` is true, are validated as you type with `src/lib/math/fn.ts`, and beats can't set them.
- Read params with `numParam` / `boolParam` / `strParam` (they fall back safely).
- `params` and `targets` are functions of props, because ranges depend on them (n: 1..nMax, x0's range from the scene).
- During a tween, number params arrive fractional (n = 7.3). Draw them smoothly; round wherever a whole number is shown.
- Register a new block in `src/blocks/registry.ts` (both `BLOCKS` and `blockSpecSchema`). The player and validator must never contain block-specific code.
- Pure maths goes in its own file next to the block (e.g. `growth.ts`, `plotter.ts`), with unit tests.

### Shared look (`src/blocks/shared`)

`MafsBoard` (board frame: fills its container, no pan/zoom, grid styling), `Emphasis` + `emphasisOf` (Indicate on highlight, others dim to 30%), `Pill` / `MathPill` (label pills, JetBrains Mono so widths are exact), `Arrow`, `PanelRows` (the side panel: title, sub, rows), `numberParamSpec` / `snapToStep`. Use them in every block.

- Inside Mafs, Mafs's CSS overrides `stroke` on `<path>` and `fill` on `<text>`: set those via `style={{ … }}`, not attributes.
- Mafs's SVG viewBox doesn't start at (0, 0): convert with `useToPx()` and keep labels in with `useBoardBounds()`, never the element size.
- Boards get `touch-action: pan-y` (globals.css) so a swipe on the board scrolls the page while watching. In free play the board switches to `none` (`.free-play`): browsers ignore touch-action on elements inside an SVG, so draggable points cannot opt out themselves, and with pan-y every vertical drag became a page scroll on phones.

### Scene spec (`src/engine/spec`)

- `validateScene(json)` → `{ ok: true, scene } | { ok: false, errors }`. Zod first, then semantic checks against the block (param exists, value in range and on its step, highlight target declared, `correctIndex` in range, unlocked params exist).
- Error strings are plain and specific ("beat 2, action 1: param 'm' does not exist on growth-compare; valid: n, logScale"). The LLM retry feeds them back, so keep them that way.
- **Captions and numbers** (`placeholders.ts`): a caption may contain `{readout}` placeholders; the player fills them from the readouts at the END of that beat's actions. A number written out by hand must be GIVEN: a param's value before or after that beat, a number in the props (not view/range props) or the formula, or one of the block's `given` (the unit circle's radius 1); 0.1 may be said as 10%. Every other number is computed and must be a placeholder. Unknown placeholders are errors that list the valid names. Formula exponents/bases (x^2, n², 2ⁿ) and digits glued to letters (log2) don't count as numbers. Placeholders are not allowed in `predict`.
- **Lesson shape** (`lessonErrors`): every beat has an action; a setParam to the value the param already has is an error (nothing would move); at least one beat changes a param; options differ; free play unlocks something; `freePlay.challenge` (optional, ≤140 chars, plain words, no placeholders) is a small task shown in free play next to the student's guess ("You guessed X. It was Y."). Why: predicting before a demo helps, and predicting then explaining/using it helps more (Crouch, Fagen, Callan & Mazur 2004); Mayer's signaling, segmenting, coherence and pre-training principles. The prompt (`src/lib/llm/prompt.ts`) states the same rules.
- Schema fields carry `.describe()` text: it goes into the JSON Schema the LLM sees.
- Beat actions run in order. A `highlight` lasts until the beat ends. Each beat starts from the params after all earlier beats (`paramsAtBeatStart`), so Back, Replay and skipping are deterministic.

### Handmade scenes (`src/scenes`)

JSON files plus `index.ts` (keywords, an example question, and `matchScene`, the keyword matcher: now only the FALLBACK when the LLM fails, says no, or a rate limit is hit). They are also the examples in the LLM's system prompt, and a question equal to a scene's example opens it without any LLM call. Every scene is validated in `scenes.test.ts`. Every number in every FILLED caption is checked there too: `CAPTION_NUMBERS` lists, per beat, the values computed independently from the scene and the block's maths, and a new scene fails the tests until it has an entry.

### AI layer (`src/lib/llm`)

- `catalog.ts`: generated from the registry (purpose, good for / not for, props as JSON Schema via `z.toJSONSchema`, params and targets for a handmade scene's props, readouts). Never edit by hand; edit the block definition.
- `prompt.ts`: the readable system prompt (product rules, placeholder rule, catalog, all handmade scenes as examples, when to call `cannot_visualize`).
- `providers/`: `LLMProvider` interface (`types.ts`), `gemini.ts` (`@google/genai`, function calling with `create_scene` / `cannot_visualize`, mode ANY, `thinkingLevel` from `GEMINI_THINKING_LEVEL` (3.8 Flash: low/medium/high; minimal errors. We use low: about 5 s, while medium took 10–60 s and blew the 30 s budget on a third of the eval). Never send temperature/topP/topK: ignored by Gemini 3.6+ and rejected by later models. A reply without a usable tool call (e.g. `MALFORMED_FUNCTION_CALL`, usually text before the call) comes back as `problem`, which the retry gets instead of validator errors. The question is sent inside `<question>` tags as data. `gemini.test.ts` runs the real SDK against a fake `fetch` to pin the request shape), `index.ts` picks by `LLM_PROVIDER` in config. Switching to Claude = add `providers/anthropic.ts` and a case in `index.ts`. `providers/schema.ts` simplifies the JSON Schema SENT (no oneOf/const/prefixItems, no array or text length limits) and sends `block.props` as a JSON STRING: with all 11 props schemas spelled out Gemini refused the tool ("too many states for serving"), and trimmed versions made it think 4× longer. A bare `object` makes it leave the props out. `validateScene` always checks the full schema.
- `generate.ts`: provider → `validateScene` → one retry with the exact errors and the rejected scene → matcher fallback ("We couldn't build that exact one yet — here's the closest.") → nothing (the "can't visualize yet" state). 30 s budget for both attempts (`GENERATION_TIMEOUT_MS`). One `[scene]` log line per question: provider, model, latency, outcome, validator errors. Never throws.
- `repair.ts` drops no-op moves before validation. `hedge.ts` sends a backup request when a call is silent for `BACKUP_AFTER_MS` or the connection drops (max 3 calls; 4xx are never retried).
- `pnpm eval` costs real Gemini credit (about 20k input tokens per question). Use `pnpm eval 10` for a cheap check; it stops by itself when the credit is gone.
- `src/lib/answer.ts` is the server path: cache → handmade example → rate limit → generate → cache if valid. `/api/scene` (POST `{ question }`, 1–200 chars) calls it; `/visualize` renders cache hits on the server and otherwise shows `GeneratingBoard` while it POSTs.
- `GEMINI_API_KEY` comes from `.env.local` (gitignored). Read it from the environment only; never print, log or commit it.

### Store (`src/lib/store`)

`SceneStore` (get/put/incrementHits/logGeneration) and `RateLimiter` (check(ipHash)). Today: `FileSceneStore` (`.data/scenes/*.json`, `.data/generation-log.jsonl`; `.data` is gitignored; falls back to memory with one warning when the disk isn't writable) and `MemoryRateLimiter` (`PER_IP_HOURLY_CAP` per IP per rolling hour, `DAILY_GENERATION_CAP` per UTC day; only salted IP hashes are kept). **Swap to a real store (Supabase/Redis) before public launch; only src/lib/store changes.** Cache key = `normalizeQuestion` (lower case, punctuation gone except maths symbols and ^, "x = 2" = "x=2", "x cubed" = "x³" = "x^3", "versus" = "vs", filler words dropped). Only scenes that passed validation are cached; the cache is checked before any rate-limit or LLM work, and a hit counts. Over a cap: no LLM, matcher fallback with "Lots of people learning right now — here's the closest scene we have."

## Folder structure

```
src/app              routes (App Router)
src/blocks/types.ts  block contract
src/blocks/registry.ts  the one place blocks are registered
src/blocks/<name>    one folder per block: Block.tsx, Panel.tsx, schema.ts, index.ts, maths + tests
src/scenes           handmade scene JSON + matcher
src/components       shared UI that is not a block (search form, hero graph)
src/engine/spec      scene spec schema + validator
src/engine/player    predict → beats → free play runner (Player.tsx, pure timeline.ts)
src/lib/math         restricted math.js instance + helpers
src/lib/llm          question → spec: catalog, prompt, providers/, generate
src/lib/store        scene cache, generation log, rate limits (swap before launch)
src/lib/answer.ts    server path for a question (cache → limits → LLM)
scripts/eval.ts      pnpm eval → evals/report.md
src/lib/hooks        small client hooks (reduced motion, element size)
src/config.ts        app name, theme tokens, example questions
```

## Design

The Manim look (the engine behind 3Blue1Brown-style videos), taken from Manim's own source: black board, white Computer Modern text, Manim's palette, a thin blue NumberPlane grid, and Manim's motion. Never use the 3Blue1Brown name, logo or Pi creatures in the product.

| Token | Hex | Manim name / use |
|---|---|---|
| bg | `#0b0b0c` | page |
| panel | `#141416` | side panels |
| board | `#000000` | the board (Manim background) |
| ink | `#ffffff` | WHITE: text, axes, dots |
| muted | `#bbbbbb` | GREY_B: secondary text |
| line | `#2a2a2d` | panel borders |
| grid | `#1c6577` | BLUE_D, dimmed: NumberPlane lines |
| brand / blue | `#58c4dd` | BLUE_C: primary action, curve |
| lightBlue | `#9cdceb` | BLUE_B |
| teal | `#5cd0b3` | TEAL_C |
| green | `#83c167` | GREEN_C: success, curve |
| yellow | `#f7d96f` | YELLOW_C: key values, curve |
| red | `#fc6255` | RED_C: errors, curve |
| purple | `#b189c6` | PURPLE_B (PURPLE_C is too dark on black) |
| orange | `#ff862f` | ORANGE |
| gold | `#f0ac5f` | GOLD_C |
| pureYellow | `#ffff00` | Indicate / Flash |

- Colors are defined once in `src/config.ts` (for JS, e.g. Mafs `color` props) and as CSS variables in `src/app/globals.css` (Tailwind 4 `@theme`: `bg-panel`, `text-muted`, `text-yellow`, …). Change both together. Text in a math colour goes through `textTone(color)`.
- Type: Computer Modern via KaTeX's `KaTeX_Main` (`font-display`) for headings, captions, board labels and numbers; Inter (`font-sans`) for small UI; JetBrains Mono only in the f(x) input. Board labels are measured with canvas `measureText` (`pillWidth`), and boards redraw once the face loads.
- Motion = Manim's, in `globals.css` + `Emphasis.tsx`:
  - every tween uses `smooth` (sigmoid, inflection 10) — `easeInOut` in timeline.ts; CSS uses `--smooth`;
  - Create: new strokes draw on (`.draw-in`, needs `pathLength={1}`, solid strokes only); Arrow `drawIn` + `delayMs` for a LaggedStart;
  - Write: labels and titles are traced in outline, then filled (`.write-in` for SVG, `.write-text` for headings);
  - Indicate: a newly highlighted target scales up and back with a yellow flash, others dim to 30%;
  - Flash on a right guess (12 yellow lines), Wiggle on a wrong one; FadeIn-with-shift for captions.
  - Animation fills are `backwards`, never `forwards`/`both` on transforms: a held transform leaves an extra layer behind.
- Component classes (`.card`, `.btn*`, `.option`) live in `@layer components` so Tailwind utilities can override them.
- Students change values three ways in free play: drag points, sliders, and typed numbers (`#param-<id>-value`, snapped and clamped). "Try it yourself" on every step jumps to free play keeping that step's values.
- Mafs theme variables are overridden in `globals.css` to match.
- Mobile first: must work at 360px wide. Tap targets at least 44px. Respect `prefers-reduced-motion` (global CSS rule + `usePrefersReducedMotion` / matchMedia for JS animation).

## Not in v1

Auth, database, payments, streaks, course paths, native mobile app.

## Commands

```bash
pnpm dev      # dev server
pnpm build    # production build
pnpm lint     # ESLint
pnpm test     # unit tests (Vitest, src/**/*.test.ts)
pnpm eval     # 30 questions through the real LLM pipeline (needs GEMINI_API_KEY in .env.local) → evals/report.md, incl. latency and tokens (how much came from Gemini's implicit prompt cache: the system prompt is identical every time, so keep the question last)
```

## Stack notes

- Next.js 16 App Router with `cacheComponents` on: anything reading `searchParams` must sit inside `<Suspense>` so the rest of the page stays in the static shell.
- Tailwind 4 has no `tailwind.config` file; the theme is the `@theme` block in `globals.css`.
