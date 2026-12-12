/**
 * Pure maths for growth-compare. No React, no DOM. All numbers shown on screen come from here.
 */

export const CURVE_IDS = ["one", "logn", "n", "nlogn", "n2", "n3", "exp", "fact"] as const;
export type CurveId = (typeof CURVE_IDS)[number];

export const CURVE_INFO: Record<CurveId, { label: string; name: string }> = {
  one: { label: "1", name: "constant" },
  logn: { label: "log n", name: "logarithmic" },
  n: { label: "n", name: "linear" },
  nlogn: { label: "n log n", name: "n log n" },
  n2: { label: "n²", name: "quadratic" },
  n3: { label: "n³", name: "cubic" },
  exp: { label: "2ⁿ", name: "exponential" },
  fact: { label: "n!", name: "factorial" },
};

const LANCZOS = [
  676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];

/** Γ(x) for x > 0 (Lanczos). Used so n! is smooth while n is mid-tween. */
export function gamma(x: number): number {
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  const z = x - 1;
  let a = 0.99999999999980993;
  const t = z + 7.5;
  for (let i = 0; i < LANCZOS.length; i++) a += LANCZOS[i] / (z + i + 1);
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * a;
}

function factorialNumber(n: number): number {
  if (Number.isInteger(n)) {
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  return gamma(n + 1);
}

/** Steps for a curve at n. Works for fractional n (smooth tweening); exact for whole n where doubles allow. */
export function steps(id: CurveId, n: number): number {
  switch (id) {
    case "one":
      return 1;
    case "logn":
      return Math.log2(n);
    case "n":
      return n;
    case "nlogn":
      return n * Math.log2(n);
    case "n2":
      return n * n;
    case "n3":
      return n * n * n;
    case "exp":
      return Math.pow(2, n);
    case "fact":
      return factorialNumber(n);
  }
}

/** Exact step count for a whole n, as a BigInt where the curve is integer-valued. */
export function exactSteps(id: CurveId, n: number): bigint | number {
  const k = Math.round(n);
  switch (id) {
    case "exp":
      return BigInt(2) ** BigInt(k);
    case "fact": {
      let r = BigInt(1);
      for (let i = 2; i <= k; i++) r *= BigInt(i);
      return r;
    }
    case "one":
    case "n":
    case "n2":
    case "n3":
      return BigInt(Math.round(steps(id, k)));
    default:
      return steps(id, k);
  }
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function superscript(n: number) {
  return String(n)
    .split("")
    .map((d) => SUPERSCRIPT[Number(d)] ?? d)
    .join("");
}

function trimZeros(s: string) {
  return s.includes(".") ? s.replace(/\.?0+$/, "") : s;
}

/** Step count for the panel: grouped digits, or a × 10ⁿ form past 21 digits. */
export function formatSteps(value: bigint | number): string {
  if (typeof value === "number") {
    return value < 100 ? trimZeros(value.toFixed(1)) : Math.round(value).toLocaleString("en-US");
  }
  const digits = value.toString();
  if (digits.length <= 21) return value.toLocaleString("en-US");
  const mantissa = trimZeros(`${digits[0]}.${digits.slice(1, 3)}`);
  return `${mantissa} × 10${superscript(digits.length - 1)}`;
}

/** Axis label: 950, 1.2k, 3.4M, 7.5B, 1.1e12. */
export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs < 1000) return trimZeros(abs < 10 ? value.toFixed(1) : value.toFixed(0));
  if (abs < 1e6) return `${trimZeros((value / 1e3).toFixed(1))}k`;
  if (abs < 1e9) return `${trimZeros((value / 1e6).toFixed(1))}M`;
  if (abs < 1e12) return `${trimZeros((value / 1e9).toFixed(1))}B`;
  const exp = Math.floor(Math.log10(abs));
  return `${trimZeros((value / 10 ** exp).toFixed(1))}e${exp}`;
}

/** Steps per second the panel assumes ("a billion steps a second"). */
export const STEPS_PER_SECOND = 1e9;

const TIME_UNITS: { seconds: number; one: string; many: string }[] = [
  { seconds: 1e-9, one: "ns", many: "ns" },
  { seconds: 1e-6, one: "µs", many: "µs" },
  { seconds: 1e-3, one: "ms", many: "ms" },
  { seconds: 1, one: "s", many: "s" },
  { seconds: 60, one: "min", many: "min" },
  { seconds: 3600, one: "hour", many: "hours" },
  { seconds: 86400, one: "day", many: "days" },
  { seconds: 365.25 * 86400, one: "year", many: "years" },
];

/** Time to run `stepCount` steps at a billion a second, e.g. 2^40 → "18.3 min". */
export function formatTime(stepCount: number): string {
  const seconds = stepCount / STEPS_PER_SECOND;
  let unit = TIME_UNITS[0];
  for (const u of TIME_UNITS) if (seconds >= u.seconds) unit = u;
  const value = seconds / unit.seconds;
  let text: string;
  if (value >= 1e6) {
    const exp = Math.floor(Math.log10(value));
    text = `${trimZeros((value / 10 ** exp).toFixed(1))} × 10${superscript(exp)}`;
  } else {
    text = trimZeros(value.toPrecision(3));
    if (text.includes("e")) text = Math.round(value).toLocaleString("en-US");
  }
  const plural = text === "1" ? unit.one : unit.many;
  return `${text} ${plural}`;
}

/** Nice gridline step so that [0, max] gets about 4–5 lines. */
export function niceStep(max: number, lines = 4.5): number {
  const raw = max / lines;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return nice * mag;
}

/** "28" for 28.4×, "8.9" for 8.86×, "—" when the slower curve is 0 steps (log n at n = 1). */
export function formatRatio(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (value >= 1e6) return formatSteps(value);
  return value < 10 ? trimZeros(value.toFixed(1)) : Math.round(value).toLocaleString("en-US");
}
