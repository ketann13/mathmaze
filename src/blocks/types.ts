import type { ComponentType } from "react";
import type { z } from "zod";

/** Current value of every param, keyed by param id. Owned by the player, never by a block. */
export type ParamValues = Record<string, number | boolean>;

export type NumberParamMeta = {
  id: string;
  label: string;
  kind: "number";
  min: number;
  max: number;
  step: number;
  default: number;
};

export type BooleanParamMeta = {
  id: string;
  label: string;
  kind: "boolean";
  default: boolean;
};

export type ParamMeta = NumberParamMeta | BooleanParamMeta;

export type TargetMeta = { id: string; label: string };

export type BlockMode = "beats" | "free";

/**
 * What the player hands a block. During a tween, number params can be fractional
 * (n = 7.3): blocks draw them smoothly and round wherever a whole value is shown.
 */
export type BlockViewProps<P> = {
  props: P;
  params: ParamValues;
  highlighted: string[];
  mode: BlockMode;
};

export type BlockDefinition<P> = {
  name: string;
  propsSchema: z.ZodType<P>;
  /** Param metadata. A function of props, because ranges can depend on them (n: 1..nMax). */
  params: (props: P) => ParamMeta[];
  /** Ids a beat may highlight, given these props. */
  targets: (props: P) => TargetMeta[];
  /** Renders the board. Must fill its container. */
  Component: ComponentType<BlockViewProps<P>>;
  /** Optional side-panel readout. */
  Panel?: ComponentType<BlockViewProps<P>>;
  /** True if free play can offer "type your own function" for this block. */
  supportsCustomExpression?: boolean;
};

/** A block with its props type erased, as the generic player and validator see it. */
export type AnyBlockDefinition = BlockDefinition<unknown>;

export function defaultParams(metas: ParamMeta[]): ParamValues {
  return Object.fromEntries(metas.map((m) => [m.id, m.default]));
}
