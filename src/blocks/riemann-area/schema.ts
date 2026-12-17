import { z } from "zod";
import { colors } from "@/config";
import { makeRealFunction, type RealFn } from "@/lib/math/fn";
import { fmt3, fmtShort } from "../function-plotter/plotter";
import { rangeSpec } from "../shared/schema";
import { boolParam, numParam, strParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { integral, strips, stripSum } from "./area";

export const areaProps = z
  .object({
    fn: z.string().trim().min(1).max(200).describe("f(x) in math.js syntax: x^2, sin(x), sqrt(x), 4 - x^2. Must be finite from a to b"),
    xRange: rangeSpec.describe("[min, max] of x shown; contains a and b"),
    yRange: rangeSpec.describe("[min, max] of y shown; contains 0 and the curve between a and b"),
    a: z.number().describe("left edge of the area"),
    b: z.number().describe("right edge of the area, bigger than a"),
    method: z.enum(["left", "mid", "right"]).default("left").describe("where each strip takes its height; left shows the error most clearly"),
    nStart: z.number().int().min(1).max(100).default(4).describe("strips at the start"),
  })
  .superRefine((p, ctx) => {
    const bad = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (p.a >= p.b) bad("b", "b must be bigger than a");
    if (p.a < p.xRange[0] || p.b > p.xRange[1]) bad("xRange", "must contain a and b");
    const r = makeRealFunction(p.fn, { variable: "x" });
    if (!r.ok) return bad("fn", `'${p.fn}' is not usable: ${r.error}`);
    for (let i = 0; i <= 200; i++) {
      if (!Number.isFinite(r.f(p.a + ((p.b - p.a) * i) / 200))) return bad("fn", `'${p.fn}' is not finite everywhere from ${p.a} to ${p.b}`);
    }
  });
export type AreaProps = z.infer<typeof areaProps>;

export function areaParams(p: AreaProps): ParamMeta[] {
  return [
    { id: "n", label: "Number of strips", kind: "number", min: 1, max: 100, step: 1, default: p.nStart },
    { id: "showExact", label: "Show the exact area", kind: "boolean", default: false },
    { id: "fn", label: "f(x) =", kind: "expression", default: p.fn, variable: "x" },
  ];
}

export function areaTargets(): TargetMeta[] {
  return [
    { id: "curve", label: "the curve" },
    { id: "strips", label: "the strips" },
    { id: "exact", label: "the exact area (needs showExact)" },
  ];
}

/** The last formula, compiled once: the board redraws on every animation frame. */
let last: { fn: string; f: RealFn } | null = null;
export function compiled(fn: string): RealFn {
  if (last?.fn !== fn) {
    const made = makeRealFunction(fn, { variable: "x" });
    last = { fn, f: made.ok ? made.f : () => NaN };
  }
  return last.f;
}

export function currentArea(p: AreaProps, params: ParamValues) {
  const fn = strParam(params, "fn", p.fn);
  const f = compiled(fn);
  const n = Math.min(Math.max(Math.round(numParam(params, "n", p.nStart)), 1), 100);
  return { fn, f, n, strips: strips(f, p.a, p.b, n, p.method), showExact: boolParam(params, "showExact") };
}

export function areaReadouts(p: AreaProps, params: ParamValues): Readouts {
  const c = currentArea(p, params);
  const sum = stripSum(c.strips);
  const exact = integral(c.f, p.a, p.b);
  return {
    n: String(c.n),
    a: fmtShort(p.a),
    b: fmtShort(p.b),
    width: fmtShort((p.b - p.a) / c.n),
    sum: fmt3(sum),
    exact: fmt3(exact),
    error: fmt3(Math.abs(sum - exact)),
  };
}

export const AREA_READOUT_INFO: Record<string, string> = {
  n: "how many strips",
  a: "left edge",
  b: "right edge",
  width: "width of one strip",
  sum: "total area of the strips, 3 decimals",
  exact: "the exact (signed) area under the curve: the integral, 3 decimals",
  error: "how far the strips are from the exact area, 3 decimals",
};

export const AREA_COLORS = { curve: colors.ink, from: colors.blue, to: colors.green, below: colors.red, exact: colors.yellow } as const;
