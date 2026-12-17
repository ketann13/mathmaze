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
    slider: z
      .object({
        name: z.string().regex(/^[abckmnpqrs]$/, "one letter: a, b, c, k, m, n, p, q, r or s"),
        min: z.number(),
        max: z.number(),
        step: z.number().positive(),
        default: z.number(),
      })
      .refine((p) => p.min < p.max && p.default >= p.min && p.default <= p.max, { message: "needs min < max, with default between them", path: ["default"] })
      .optional()
      .describe("a number in fn the lesson changes, like a in a*x^2, m in m*x + 1 or k in sin(k*x): its letter must appear in fn and becomes a param with that id"),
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
    const r = makeRealFunction(p.fn, { variable: "x", constants: constantsAt(p, {}) });
    if (p.slider && !new RegExp(`(^|[^a-zA-Z_])${p.slider.name}($|[^a-zA-Z_0-9(])`).test(p.fn)) {
      ctx.addIssue({ code: "custom", path: ["slider", "name"], message: `'${p.slider.name}' doesn't appear in fn '${p.fn}'; write it out, like ${p.slider.name}*x` });
    }
    if (!r.ok) ctx.addIssue({ code: "custom", path: ["fn"], message: `'${p.fn}' is not usable: ${r.error}` });
  });

export type FunctionPlotterProps = z.infer<typeof functionPlotterProps>;

/** Named numbers in fn right now: the scene's constants plus the slider's live value. */
export function constantsAt(
  p: { constants?: Record<string, number>; slider?: { name: string; default: number } },
  params: ParamValues,
): Record<string, number> | undefined {
  if (!p.slider) return p.constants;
  return { ...p.constants, [p.slider.name]: numParam(params, p.slider.name, p.slider.default) };
}

export function plotterParams(p: FunctionPlotterProps): ParamMeta[] {
  const metas: ParamMeta[] = [
    { id: "x0", label: "x₀ (the point)", kind: "number", ...p.x0 },
    { id: "h", label: "h (gap to second point)", kind: "number", ...p.h },
  ];
  if (p.slider) {
    const { name, ...range } = p.slider;
    metas.unshift({ id: name, label: `${name} (in the formula)`, kind: "number", ...range });
  }
  if (p.features.tangent) metas.push({ id: "showTangent", label: "Show tangent", kind: "boolean", default: false });
  metas.push({ id: "fn", label: "f(x) =", kind: "expression", default: p.fn, variable: "x", constants: constantsAt(p, {}) });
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
  const made = makeRealFunction(text, { variable: "x", constants: constantsAt(p, params) });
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
    ...(p.slider ? { [p.slider.name]: fmtShort(numParam(params, p.slider.name, p.slider.default)) } : {}),
  };
}

export const PLOTTER_READOUT_INFO: Record<string, string> = {
  x0: "the point's x (1, 1.5)",
  h: "the gap from x₀ to the second point",
  y0: "f(x₀), the height of the curve at the point",
  "x0+h": "x of the second point",
  "secant.slope": "slope of the line through the two points, 3 decimals (2.100)",
  "tangent.slope": "the derivative at x₀: slope of the tangent, 3 decimals (2.000)",
  "<slider>": "the slider's current value, under its own letter: {a} (only with props.slider)",
};
