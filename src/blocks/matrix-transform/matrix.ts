/** Pure maths for matrix-transform. Matrix [[a, b], [c, d]]: î lands on (a, c), ĵ on (b, d). */
export type V = [number, number];
export type M = [[number, number], [number, number]];

export const ENTRY_MIN = -3;
export const ENTRY_MAX = 3;
export const ENTRY_STEP = 0.5;

export const apply = (m: M, [x, y]: V): V => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
export const det = (m: M): number => m[0][0] * m[1][1] - m[0][1] * m[1][0];

/** Part-way from "do nothing" (t = 0) to the full matrix (t = 1), entry by entry. */
export function partWay(m: M, t: number): M {
  const mix = (from: number, to: number) => from + (to - from) * t;
  return [
    [mix(1, m[0][0]), mix(0, m[0][1])],
    [mix(0, m[1][0]), mix(1, m[1][1])],
  ];
}

export function snapEntry(v: number): number {
  const s = Math.round(v / ENTRY_STEP) * ENTRY_STEP;
  return Math.min(Math.max(s, ENTRY_MIN), ENTRY_MAX) + 0;
}

/** Up to 2 decimals, no trailing zeros, real minus sign. */
export function fmtEntry(v: number): string {
  const s = String(Number(v.toFixed(2)));
  return s === "-0" ? "0" : s.replace("-", "−");
}
export const fmtPoint = (p: V): string => `(${fmtEntry(p[0])}, ${fmtEntry(p[1])})`;
