import { z } from "zod";
import { colors } from "@/config";
import { numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";

const LEG_MAX = 12;
const leg = z.number().int().min(1).max(LEG_MAX);

export const pythagorasProps = z.object({
  a: leg.describe("one short side of the right triangle"),
  b: leg.describe("the other short side"),
});
export type PythagorasProps = z.infer<typeof pythagorasProps>;

export function pythagorasParams(p: PythagorasProps): ParamMeta[] {
  return [
    { id: "slide", label: "Slide the triangles", kind: "number", min: 0, max: 1, step: 0.01, default: 0 },
    { id: "a", label: "Side a", kind: "number", min: 1, max: LEG_MAX, step: 1, default: p.a },
    { id: "b", label: "Side b", kind: "number", min: 1, max: LEG_MAX, step: 1, default: p.b },
  ];
}

export function pythagorasTargets(): TargetMeta[] {
  return [
    { id: "triangles", label: "the four equal right triangles" },
    { id: "c2", label: "the tilted c × c hole (visible while slide = 0)" },
    { id: "a2", label: "the a × a hole (visible once slide = 1)" },
    { id: "b2", label: "the b × b hole (visible once slide = 1)" },
  ];
}

export function currentTriangle(p: PythagorasProps, params: ParamValues) {
  const a = numParam(params, "a", p.a);
  const b = numParam(params, "b", p.b);
  return { a, b, c: Math.hypot(a, b), slide: Math.min(Math.max(numParam(params, "slide", 0), 0), 1) };
}

export function pythagorasReadouts(p: PythagorasProps, params: ParamValues): Readouts {
  const { a: rawA, b: rawB } = currentTriangle(p, params);
  const [a, b] = [Math.round(rawA), Math.round(rawB)];
  return {
    a: String(a),
    b: String(b),
    a2: String(a * a),
    b2: String(b * b),
    c2: String(a * a + b * b),
    c: String(Number(Math.hypot(a, b).toFixed(2))),
  };
}

export const PYTHAGORAS_READOUT_INFO: Record<string, string> = {
  a: "length of side a",
  b: "length of side b",
  a2: "area of the a × a square",
  b2: "area of the b × b square",
  c2: "area of the c × c square, which equals a² + b²",
  c: "length of the long side c, up to 2 decimals",
};

export const PYTHAGORAS_COLORS = { a: colors.green, b: colors.yellow, c: colors.red, triangle: colors.brandDark } as const;
