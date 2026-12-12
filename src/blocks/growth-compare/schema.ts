import { z } from "zod";
import { colors } from "@/config";
import type { ParamMeta, TargetMeta } from "../types";
import { CURVE_IDS, CURVE_INFO, type CurveId } from "./growth";

export const growthCompareProps = z
  .object({
    curves: z
      .array(z.enum(CURVE_IDS))
      .min(1)
      .max(CURVE_IDS.length)
      .refine((c) => new Set(c).size === c.length, "curves must not repeat"),
    nMax: z.number().int().min(2).max(60),
    nStart: z.number().int().min(1),
  })
  .refine((p) => p.nStart <= p.nMax, { message: "nStart must be at most nMax", path: ["nStart"] });

export type GrowthCompareProps = z.infer<typeof growthCompareProps>;

export function growthParams(props: GrowthCompareProps): ParamMeta[] {
  return [
    { id: "n", label: "n", kind: "number", min: 1, max: props.nMax, step: 1, default: props.nStart },
    { id: "logScale", label: "Log scale", kind: "boolean", default: false },
  ];
}

export function growthTargets(props: GrowthCompareProps): TargetMeta[] {
  return props.curves.map((id) => ({ id, label: CURVE_INFO[id].label }));
}

export const CURVE_COLORS: Record<CurveId, string> = {
  n: colors.blue,
  n2: colors.yellow,
  exp: colors.red,
  nlogn: colors.lightBlue,
  logn: colors.green,
  n3: colors.orange,
  fact: colors.purple,
  one: colors.muted,
};

/** Curves in growth order (slowest first), whatever order props listed them in. */
export function orderedCurves(curves: readonly CurveId[]): CurveId[] {
  return CURVE_IDS.filter((id) => curves.includes(id));
}

/** Current n from the player's params, kept inside 1..nMax. May be fractional mid-tween. */
export function currentN(props: GrowthCompareProps, params: Record<string, number | boolean>) {
  const raw = typeof params.n === "number" ? params.n : props.nStart;
  return Math.min(Math.max(raw, 1), props.nMax);
}
