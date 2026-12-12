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

The list lives in `BLOCK_NAMES` (`src/blocks/index.ts`). Every block:

- has typed props defined by a Zod schema;
- has its own built-in controls;
- can be driven by guided beats: highlight something, animate a parameter from A to B, show a caption.

## Folder structure

```
src/app              routes (App Router)
src/blocks/<name>    one folder per block: Block.tsx, schema.ts, index.ts
src/blocks/index.ts  block registry (names → block)
src/components       shared UI that is not a block (search form, hero graph)
src/engine/spec      scene spec schema + validator
src/engine/player    predict → beats → free play runner
src/lib/math         restricted math.js instance + helpers
src/lib/llm          question → spec (added later)
src/lib/hooks        small client hooks (e.g. reduced motion)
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
pnpm test     # unit tests (Node's built-in runner, *.test.ts)
```

## Stack notes

- Next.js 16 App Router with `cacheComponents` on: anything reading `searchParams` must sit inside `<Suspense>` so the rest of the page stays in the static shell.
- Tailwind 4 has no `tailwind.config` file; the theme is the `@theme` block in `globals.css`.
- Tests use `node --test` with Node's built-in TypeScript type stripping, so test files import with the `.ts` extension.
