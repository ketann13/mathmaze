import { z } from "zod";
import { colors } from "@/config";
import { numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { CURVE_IDS, CURVE_INFO, exactSteps, formatRatio, formatSteps, formatTime, steps, type CurveId } from "./growth";

export const growthCompareProps = z
  .object({
    curves: z
      .array(z.enum(CURVE_IDS))
      .min(1)
      .max(CURVE_IDS.length)
      .refine((c) => new Set(c).size === c.length, "curves must not repeat")
      .describe("which curves race: one = 1, logn = log n, n, nlogn = n log n, n2 = n², n3 = n³, exp = 2ⁿ, fact = n!"),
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
export function currentN(props: GrowthCompareProps, params: ParamValues) {
  return Math.min(Math.max(numParam(params, "n", props.nStart), 1), props.nMax);
}

/** Readouts at the current n (rounded: captions name whole sizes). Names depend only on props. */
export function growthReadouts(props: GrowthCompareProps, params: ParamValues): Readouts {
  const n = Math.round(currentN(props, params));
  const curves = orderedCurves(props.curves);
  const out: Readouts = { n: String(n) };
  for (const id of curves) {
    out[`${id}.steps`] = formatSteps(exactSteps(id, n));
    out[`${id}.time`] = formatTime(steps(id, n));
  }
  // Every faster/slower pair, faster first: ratio.exp.n2 = 2ⁿ ÷ n².
  curves.forEach((slow, i) => {
    for (const fast of curves.slice(i + 1)) {
      out[`ratio.${fast}.${slow}`] = formatRatio(steps(fast, n) / steps(slow, n));
    }
  });
  return out;
}

export const GROWTH_READOUT_INFO: Record<string, string> = {
  n: "the current n, a whole number",
  "<curve>.steps": "steps that curve takes at n, with grouped digits (2ⁿ at 25 → 33,554,432)",
  "<curve>.time": "time for those steps at a billion steps a second (2ⁿ at 40 → 18.3 min)",
  "ratio.<faster>.<slower>": "how many times more steps the faster-growing curve takes (ratio.exp.n2 at 12 → 28)",
};
