import { z } from "zod";
import { colors } from "@/config";
import { boolParam, numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { COMPONENT_MAX, COMPONENT_MIN, formatVec, magnitude, type V } from "../vectors-2d/vectors";
import { angleBetween, dot, shadow, shadowLength } from "./dot";

const component = z.number().int().min(COMPONENT_MIN).max(COMPONENT_MAX);

export const dotProps = z.object({
  a: z.tuple([component, component]).describe("vector a: whole parts from -5 to 5"),
  b: z.tuple([component, component]).describe("vector b, the one that casts the shadow"),
  showShadow: z.boolean().default(false).describe("start with b's shadow on a already drawn"),
});
export type DotProps = z.infer<typeof dotProps>;

export function dotParams(p: DotProps): ParamMeta[] {
  const part = (id: string, label: string, value: number): ParamMeta => ({
    id, label, kind: "number", min: COMPONENT_MIN, max: COMPONENT_MAX, step: 1, default: value,
  });
  return [
    part("ax", "a: right/left", p.a[0]),
    part("ay", "a: up/down", p.a[1]),
    part("bx", "b: right/left", p.b[0]),
    part("by", "b: up/down", p.b[1]),
    { id: "showShadow", label: "Show b's shadow on a", kind: "boolean", default: p.showShadow },
  ];
}

export function dotTargets(): TargetMeta[] {
  return [
    { id: "a", label: "vector a" },
    { id: "b", label: "vector b" },
    { id: "shadow", label: "b's shadow on the line through a (needs showShadow)" },
    { id: "angle", label: "the angle between a and b" },
  ];
}

export function currentDot(p: DotProps, params: ParamValues) {
  const a: V = [numParam(params, "ax", p.a[0]), numParam(params, "ay", p.a[1])];
  const b: V = [numParam(params, "bx", p.b[0]), numParam(params, "by", p.b[1])];
  return { a, b, dot: dot(a, b), foot: shadow(a, b), angle: angleBetween(a, b), showShadow: boolParam(params, "showShadow", p.showShadow) };
}

const fix = (v: number, digits: number) => {
  const s = String(Number(v.toFixed(digits)));
  return s === "-0" ? "0" : s.replace("-", "−");
};

export function dotReadouts(p: DotProps, params: ParamValues): Readouts {
  const c = currentDot(p, params);
  return {
    a: formatVec(c.a),
    b: formatVec(c.b),
    "a.x": fix(c.a[0], 1),
    "a.y": fix(c.a[1], 1),
    "b.x": fix(c.b[0], 1),
    "b.y": fix(c.b[1], 1),
    "x.part": fix(c.a[0] * c.b[0], 1),
    "y.part": fix(c.a[1] * c.b[1], 1),
    dot: fix(c.dot, 1),
    "a.length": fix(magnitude(c.a), 2),
    "b.length": fix(magnitude(c.b), 2),
    shadow: fix(shadowLength(c.a, c.b), 2),
    angle: Number.isFinite(c.angle) ? `${fix(c.angle, 1)}°` : "undefined",
  };
}

export const DOT_READOUT_INFO: Record<string, string> = {
  a: "vector a as (3, 0)",
  b: "vector b",
  "<v>.x": "right/left part, for <v> = a or b",
  "<v>.y": "up/down part",
  "<v>.length": "length, up to 2 decimals",
  "x.part": "a.x × b.x",
  "y.part": "a.y × b.y",
  dot: "the dot product a · b, with sign",
  shadow: "signed length of b's shadow on a: negative when it points backwards",
  angle: "angle between them, with the ° sign",
};

export const DOT_COLORS = { a: colors.blue, b: colors.yellow, shadow: colors.green, against: colors.red } as const;
