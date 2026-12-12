import { describe, expect, test } from "vitest";
import { exactSteps, formatCompact, formatSteps, formatTime, gamma, niceStep, steps } from "./growth";

describe("steps", () => {
  test("2^n at n = 50", () => {
    expect(steps("exp", 50)).toBe(1125899906842624);
    expect(exactSteps("exp", 50)).toBe(BigInt("1125899906842624"));
  });

  test("12! = 479001600", () => {
    expect(steps("fact", 12)).toBe(479001600);
    expect(exactSteps("fact", 12)).toBe(BigInt(479001600));
  });

  test("n·log2(n) at 16 = 64", () => {
    expect(steps("nlogn", 16)).toBe(64);
  });

  test("factorial is smooth between whole numbers", () => {
    expect(gamma(5)).toBeCloseTo(24, 8);
    const mid = steps("fact", 4.5);
    expect(mid).toBeGreaterThan(24);
    expect(mid).toBeLessThan(120);
  });
});

describe("formatting", () => {
  test("time for 2^40 steps", () => {
    expect(formatTime(2 ** 40)).toBe("18.3 min");
  });

  test("time units", () => {
    expect(formatTime(40)).toBe("40 ns");
    expect(formatTime(2 ** 50)).toBe("13 days");
    expect(formatTime(1e9)).toBe("1 s");
    expect(formatTime(2 ** 60)).toBe("36.5 years");
  });

  test("compact axis labels", () => {
    expect(formatCompact(1200)).toBe("1.2k");
    expect(formatCompact(3.4e6)).toBe("3.4M");
    expect(formatCompact(1.1e12)).toBe("1.1e12");
    expect(formatCompact(500)).toBe("500");
  });

  test("exact step counts", () => {
    expect(formatSteps(exactSteps("exp", 60))).toBe("1,152,921,504,606,846,976");
    expect(formatSteps(exactSteps("fact", 60))).toBe("8.32 × 10⁸¹");
    expect(formatSteps(exactSteps("n", 25))).toBe("25");
  });

  test("gridline step", () => {
    expect(niceStep(1000)).toBe(250);
    expect(niceStep(4096)).toBe(1000);
  });
});
