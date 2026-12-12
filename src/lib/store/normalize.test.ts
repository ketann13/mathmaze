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
    expect(normalizeQuestion("2ⁿ vs n² vs 5!")).toBe("2ⁿ vs n² vs 5!");
    expect(normalizeQuestion("area of π·r²")).toBe("area of π·r²");
  });

  test("nothing left", () => {
    expect(normalizeQuestion("what is the?")).toBe("");
  });
});
