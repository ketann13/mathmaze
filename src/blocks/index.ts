/**
 * Block registry. Each block will live in src/blocks/<name>/ with
 * Block.tsx (the component), schema.ts (Zod props) and index.ts,
 * and be registered here. No blocks are built yet.
 */
export const BLOCK_NAMES = [
  "growth-compare",
  "function-plotter",
  "number-line",
  "fraction-bars",
  "vectors-2d",
  "matrix-transform",
  "unit-circle",
  "geometry-construct",
  "riemann-area",
  "sequence-series",
  "probability-sim",
  "limit-zoom",
] as const;

export type BlockName = (typeof BLOCK_NAMES)[number];
