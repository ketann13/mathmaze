import type { ComponentType } from "react";
import type { z } from "zod";

export type ParamValue = number | boolean | string;

/** Current value of every param, keyed by param id. Owned by the player, never by a block. */
export type ParamValues = Record<string, ParamValue>;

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

/**
 * A user-typed expression ("type your own function"). Shown in free play only when the
 * scene sets freePlay.allowCustomExpression. Beats can't change it. The player validates
 * input with src/lib/math/fn.ts and only ever stores a valid expression.
 */
export type ExpressionParamMeta = {
  id: string;
  label: string;
  kind: "expression";
  default: string;
  /** The free variable, e.g. "x". */
  variable: string;
  /** Named constants the expression may use. */
  constants?: Record<string, number>;
};

export type ParamMeta = NumberParamMeta | BooleanParamMeta | ExpressionParamMeta;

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
  /**
   * Ask the player to change a param (direct manipulation: dragging a point).
   * Only call it in "free" mode. The player stays the owner of all param state.
   */
  setParam: (id: string, value: ParamValue) => void;
};

/**
 * Named, already-formatted values computed by a block's own maths: "33,554,432", "2.100",
 * "30°". Captions say `{name}` and the player fills them in, so the LLM never states a
 * computed number. Same names for any params (only props decide which names exist).
 */
export type Readouts = Record<string, string>;

export type BlockDefinition<P> = {
  name: string;
  /** One line: what this block shows. Goes into the LLM catalog. */
  purpose: string;
  /** "Good for …" and "Not for …" lines for the catalog, so the model knows when to say no. */
  goodFor: string;
  notFor: string;
  propsSchema: z.ZodType<P>;
  /** Numbers that are part of the picture itself, so captions may write them out (the unit circle's radius, 1). */
  given?: number[];
  /** Param metadata. A function of props, because ranges can depend on them (n: 1..nMax). */
  params: (props: P) => ParamMeta[];
  /** Ids a beat may highlight, given these props. */
  targets: (props: P) => TargetMeta[];
  /** Every readout for these props and params. Pure; no React. */
  readouts: (props: P, params: ParamValues) => Readouts;
  /**
   * One line per readout name, for the catalog. A name with `<curve>` (or another
   * `<…>` part) stands for one readout per value of that part.
   */
  readoutInfo: Record<string, string>;
  /** Renders the board. Must fill its container. */
  Component: ComponentType<BlockViewProps<P>>;
  /** Optional side-panel readout. */
  Panel?: ComponentType<BlockViewProps<P>>;
};

/** A block with its props type erased, as the generic player and validator see it. */
export type AnyBlockDefinition = BlockDefinition<unknown>;

export function defaultParams(metas: ParamMeta[]): ParamValues {
  return Object.fromEntries(metas.map((m) => [m.id, m.default]));
}

/** Read a number param, falling back when it is missing or the wrong type. */
export function numParam(params: ParamValues, id: string, fallback: number): number {
  const v = params[id];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

export function boolParam(params: ParamValues, id: string, fallback = false): boolean {
  const v = params[id];
  return typeof v === "boolean" ? v : fallback;
}

export function strParam(params: ParamValues, id: string, fallback: string): string {
  const v = params[id];
  return typeof v === "string" ? v : fallback;
}
