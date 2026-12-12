import { describe, expect, test } from "vitest";
import { makeRealFunction } from "@/lib/math/fn";
import { fmt3, lineAcross, sampleCurve, secantSlope, tangentSlope } from "./plotter";

function fn(expr: string) {
  const r = makeRealFunction(expr);
  if (!r.ok) throw new Error(r.error);
  return r.f;
}

const square = fn("x^2");

describe("slopes", () => {
  test("secant slope of x² at x0 = 1 is exactly 2 + h", () => {
    for (const h of [1, 0.5, 0.1, 0.01]) expect(secantSlope(square, 1, h)).toBeCloseTo(2 + h, 10);
  });

  test("tangent slope (numeric derivative)", () => {
    expect(tangentSlope(square, 1)).toBeCloseTo(2, 6);
    expect(tangentSlope(fn("sin(x)"), 0)).toBeCloseTo(1, 6);
    expect(tangentSlope(fn("x^3 - 2x"), 2)).toBeCloseTo(10, 5);
  });

  test("line across the board", () => {
    expect(lineAcross(1, 1, 2, [-1, 3])).toEqual([
      [-1, -3],
      [3, 5],
    ]);
  });
});

describe("sampleCurve", () => {
  test("a smooth curve is one piece", () => {
    expect(sampleCurve(square, [-1, 3], [-1, 6])).toHaveLength(1);
    expect(sampleCurve(fn("sin(x)"), [-10, 10], [-2, 2])).toHaveLength(1);
  });

  test.each([
    ["sample lands on 0", [-1, 3]],
    ["0 falls between samples", [-1.05, 3]],
  ] as const)("1/x breaks at the pole (%s)", (_, range) => {
    const pieces = sampleCurve(fn("1/x"), [range[0], range[1]], [-5, 5]);
    expect(pieces).toHaveLength(2);
    for (const piece of pieces) {
      const xs = piece.map((p) => p[0]);
      expect(Math.min(...xs) > 0 || Math.max(...xs) < 0).toBe(true);
    }
  });

  test("tan(x) breaks at both poles in view (±π/2)", () => {
    expect(sampleCurve(fn("tan(x)"), [-4, 4], [-3, 3]).length).toBe(3);
  });

  test("a steep but continuous curve is not broken on screen", () => {
    expect(sampleCurve(fn("x^9"), [-2, 2], [-3, 3])).toHaveLength(1);
  });
});

test("fmt3", () => {
  expect(fmt3(2.1)).toBe("2.100");
  expect(fmt3(-0.0001)).toBe("0.000");
  expect(fmt3(Infinity)).toBe("undefined");
});
