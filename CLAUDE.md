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

`MafsBoard` (board frame: fills its container, no pan/zoom, grid styling), `Emphasis` + `emphasisOf` (Indicate on highlight, others dim to 30%), `Pill` / `MathPill` (label pills, JetBrains Mono so widths are exact), `Arrow`, `numberParamSpec` / `snapToStep`. Use them in every block.

- Inside Mafs, Mafs's CSS overrides `stroke` on `<path>` and `fill` on `<text>`: set those via `style={{ … }}`, not attributes.
- Mafs's SVG viewBox doesn't start at (0, 0): convert with `useToPx()` and keep labels in with `useBoardBounds()`, never the element size.
- Boards get `touch-action: pan-y` (globals.css) so a swipe on the board scrolls the page while watching. In free play the board switches to `none` (`.free-play`): browsers ignore touch-action on elements inside an SVG, so draggable points cannot opt out themselves, and with pan-y every vertical drag became a page scroll on phones.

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
```

## Stack notes

- Next.js 16 App Router with `cacheComponents` on: anything reading `searchParams` must sit inside `<Suspense>` so the rest of the page stays in the static shell.
- Tailwind 4 has no `tailwind.config` file; the theme is the `@theme` block in `globals.css`.
