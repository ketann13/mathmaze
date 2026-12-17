import { describe, expect, test } from "vitest";
import { atLeast, choose, exactly, orders, percent } from "./chance-bars/chance";
import { angleBetween, dot, shadow, shadowLength } from "./dot-product/dot";
import { addFractions, fmtSimple, lcm } from "./fraction-bars/fractions";
import { functionPlotterProps, plotterReadouts, constantsAt } from "./function-plotter/schema";
import { runningCounts } from "./long-run/run";
import { apply, det, partWay, type M } from "./matrix-transform/matrix";
import { holeA, holeB, holeC, polygonArea, triangles } from "./pythagoras/proof";
import { integral, strips, stripSum } from "./riemann-area/area";
import { areaProps } from "./riemann-area/schema";
import { makeRealFunction } from "@/lib/math/fn";

describe("matrix-transform", () => {
  const m: M = [[2, -1], [1, 1]];
  test("columns are where the base arrows land; halfway is halfway", () => {
    expect(apply(m, [1, 0])).toEqual([2, 1]);
    expect(apply(m, [0, 1])).toEqual([-1, 1]);
    expect(det(m)).toBe(3);
    expect(partWay(m, 0)).toEqual([[1, 0], [0, 1]]);
    expect(partWay(m, 0.5)).toEqual([[1.5, -0.5], [0.5, 1]]);
    expect(partWay(m, 1)).toEqual(m);
  });
});

test("fractions", () => {
  expect(lcm(4, 6)).toBe(12);
  expect(addFractions({ num: 1, den: 2 }, { num: 1, den: 3 })).toEqual({ num: 5, den: 6 });
  expect(fmtSimple({ num: 4, den: 2 })).toBe("2");
  expect(fmtSimple({ num: 0, den: 5 })).toBe("0");
});

test("area: strips approach the integral, negative area counts as negative", () => {
  expect(integral(Math.sin, 0, Math.PI)).toBeCloseTo(2, 9);
  expect(integral((x) => -x, 0, 2)).toBeCloseTo(-2, 9);
  expect(stripSum(strips((x) => x * x, 0, 3, 3, "left"))).toBe(5);
  expect(stripSum(strips((x) => x * x, 0, 3, 3, "right"))).toBe(14);
  const bad = areaProps.safeParse({ fn: "1/x", xRange: [-1, 2], yRange: [-1, 5], a: 0, b: 2 });
  expect(bad.success).toBe(false);
});

test("chance", () => {
  expect(choose(20, 10)).toBe(184756);
  expect(exactly(2, 2, 0.5)).toBe(0.25);
  expect(atLeast(4, 1, 1 / 6)).toBeCloseTo(1 - (5 / 6) ** 4, 12);
  expect(orders(2, 1)).toEqual([[1, 0], [0, 1]]);
  for (let k = 0; k <= 5; k++) expect(orders(5, k)).toHaveLength(choose(5, k));
  expect([percent(0.25), percent(1), percent(0), percent(0.00098)]).toEqual(["25%", "100%", "0%", "0.098%"]);
});

test("long run: a run replays the same, and settles near the chance", () => {
  expect(runningCounts(7, 0.5, 200)).toEqual(runningCounts(7, 0.5, 200));
  expect(runningCounts(7, 0.5, 200)).not.toEqual(runningCounts(8, 0.5, 200));
  let total = 0;
  for (let r = 1; r <= 50; r++) total += runningCounts(r, 1 / 6, 1000)[1000];
  expect(total / 50_000).toBeCloseTo(1 / 6, 2);
});

test("dot product", () => {
  expect(dot([4, 0], [3, 3])).toBe(12);
  expect(shadow([4, 0], [3, 3])).toEqual([3, 0]);
  expect(shadowLength([4, 0], [-2, 3])).toBe(-2);
  expect(angleBetween([4, 0], [0, 3])).toBeCloseTo(90, 9);
  expect(angleBetween([0, 0], [0, 3])).toBeNaN();
});

describe("pythagoras: the sliding proof adds up", () => {
  test.each([[3, 4], [1, 12], [5, 5]])("legs %i and %i", (a, b) => {
    const big = (a + b) ** 2;
    const tris = triangles(a, b, 0).reduce((s, t) => s + polygonArea(t), 0);
    expect(polygonArea(holeC(a, b))).toBeCloseTo(a * a + b * b, 9);
    expect(tris + polygonArea(holeC(a, b))).toBeCloseTo(big, 9);
    expect(polygonArea(holeA(a, b))).toBe(a * a);
    expect(polygonArea(holeB(a, b))).toBe(b * b);
    // Slid: the triangles pair up into two a × b rectangles, clear of both holes.
    const [t1, t2, t3, t4] = triangles(a, b, 1);
    const box = (ts: [number, number][]) => [Math.min(...ts.map((p) => p[0])), Math.min(...ts.map((p) => p[1])), Math.max(...ts.map((p) => p[0])), Math.max(...ts.map((p) => p[1]))];
    expect(box([...t1, ...t3])).toEqual([0, 0, a, b]);
    expect(box([...t2, ...t4])).toEqual([a, b, a + b, a + b]);
  });
});

describe("function-plotter slider", () => {
  const base = {
    fn: "a*x^2", xRange: [-4, 4], yRange: [-6, 6],
    slider: { name: "a", min: -3, max: 3, step: 0.1, default: 1 },
    x0: { min: -4, max: 4, step: 0.1, default: 2 }, h: { min: 0.01, max: 2, step: 0.01, default: 1 },
  };
  test("the slider's value feeds the formula", () => {
    const p = functionPlotterProps.parse(base);
    expect(plotterReadouts(p, { a: -1 })).toMatchObject({ a: "−1", y0: "−4" });
    expect(constantsAt(p, {})).toEqual({ a: 1 });
    expect(makeRealFunction("a*x", { constants: constantsAt(p, { a: 3 }) })).toMatchObject({ ok: true });
  });
  test("its letter has to be in the formula", () => {
    const r = functionPlotterProps.safeParse({ ...base, fn: "abs(x)" });
    expect(r.success).toBe(false);
  });
});
