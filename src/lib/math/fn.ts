/**
 * Turn a user-typed expression into a real function f(x), through safe.ts only.
 * Used by blocks (to plot) and by the player (to validate "f(x) =" input as you type).
 */
import { MAX_EXPRESSION_LENGTH, safeCompile } from "./safe";

export type RealFn = (x: number) => number;
export type MakeFnResult = { ok: true; f: RealFn } | { ok: false; error: string };

const NOT_A_NUMBER = Symbol("not a number");

/** Math.js result → real number, NaN for complex values, NOT_A_NUMBER for anything else. */
function toReal(v: unknown): number | typeof NOT_A_NUMBER {
  if (typeof v === "number") return v;
  if (v && typeof v === "object") {
    if ("re" in v && "im" in v) {
      const { re, im } = v as { re: number; im: number };
      return Math.abs(im) < 1e-12 ? re : NaN;
    }
    if ("toNumber" in v && typeof (v as { toNumber: unknown }).toNumber === "function") {
      return (v as { toNumber: () => number }).toNumber();
    }
  }
  return NOT_A_NUMBER;
}

/** Short, friendly version of a math.js error. */
function friendly(err: unknown, variable: string): string {
  const msg = err instanceof Error ? err.message : String(err);
  const undefinedSymbol = /Undefined (?:symbol|function) ([\w]+)/.exec(msg);
  if (undefinedSymbol) return `Unknown name '${undefinedSymbol[1]}'. Use ${variable}.`;
  if (/is disabled/.test(msg)) return "That function isn't allowed here.";
  if (/Maximum call stack/i.test(msg)) return "That expression is too deep.";
  return "Can't read that. Check brackets and operators.";
}

const PROBES = Array.from({ length: 41 }, (_, i) => -10 + i * 0.5 + 0.0137);

export function makeRealFunction(
  expression: string,
  { variable = "x", constants = {} }: { variable?: string; constants?: Record<string, number> } = {},
): MakeFnResult {
  const text = expression.trim();
  if (!text) return { ok: false, error: `Type a function of ${variable}.` };
  if (text.length > MAX_EXPRESSION_LENGTH) {
    return { ok: false, error: `Too long (${MAX_EXPRESSION_LENGTH} characters max).` };
  }

  let compiled: ReturnType<typeof safeCompile>;
  try {
    compiled = safeCompile(text);
  } catch (err) {
    return { ok: false, error: friendly(err, variable) };
  }

  // A fresh scope per call, so an assignment inside the expression can't leak.
  const evaluate = (x: number) => compiled.evaluate({ ...constants, [variable]: x });

  let firstError: unknown = null;
  let anyFinite = false;
  for (const x of PROBES) {
    try {
      const r = toReal(evaluate(x));
      if (r === NOT_A_NUMBER) return { ok: false, error: "That doesn't give a number." };
      if (Number.isFinite(r)) anyFinite = true;
    } catch (err) {
      firstError ??= err;
    }
  }
  if (!anyFinite) {
    return {
      ok: false,
      error: firstError ? friendly(firstError, variable) : `No real values for ${variable} between -10 and 10.`,
    };
  }

  const f: RealFn = (x) => {
    try {
      const r = toReal(evaluate(x));
      return r === NOT_A_NUMBER ? NaN : r;
    } catch {
      return NaN;
    }
  };
  return { ok: true, f };
}
