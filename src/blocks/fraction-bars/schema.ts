import { z } from "zod";
import { colors } from "@/config";
import { numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { addFractions, fmtFrac, fmtSimple, lcm, over, trim, type Frac } from "./fractions";

const NUM_MAX = 12;
const DEN_MAX = 12;
const frac = z.object({ num: z.number().int().min(0).max(NUM_MAX), den: z.number().int().min(1).max(DEN_MAX) });

export const fractionProps = z.object({
  a: frac.describe("the first fraction, num/den"),
  b: frac.optional().describe("a second fraction, to add or compare; leave out for a lesson on one fraction"),
});
export type FractionProps = z.infer<typeof fractionProps>;

export function fractionParams(p: FractionProps): ParamMeta[] {
  const pair = (id: string, f: Frac): ParamMeta[] => [
    { id: `n${id}`, label: `${id}: pieces taken`, kind: "number", min: 0, max: NUM_MAX, step: 1, default: f.num },
    { id: `d${id}`, label: `${id}: pieces in a whole`, kind: "number", min: 1, max: DEN_MAX, step: 1, default: f.den },
  ];
  if (!p.b) return pair("a", p.a);
  return [
    ...pair("a", p.a),
    ...pair("b", p.b),
    { id: "common", label: "Cut into same-size pieces", kind: "number", min: 0, max: 1, step: 0.01, default: 0 },
    { id: "join", label: "Slide together (a + b)", kind: "number", min: 0, max: 1, step: 0.01, default: 0 },
  ];
}

export function fractionTargets(p: FractionProps): TargetMeta[] {
  return [
    { id: "a", label: "the bar for a" },
    ...(p.b ? [{ id: "b", label: "the bar for b" }, { id: "sum", label: "the a + b bar (needs join > 0)" }] : []),
  ];
}

export function currentFractions(p: FractionProps, params: ParamValues) {
  const read = (id: string, f: Frac) => {
    const num = numParam(params, `n${id}`, f.num); // fractional mid-tween: the shading slides
    const den = Math.max(1, Math.round(numParam(params, `d${id}`, f.den)));
    return { value: num / den, frac: { num: Math.round(num), den } };
  };
  const a = read("a", p.a);
  const b = p.b ? read("b", p.b) : null;
  const unit = (id: string) => Math.min(Math.max(numParam(params, id, 0), 0), 1);
  return {
    a, b,
    lcd: b ? lcm(a.frac.den, b.frac.den) : a.frac.den,
    sum: b ? addFractions(a.frac, b.frac) : null,
    common: b ? unit("common") : 0,
    join: b ? unit("join") : 0,
  };
}

export function fractionReadouts(p: FractionProps, params: ParamValues): Readouts {
  const { a, b, lcd, sum } = currentFractions(p, params);
  const describe = (id: string, f: Frac): Readouts => ({
    [id]: fmtFrac(f),
    [`${id}.num`]: String(f.num),
    [`${id}.den`]: String(f.den),
    [`${id}.decimal`]: trim(f.num / f.den, 3),
    [`${id}.percent`]: `${trim((100 * f.num) / f.den, 1)}%`,
  });
  const out = describe("a", a.frac);
  if (b && sum) {
    Object.assign(out, describe("b", b.frac), {
      lcd: String(lcd),
      "a.common": fmtFrac(over(a.frac, lcd)),
      "b.common": fmtFrac(over(b.frac, lcd)),
      sum: fmtFrac(sum),
      "sum.simple": fmtSimple(sum),
    });
  }
  return out;
}

export const FRACTION_READOUT_INFO: Record<string, string> = {
  "<f>": "the fraction, for <f> = a or b (b only with props.b): 1/2",
  "<f>.num": "pieces taken (top number)",
  "<f>.den": "pieces in a whole (bottom number)",
  "<f>.decimal": "as a decimal, up to 3 places",
  "<f>.percent": "as a percentage",
  lcd: "the lowest common denominator (6 for 1/2 and 1/3); only with b",
  "a.common": "a over the common denominator (3/6); only with b",
  "b.common": "b over the common denominator (2/6); only with b",
  sum: "a + b over the common denominator (5/6); only with b",
  "sum.simple": "a + b in lowest terms; only with b",
};

export const FRACTION_COLORS = { a: colors.blue, b: colors.yellow, sum: colors.green } as const;
