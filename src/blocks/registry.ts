/**
 * The one place blocks are registered. Adding a block = add it to BLOCKS and to blockSpecSchema.
 * Planned (not built yet): number-line, fraction-bars, matrix-transform,
 * geometry-construct, riemann-area, sequence-series, probability-sim, limit-zoom.
 */
import { z } from "zod";
import { functionPlotter } from "./function-plotter";
import { growthCompare } from "./growth-compare";
import type { AnyBlockDefinition, BlockDefinition } from "./types";
import { unitCircle } from "./unit-circle";
import { vectors2d } from "./vectors-2d";

export const BLOCKS = {
  "growth-compare": growthCompare,
  "function-plotter": functionPlotter,
  "vectors-2d": vectors2d,
  "unit-circle": unitCircle,
} as const;

export type BlockType = keyof typeof BLOCKS;
export const BLOCK_TYPES = Object.keys(BLOCKS) as BlockType[];

function blockEntry<T extends BlockType, P>(type: T, def: BlockDefinition<P>) {
  return z.object({ type: z.literal(type), props: def.propsSchema });
}

/** `block` field of a scene: a discriminated union on `type`, props checked by that block's schema. */
export const blockSpecSchema = z.discriminatedUnion(
  "type",
  [
    blockEntry("growth-compare", growthCompare),
    blockEntry("function-plotter", functionPlotter),
    blockEntry("vectors-2d", vectors2d),
    blockEntry("unit-circle", unitCircle),
  ],
  {
    error: (issue) =>
      issue.code === "invalid_union"
        ? `unknown block type ${JSON.stringify((issue.input as { type?: unknown } | undefined)?.type)}; valid: ${BLOCK_TYPES.join(", ")}`
        : undefined,
  },
);

/** Look a block up with its props type erased (the player and validator are generic). */
export function getBlock(type: string): AnyBlockDefinition | undefined {
  return (BLOCKS as Record<string, unknown>)[type] as AnyBlockDefinition | undefined;
}
