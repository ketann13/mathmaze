/** Pure maths for riemann-area. */
import type { RealFn } from "@/lib/math/fn";

export type Method = "left" | "mid" | "right";
const SHIFT: Record<Method, number> = { left: 0, mid: 0.5, right: 1 };

export type Strip = { x: number; width: number; height: number };

/** n equal strips under f from a to b, each as tall as f at its left edge, middle or right edge. */
export function strips(f: RealFn, a: number, b: number, n: number, method: Method): Strip[] {
  const width = (b - a) / n;
  return Array.from({ length: n }, (_, k) => ({ x: a + k * width, width, height: f(a + (k + SHIFT[method]) * width) }));
}

export const stripSum = (s: Strip[]): number => s.reduce((t, r) => t + r.width * r.height, 0);

/** The integral, by composite Simpson. Exact for cubics; good to about 9 digits for smooth f. */
export function integral(f: RealFn, a: number, b: number, n = 2000): number {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}
