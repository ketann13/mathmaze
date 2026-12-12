/** Pure maths for vectors-2d. No React. */

export type V = [number, number];

export const COMPONENT_MIN = -5;
export const COMPONENT_MAX = 5;

export const add = (p: V, q: V): V => [p[0] + q[0], p[1] + q[1]];
export const scale = (p: V, k: number): V => [p[0] * k, p[1] * k];
export const magnitude = (p: V): number => Math.hypot(p[0], p[1]);

/** Where b's tail sits: slid from the origin (t = 0) to a's tip (t = 1). */
export const tailOfB = (a: V, t: number): V => scale(a, t);

/** Snap one component to a whole number inside -5..5. */
export function snapComponent(v: number): number {
  return Math.min(Math.max(Math.round(v), COMPONENT_MIN), COMPONENT_MAX);
}

/** One component: whole, or one decimal mid-tween; real minus sign. */
export function formatComponent(v: number): string {
  const r = Math.round(v * 10) / 10;
  const text = Number.isInteger(r) ? String(r) : r.toFixed(1);
  return text === "-0" ? "0" : text.replace("-", "−");
}

/** "(3, 1)"; one decimal while a value is mid-tween; a real minus sign. */
export function formatVec(p: V): string {
  return `(${formatComponent(p[0])}, ${formatComponent(p[1])})`;
}

export function fmt2(v: number): string {
  return v.toFixed(2);
}

/** The scene's grid, grown to fit every point (plus a margin). */
export function viewBounds(grid: { x: V; y: V }, points: V[], margin = 1): { x: V; y: V } {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return {
    x: [Math.min(grid.x[0], ...xs.map((x) => x - margin)), Math.max(grid.x[1], ...xs.map((x) => x + margin))],
    y: [Math.min(grid.y[0], ...ys.map((y) => y - margin)), Math.max(grid.y[1], ...ys.map((y) => y + margin))],
  };
}
