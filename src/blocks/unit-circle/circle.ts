/** Pure maths for the unit-circle block. Angles are in degrees unless named otherwise. */

export type V = [number, number];

export const THETA_MIN = 0;
export const THETA_MAX = 720;

/** Where the sine wave starts (math x), and how wide one radian of it is. */
export const WAVE_X0 = 1.5;
export const WAVE_UNITS_PER_RAD = 0.42;
/** One full turn of wave, in math units. */
export const WAVE_WIDTH = 2 * Math.PI * WAVE_UNITS_PER_RAD;

export const toRad = (deg: number) => (deg * Math.PI) / 180;

/** The point on the unit circle at theta degrees. */
export function pointAt(deg: number): V {
  return [Math.cos(toRad(deg)), Math.sin(toRad(deg))];
}

/** Fixed decimals with a real minus sign, and never "−0.00". */
export function fmt(n: number, digits = 2): string {
  const s = n.toFixed(digits);
  if (Number(s) === 0) return (0).toFixed(digits);
  return s.replace("-", "−");
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** Radians as a clean multiple of π when there is one ("π/6", "3π/2", "2π"), else 2 decimals. */
export function formatRad(deg: number): string {
  if (Math.abs(deg) < 1e-9) return "0";
  const r = Math.round(deg);
  // Clean when deg/180 is a fraction with denominator 1, 2, 3, 4, 6 or 12 (multiples of 15°).
  if (Math.abs(deg - r) < 1e-9 && r % 15 === 0) {
    const g = gcd(Math.abs(r), 180);
    const num = r / g;
    const den = 180 / g;
    const sign = num < 0 ? "−" : "";
    const n = Math.abs(num) === 1 ? "" : String(Math.abs(num));
    return den === 1 ? `${sign}${n}π` : `${sign}${n}π/${den}`;
  }
  return fmt(toRad(deg), 2);
}

/**
 * The angle (degrees) of a dragged point, continuous with the current theta: picks the
 * turn closest to `current`, snaps to whole degrees and keeps it inside 0..720.
 */
export function unwrapAngle(point: V, current: number): number {
  const raw = (Math.atan2(point[1], point[0]) * 180) / Math.PI; // (-180, 180]
  const turns = Math.round((current - raw) / 360);
  const deg = Math.round(raw + 360 * turns);
  return Math.min(Math.max(deg, THETA_MIN), THETA_MAX);
}

/** The point on the circle nearest `point`, snapped to whole degrees. */
export function snapToCircle(point: V, current: number): V {
  return pointAt(unwrapAngle(point, current));
}

/** The wave shows one turn at a time; past 360° it scrolls so theta stays at the right end. */
export function waveWindowStart(deg: number): number {
  return Math.max(0, deg - 360);
}

/** Math x of the wave at angle `deg`, given the window start. */
export function waveX(deg: number, windowStart: number): number {
  return WAVE_X0 + toRad(deg - windowStart) * WAVE_UNITS_PER_RAD;
}

/** Points of the traced wave from the window start up to theta. */
export function wavePoints(theta: number, stepDeg = 2): V[] {
  const start = waveWindowStart(theta);
  const pts: V[] = [];
  for (let d = start; d < theta; d += stepDeg) pts.push([waveX(d, start), Math.sin(toRad(d))]);
  pts.push([waveX(theta, start), Math.sin(toRad(theta))]);
  return pts;
}

/** Multiples of 90° inside the wave's current window, for tick labels. */
export function waveTicks(theta: number): number[] {
  const start = waveWindowStart(theta);
  const ticks: number[] = [];
  for (let d = Math.ceil(start / 90) * 90; d <= start + 360; d += 90) if (d > 0) ticks.push(d);
  return ticks;
}

/** The math area to show: the circle, one turn of wave if it's on, room for tick labels below and a readout strip above. */
export function viewBox(showWave: boolean): { x: V; y: V } {
  return { x: [-1.25, showWave ? WAVE_X0 + WAVE_WIDTH + 0.15 : 1.25], y: [-1.4, 1.9] };
}

/** "sin 30° = 0.50", or "sin(π/6) = 0.50" in radians. Mid-tween angles show as whole degrees. */
export function readout(fn: "sin" | "cos", deg: number, unit: "deg" | "rad"): string {
  const d = Math.round(deg);
  const value = fmt(fn === "sin" ? Math.sin(toRad(d)) : Math.cos(toRad(d)), 2);
  return unit === "deg" ? `${fn} ${d}° = ${value}` : `${fn}(${formatRad(d)}) = ${value}`;
}
