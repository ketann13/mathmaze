import { z } from "zod";

/** A number param declared by the scene (range, step, start value). */
export const numberParamSpec = z
  .object({
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    default: z.number(),
  })
  .refine((p) => p.min < p.max, { message: "min must be less than max", path: ["min"] })
  .refine((p) => p.default >= p.min && p.default <= p.max, {
    message: "default must be between min and max",
    path: ["default"],
  });

export type NumberParamSpec = z.infer<typeof numberParamSpec>;

/** [min, max] with min < max. */
export const rangeSpec = z
  .tuple([z.number(), z.number()])
  .refine(([a, b]) => a < b, "range must be [min, max] with min < max");

/** Keep v inside [min, max] and on the step grid from min. */
export function snapToStep(v: number, min: number, max: number, step: number): number {
  const snapped = min + Math.round((v - min) / step) * step;
  const clamped = Math.min(Math.max(snapped, min), max);
  // Trim float noise (0.1 + 0.2) so values print cleanly.
  return Number(clamped.toFixed(10));
}
