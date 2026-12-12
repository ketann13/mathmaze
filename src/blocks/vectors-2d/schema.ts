import { z } from "zod";
import { colors } from "@/config";
import { rangeSpec } from "../shared/schema";
import type { ParamMeta, TargetMeta } from "../types";
import { COMPONENT_MAX, COMPONENT_MIN } from "./vectors";

const component = z.number().int().min(COMPONENT_MIN).max(COMPONENT_MAX);
const vec2 = z.tuple([component, component]);

export const vectors2dProps = z.object({
  a: vec2,
  b: vec2,
  /** The area always shown; it grows if a vector reaches past it. */
  grid: z.object({ x: rangeSpec, y: rangeSpec }),
  show: z
    .object({
      /** Start with a + b drawn. */
      sum: z.boolean().optional(),
      /** Start with b already moved to a's tip. */
      tipToTail: z.boolean().optional(),
    })
    .default({}),
});

export type Vectors2dProps = z.infer<typeof vectors2dProps>;

export function vectorParams(p: Vectors2dProps): ParamMeta[] {
  const comp = (id: string, label: string, value: number): ParamMeta => ({
    id,
    label,
    kind: "number",
    min: COMPONENT_MIN,
    max: COMPONENT_MAX,
    step: 1,
    default: value,
  });
  return [
    comp("ax", "a: right/left", p.a[0]),
    comp("ay", "a: up/down", p.a[1]),
    comp("bx", "b: right/left", p.b[0]),
    comp("by", "b: up/down", p.b[1]),
    { id: "t", label: "Slide b to a's tip", kind: "number", min: 0, max: 1, step: 0.01, default: p.show.tipToTail ? 1 : 0 },
    { id: "showSum", label: "Show a + b", kind: "boolean", default: p.show.sum ?? false },
  ];
}

export function vectorTargets(): TargetMeta[] {
  return [
    { id: "a", label: "vector a" },
    { id: "b", label: "vector b" },
    { id: "sum", label: "a + b" },
    { id: "tip", label: "the tip of a" },
  ];
}

export const VECTOR_COLORS = {
  a: colors.blue,
  b: colors.yellow,
  sum: colors.red,
  tip: colors.ink,
} as const;
