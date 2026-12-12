import { z } from "zod";
import { colors } from "@/config";
import { makeRealFunction } from "@/lib/math/fn";
import { numberParamSpec, rangeSpec } from "../shared/schema";
import { numParam, strParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { fmt3, fmtShort, secantSlope, tangentSlope } from "./plotter";

export const functionPlotterProps = z
  .object({
    /** f(x), evaluated only through src/lib/math (safe math.js). */
    fn: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .describe("f(x) in math.js syntax, x is the variable: x^3 - 2*x, sin(x), 1/x, exp(x), sqrt(x), abs(x)"),
    constants: z.record(z.string().regex(/^[a-zA-Z]\w*$/, "constant names are letters/digits"), z.number()).optional(),
    xRange: rangeSpec.describe("[min, max] of x shown"),
    yRange: rangeSpec.describe("[min, max] of y shown; fit the interesting part of the curve"),
    features: z
      .object({ secant: z.boolean().optional(), tangent: z.boolean().optional() })
      .default({}),
    /** The point on the curve. */
    x0: numberParamSpec.describe("the point's x: range, step and start value"),
    /** Secant gap. */
    h: numberParamSpec.describe("gap to the secant's second point; min must be > 0 (e.g. 0.01 to 2, step 0.01)"),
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

/** Readouts from the live f (the typed one in free play). Pure: no React. */
export function plotterReadouts(p: FunctionPlotterProps, params: ParamValues): Readouts {
  const text = strParam(params, "fn", p.fn);
  const made = makeRealFunction(text, { variable: "x", constants: p.constants });
  const f = made.ok ? made.f : () => NaN;
  const x0 = numParam(params, "x0", p.x0.default);
  const h = numParam(params, "h", p.h.default);
  return {
    x0: fmtShort(x0),
    h: fmtShort(h),
    y0: fmtShort(f(x0)),
    "x0+h": fmtShort(x0 + h),
    "secant.slope": fmt3(secantSlope(f, x0, h)),
    "tangent.slope": fmt3(tangentSlope(f, x0)),
  };
}

export const PLOTTER_READOUT_INFO: Record<string, string> = {
  x0: "the point's x (1, 1.5)",
  h: "the gap from x₀ to the second point",
  y0: "f(x₀), the height of the curve at the point",
  "x0+h": "x of the second point",
  "secant.slope": "slope of the line through the two points, 3 decimals (2.100)",
  "tangent.slope": "the derivative at x₀: slope of the tangent, 3 decimals (2.000)",
};
