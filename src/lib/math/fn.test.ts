import { describe, expect, test } from "vitest";
import { makeRealFunction } from "./fn";
import { safeEvaluate } from "./safe";

function f(expr: string, constants?: Record<string, number>) {
  const r = makeRealFunction(expr, { constants });
  if (!r.ok) throw new Error(r.error);
  return r.f;
}

function error(expr: string) {
  const r = makeRealFunction(expr);
  expect(r.ok).toBe(false);
  return r.ok ? "" : r.error;
}

describe("makeRealFunction", () => {
  test("accepts normal functions", () => {
    expect(f("x^3 - 2x")(2)).toBe(4);
    expect(f("sin(x)")(Math.PI / 2)).toBeCloseTo(1);
    expect(f("a*x", { a: 2 })(3)).toBe(6);
  });

  test("1/x is fine, and undefined at 0", () => {
    const inv = f("1/x");
    expect(inv(2)).toBe(0.5);
    expect(Number.isFinite(inv(0))).toBe(false);
  });

  test("non-real values become NaN", () => {
    expect(f("sqrt(x)")(-1)).toBeNaN();
  });

  test("rejects junk with a short message", () => {
    expect(error("import(1)")).toBe("That function isn't allowed here.");
    expect(error("y + 1")).toBe("Unknown name 'y'. Use x.");
    expect(error("x +* 2")).toBe("Can't read that. Check brackets and operators.");
    expect(error("")).toBe("Type a function of x.");
    expect(error("x+".repeat(101))).toBe("Too long (200 characters max).");
    expect(error("f(t) = t")).toBe("That doesn't give a number.");
    expect(error("range(1, 1e9)")).toBe("That function isn't allowed here.");
  });
});

test("matrix builders are disabled inside expressions", () => {
  expect(() => safeEvaluate("zeros(100000, 100000)")).toThrow(/is disabled/);
});
