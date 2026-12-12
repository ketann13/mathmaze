import { z } from "zod";
import { colors } from "@/config";
import { boolParam, numParam, type ParamMeta, type ParamValues, type TargetMeta } from "../types";
import { THETA_MAX, THETA_MIN } from "./circle";

export const unitCircleProps = z.object({
  /** Start with the sine wave drawn beside the circle. */
  showWave: z.boolean(),
  /** How the board's labels name the angle: 30° or π/6. Theta itself is always in degrees. */
  angleUnit: z.enum(["deg", "rad"]).default("deg"),
  /** Starting angle in degrees. */
  thetaStart: z.number().int().min(THETA_MIN).max(THETA_MAX).default(0),
});

export type UnitCircleProps = z.infer<typeof unitCircleProps>;

export function unitCircleParams(p: UnitCircleProps): ParamMeta[] {
  return [
    { id: "theta", label: "Angle θ (degrees)", kind: "number", min: THETA_MIN, max: THETA_MAX, step: 1, default: p.thetaStart },
    { id: "showWave", label: "Show the sine wave", kind: "boolean", default: p.showWave },
  ];
}

export function unitCircleTargets(): TargetMeta[] {
  return [
    { id: "point", label: "the point on the circle" },
    { id: "cos", label: "cos θ (across)" },
    { id: "sin", label: "sin θ (up)" },
    { id: "wave", label: "the sine wave" },
    { id: "angle", label: "the angle θ" },
  ];
}

export const CIRCLE_COLORS = {
  point: colors.ink,
  cos: colors.blue,
  sin: colors.yellow,
  wave: colors.yellow,
  angle: colors.orange,
} as const;

export function currentAngle(props: UnitCircleProps, params: ParamValues) {
  const theta = Math.min(Math.max(numParam(params, "theta", props.thetaStart), THETA_MIN), THETA_MAX);
  return { theta, showWave: boolParam(params, "showWave", props.showWave) };
}
