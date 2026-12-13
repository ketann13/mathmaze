import { describe, expect, test } from "vitest";
import { normalizeQuestion } from "./normalize";

describe("normalizeQuestion", () => {
  test("case, spaces and punctuation", () => {
    expect(normalizeQuestion("  What is   a DERIVATIVE?? ")).toBe("derivative");
    expect(normalizeQuestion("Explain, the unit circle!")).toBe("unit circle!");
  });

  test("filler words go, whole words only", () => {
    expect(normalizeQuestion("show me the slope of x^3 at x = 2")).toBe("slope of x^3 at x=2");
    expect(normalizeQuestion("How does a matrix work")).toBe("matrix work");
    expect(normalizeQuestion("what's theta")).toBe("theta");
    expect(normalizeQuestion("explanation of area")).toBe("explanation of area");
  });

  test("two wordings meet", () => {
    expect(normalizeQuestion("slope of x^3 at x=2")).toBe(normalizeQuestion("Slope of x^3 at x = 2?"));
    expect(normalizeQuestion("What is the derivative of sin(x)?")).toBe(normalizeQuestion("derivative of sin(x)"));
  });

  test("maths symbols and decimals stay", () => {
    expect(normalizeQuestion("is n log n < n^2?")).toBe("is n log n<n^2");
    expect(normalizeQuestion("cos of 1.5 rad.")).toBe("cos of 1.5 rad");
    expect(normalizeQuestion("2ⁿ vs n² vs 5!")).toBe("2^n vs n^2 vs 5!");
    expect(normalizeQuestion("area of π·r²")).toBe("area of π·r^2");
  });

  test("same maths, different spelling", () => {
    const key = normalizeQuestion("slope of x^3 at x = 2");
    expect(normalizeQuestion("Slope of x cubed at x=2")).toBe(key);
    expect(normalizeQuestion("slope of x³ at x = 2")).toBe(key);
    expect(normalizeQuestion("Can you please show me the slope of x³ at x = 2?")).toBe(key);
    expect(normalizeQuestion("n squared versus 2 to the n")).toBe("n^2 vs 2 to n");
    expect(normalizeQuestion("Linear vs. exponential")).toBe(normalizeQuestion("linear versus exponential"));
    expect(normalizeQuestion("explain maths of vectors")).toBe("math of vectors");
  });

  test("nothing left", () => {
    expect(normalizeQuestion("what is the?")).toBe("");
  });
});
