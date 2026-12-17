/** Pure maths for dot-product. */
import { magnitude, type V } from "../vectors-2d/vectors";

export const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1];

/** The foot of b's shadow on the line through a (the origin when a is zero). */
export function shadow(a: V, b: V): V {
  const len2 = dot(a, a);
  if (len2 < 1e-12) return [0, 0];
  const k = dot(a, b) / len2;
  return [a[0] * k, a[1] * k];
}

/** Signed length of the shadow: negative when b leans away from a. */
export const shadowLength = (a: V, b: V): number => (magnitude(a) < 1e-9 ? 0 : dot(a, b) / magnitude(a));

/** Degrees between a and b, 0 to 180; NaN when one has no direction. */
export function angleBetween(a: V, b: V): number {
  const m = magnitude(a) * magnitude(b);
  return m < 1e-9 ? NaN : (Math.acos(Math.min(1, Math.max(-1, dot(a, b) / m))) * 180) / Math.PI;
}
