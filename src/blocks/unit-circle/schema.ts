import { z } from "zod";
import { colors } from "@/config";
import { boolParam, numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { fmt, formatRad, pointAt, THETA_MAX, THETA_MIN } from "./circle";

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

/** Readouts at the current angle, rounded to a whole degree like the board shows it. */
export function unitCircleReadouts(props: UnitCircleProps, params: ParamValues): Readouts {
  const d = Math.round(currentAngle(props, params).theta);
  const [x, y] = pointAt(d);
  const tan = Math.abs(x) < 1e-9 ? "undefined" : fmt(y / x, 2);
  return {
    theta: `${d}°`,
    rad: formatRad(d),
    sin: fmt(y, 2),
    cos: fmt(x, 2),
    tan,
    turns: fmt(d / 360, 2),
  };
}

export const CIRCLE_READOUT_INFO: Record<string, string> = {
  theta: "the angle in degrees (30°)",
  rad: "the same angle in radians, as a multiple of π when clean (π/6), else 2 decimals",
  sin: "sin θ, the point's height, 2 decimals (0.50)",
  cos: "cos θ, how far across the point is, 2 decimals (0.87)",
  tan: "tan θ = sin ÷ cos, 2 decimals, or 'undefined' at 90° and 270°",
  turns: "how many full turns θ is, 2 decimals (0.25 at 90°)",
};
