/** Pure maths for chance-bars: repeat the same yes/no try n times, count the successes. */
export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - i + 1)) / i;
  return Math.round(r);
}
/** Chance of exactly k successes in n tries of chance p each. */
export const exactly = (n: number, k: number, p: number): number =>
  k < 0 || k > n ? 0 : choose(n, k) * p ** k * (1 - p) ** (n - k);
export function atLeast(n: number, k: number, p: number): number {
  let s = 0;
  for (let i = Math.max(0, k); i <= n; i++) s += exactly(n, i, p);
  return Math.min(s, 1);
}
/** 25%, 3.1%, 0.098%: two significant digits or more, never a false 0% or 100%. */
export function percent(v: number): string {
  const x = 100 * v;
  if (x <= 0) return "0%";
  if (x < 0.001) return "under 0.001%";
  if (x > 99.95 && x < 100 - 1e-9) return "over 99.9%";
  return `${x >= 1 ? Number(x.toFixed(1)) : Number(x.toPrecision(2))}%`;
}

/** Every order of n tries with exactly k successes, as 1s and 0s: successes-first orders come first. */
export function orders(n: number, k: number): number[][] {
  return Array.from({ length: 2 ** n }, (_, i) => Array.from({ length: n }, (_, j) => (i >> (n - 1 - j)) & 1))
    .filter((o) => o.reduce((a, b) => a + b, 0) === k)
    .reverse();
}
