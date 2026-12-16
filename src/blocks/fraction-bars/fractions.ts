/** Pure maths for fraction-bars. Whole numerators and denominators only. */
export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
export const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

export type Frac = { num: number; den: number };
export const over = (f: Frac, den: number): Frac => ({ num: (f.num * den) / f.den, den });
export const addFractions = (a: Frac, b: Frac): Frac => {
  const den = lcm(a.den, b.den);
  return { num: over(a, den).num + over(b, den).num, den };
};
export function simplify(f: Frac): Frac {
  const g = gcd(f.num, f.den) || 1;
  return { num: f.num / g, den: f.den / g };
}
export const fmtFrac = (f: Frac): string => `${f.num}/${f.den}`;
/** "5/6", but "2" instead of "4/2". */
export const fmtSimple = (f: Frac): string => {
  const s = simplify(f);
  return s.den === 1 ? String(s.num) : fmtFrac(s);
};
export const trim = (v: number, digits: number): string => String(Number(v.toFixed(digits)));
