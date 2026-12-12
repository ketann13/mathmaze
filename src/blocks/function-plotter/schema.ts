import { z } from "zod";
import { colors } from "@/config";
import { makeRealFunction } from "@/lib/math/fn";
import { numberParamSpec, rangeSpec } from "../shared/schema";
import type { ParamMeta, TargetMeta } from "../types";

export const functionPlotterProps = z
  .object({
    /** f(x), evaluated only through src/lib/math (safe math.js). */
    fn: z.string().trim().min(1).max(200),
    constants: z.record(z.string().regex(/^[a-zA-Z]\w*$/, "constant names are letters/digits"), z.number()).optional(),
    xRange: rangeSpec,
    yRange: rangeSpec,
    features: z
      .object({ secant: z.boolean().optional(), tangent: z.boolean().optional() })
      .default({}),
    /** The point on the curve. */
    x0: numberParamSpec,
    /** Secant gap. */
    h: numberParamSpec,
  })
  .superRefine((p, ctx) => {
    const r = makeRealFunction(p.fn, { variable: "x", constants: p.constants });
    if (!r.ok) ctx.addIssue({ code: "custom", path: ["fn"], message: `'${p.fn}' is not usable: ${r.error}` });
  });

export type FunctionPlotterProps = z.infer<typeof functionPlotterProps>;

export function plotterParams(p: FunctionPlotterProps): ParamMeta[] {
  const metas: ParamMeta[] = [
    { id: "x0", label: "x₀ (the point)", kind: "number", ...p.x0 },
    { id: "h", label: "h (gap to second point)", kind: "number", ...p.h },
  ];
  if (p.features.tangent) metas.push({ id: "showTangent", label: "Show tangent", kind: "boolean", default: false });
  metas.push({ id: "fn", label: "f(x) =", kind: "expression", default: p.fn, variable: "x", constants: p.constants });
  return metas;
}

export function plotterTargets(p: FunctionPlotterProps): TargetMeta[] {
  const t: TargetMeta[] = [
    { id: "curve", label: "the curve" },
    { id: "point", label: "the point at x₀" },
  ];
  if (p.features.secant) {
    t.push({ id: "secant", label: "the secant line" }, { id: "slopeLabel", label: "the slope label" });
  }
  if (p.features.tangent) t.push({ id: "tangent", label: "the tangent line" });
  return t;
}

export const PLOTTER_COLORS = {
  curve: colors.blue,
  point: colors.ink,
  secant: colors.yellow,
  tangent: colors.green,
} as const;
