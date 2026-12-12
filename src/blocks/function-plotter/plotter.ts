/** Pure maths for function-plotter. No React. */
import type { RealFn } from "@/lib/math/fn";

export type Pt = [number, number];

/** Slope of the line through (x0, f(x0)) and (x0 + h, f(x0 + h)). */
export function secantSlope(f: RealFn, x0: number, h: number): number {
  return (f(x0 + h) - f(x0)) / h;
}

/** Numeric derivative: central difference with a tiny step scaled to x0. */
export function tangentSlope(f: RealFn, x0: number): number {
  const e = 1e-5 * Math.max(1, Math.abs(x0));
  return (f(x0 + e) - f(x0 - e)) / (2 * e);
}

/** The two ends of the line through (x0, y0) with slope m, across [xMin, xMax]. */
export function lineAcross(x0: number, y0: number, m: number, [xMin, xMax]: [number, number]): [Pt, Pt] {
  return [
    [xMin, y0 + m * (xMin - x0)],
    [xMax, y0 + m * (xMax - x0)],
  ];
}

/**
 * Is f continuous between two samples? Bisects toward the bigger jump: a pole
 * (1/x at 0) shows up as a midpoint outside the two values, or a non-finite one.
 */
function continuousBetween(f: RealFn, a: Pt, b: Pt, span: number, depth = 10): boolean {
  let [x1, y1] = a;
  let [x2, y2] = b;
  for (let i = 0; i < depth; i++) {
    if (Math.abs(y2 - y1) <= span * 0.2) return true;
    const xm = (x1 + x2) / 2;
    const ym = f(xm);
    if (!Number.isFinite(ym)) return false;
    const lo = Math.min(y1, y2);
    const hi = Math.max(y1, y2);
    const tol = (hi - lo) * 0.02;
    if (ym < lo - tol || ym > hi + tol) return false;
    if (Math.abs(ym - y1) > Math.abs(y2 - ym)) {
      x2 = xm;
      y2 = ym;
    } else {
      x1 = xm;
      y1 = ym;
    }
  }
  return true;
}

/**
 * Sample f across xRange into polyline pieces. The line breaks where f is NaN/Infinity
 * or jumps (a pole), so 1/x never draws a vertical line. Far-off values are clamped so
 * SVG coordinates stay sane; the board clips them anyway.
 */
export function sampleCurve(
  f: RealFn,
  [xMin, xMax]: [number, number],
  [yMin, yMax]: [number, number],
  samples = 400,
): Pt[][] {
  const span = yMax - yMin;
  const far = span * 20;
  const pieces: Pt[][] = [];
  let current: Pt[] = [];
  let prev: Pt | null = null;
  const flush = () => {
    if (current.length >= 2) pieces.push(current);
    current = [];
  };

  for (let i = 0; i <= samples; i++) {
    const x = xMin + ((xMax - xMin) * i) / samples;
    const y = f(x);
    if (!Number.isFinite(y)) {
      flush();
      prev = null;
      continue;
    }
    const pt: Pt = [x, y];
    if (prev) {
      const bothAbove = prev[1] > yMax && y > yMax;
      const bothBelow = prev[1] < yMin && y < yMin;
      if (!bothAbove && !bothBelow && !continuousBetween(f, prev, pt, span)) flush();
    }
    current.push([x, Math.min(Math.max(y, yMin - far), yMax + far)]);
    prev = pt;
  }
  flush();
  return pieces;
}

/** 3 decimals, "undefined" for NaN/Infinity, no "-0.000". */
export function fmt3(v: number): string {
  if (!Number.isFinite(v)) return "undefined";
  const s = v.toFixed(3);
  return s === "-0.000" ? "0.000" : s;
}

/** Up to 3 decimals, trailing zeros dropped, real minus sign: 1 → "1", -0.25 → "−0.25". */
export function fmtShort(v: number): string {
  if (!Number.isFinite(v)) return "undefined";
  const s = String(Number(v.toFixed(3)));
  return s === "-0" ? "0" : s.replace("-", "−");
}
