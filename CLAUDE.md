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

`growth-compare`, `function-plotter`, `number-line`, `fraction-bars`, `vectors-2d`, `matrix-transform`, `unit-circle`, `geometry-construct`, `riemann-area`, `sequence-series`, `probability-sim`, `limit-zoom`.

Built so far: `growth-compare` (SVG), `function-plotter`, `vectors-2d`, `unit-circle` (Mafs). Every block:

- has typed props defined by a Zod schema;
- declares its params (the player renders their controls in free play);
- can be driven by guided beats: highlight something, animate a parameter from A to B, show a caption.

### Block contract (`src/blocks/types.ts`)

A block's `index.ts` exports a `BlockDefinition`: `name`, `propsSchema` (Zod), `params(props)`, `targets(props)` (highlightable ids), `Component`, optional `Panel`.

- **Blocks never own param state.** The player owns it and passes `{ props, params, highlighted, mode, setParam }` down. That's what lets beats animate any block the same way.
- `setParam` is for direct manipulation (dragging a point) and only works in `"free"` mode; the player passes a no-op during beats.
- Param kinds: `number` (min/max/step/default), `boolean`, and `expression` (a user-typed function: `variable`, optional `constants`). Expression params are shown in free play only when `freePlay.allowCustomExpression` is true, are validated as you type with `src/lib/math/fn.ts`, and beats can't set them.
- Read params with `numParam` / `boolParam` / `strParam` (they fall back safely).
- `params` and `targets` are functions of props, because ranges depend on them (n: 1..nMax, x0's range from the scene).
- During a tween, number params arrive fractional (n = 7.3). Draw them smoothly; round wherever a whole number is shown.
- Register a new block in `src/blocks/registry.ts` (both `BLOCKS` and `blockSpecSchema`). The player and validator must never contain block-specific code.
- Pure maths goes in its own file next to the block (e.g. `growth.ts`, `plotter.ts`), with unit tests.

### Shared look (`src/blocks/shared`)

`MafsBoard` (board frame: fills its container, no pan/zoom, grid styling), `Emphasis` + `emphasisOf` (highlight glow, others dim to 30%), `Pill` / `MathPill` (label pills, JetBrains Mono so widths are exact), `Arrow`, `numberParamSpec` / `snapToStep`. Use them in every block.

- Inside Mafs, Mafs's CSS overrides `stroke` on `<path>` and `fill` on `<text>`: set those via `style={{ … }}`, not attributes.
- Mafs's SVG viewBox doesn't start at (0, 0): convert with `useToPx()` and keep labels in with `useBoardBounds()`, never the element size.
- Boards get `touch-action: pan-y` (globals.css) so a swipe scrolls the page on phones; draggable points keep `none`.

### Scene spec (`src/engine/spec`)

- `validateScene(json)` → `{ ok: true, scene } | { ok: false, errors }`. Zod first, then semantic checks against the block (param exists, value in range and on its step, highlight target declared, `correctIndex` in range, unlocked params exist).
- Error strings are plain and specific ("beat 2, action 1: param 'm' does not exist on growth-compare; valid: n, logScale"). The LLM retry feeds them back, so keep them that way.
- Beat actions run in order. A `highlight` lasts until the beat ends. Each beat starts from the params after all earlier beats (`paramsAtBeatStart`), so Back, Replay and skipping are deterministic.

### Handmade scenes (`src/scenes`)

JSON files plus `index.ts` (keywords, an example question, and `matchScene`, a temporary keyword matcher until the LLM lands). Every scene is validated in `scenes.test.ts`. Every number in every caption is checked there too: `CAPTION_NUMBERS` lists, per beat, the values computed from the scene and the block's maths, and a new scene fails the tests until it has an entry.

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
src/lib/llm          question → spec (added later)
src/lib/hooks        small client hooks (reduced motion, element size)
src/config.ts        app name, theme tokens, example questions
```

## Design

Dark, 3Blue1Brown-inspired.

| Token | Hex | Use |
|---|---|---|
| bg | `#14181c` | page background |
| panel | `#1d232a` | side panels, cards |
| board | `#0f1215` | the visualization board |
| ink | `#ece8df` | main text |
| muted | `#9aa3ab` | secondary text |
| line | `#2c343d` | borders, grid lines |
| blue | `#58c4dd` | curve |
| lightBlue | `#8fb8ff` | curve (n log n) |
| green | `#83c167` | curve |
| yellow | `#f4d35e` | **primary action**, curve |
| red | `#fc6255` | curve, errors |
| purple | `#c77dff` | curve |
| orange | `#f2a65a` | curve |

- Colors are defined once in `src/config.ts` (for JS, e.g. Mafs `color` props) and as CSS variables in `src/app/globals.css` (Tailwind 4 `@theme`: `bg-panel`, `text-muted`, `bg-yellow`, …). Change both together.
- Mafs theme variables are overridden in `globals.css` to match.
- Fonts (`next/font/google`): Fraunces 600 for headings and captions (`font-display`), Inter for UI (`font-sans`), JetBrains Mono for numbers (`font-mono`).
- Mobile first: must work at 360px wide. Tap targets at least 44px. Respect `prefers-reduced-motion` (global CSS rule + `usePrefersReducedMotion` for JS animation).

## Not in v1

Auth, database, payments, streaks, course paths, native mobile app.

## Commands

```bash
pnpm dev      # dev server
pnpm build    # production build
pnpm lint     # ESLint
pnpm test     # unit tests (Vitest, src/**/*.test.ts)
```

## Stack notes

- Next.js 16 App Router with `cacheComponents` on: anything reading `searchParams` must sit inside `<Suspense>` so the rest of the page stays in the static shell.
- Tailwind 4 has no `tailwind.config` file; the theme is the `@theme` block in `globals.css`.
