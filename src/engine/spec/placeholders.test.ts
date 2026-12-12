import { describe, expect, test } from "vitest";
import linearVsExponential from "@/scenes/linear-vs-exponential.json";
import unitCircle from "@/scenes/unit-circle-and-sine.json";
import { fillPlaceholders, filledCaptions, literalNumbers, placeholderNames, readoutsAfterBeat } from "./placeholders";
import { validateScene, type Scene } from ".";

function load(json: unknown): Scene {
  const r = validateScene(json);
  if (!r.ok) throw new Error(r.errors.join("\n"));
  return r.scene;
}

describe("fillPlaceholders", () => {
  test("fills known names, leaves unknown ones", () => {
    expect(fillPlaceholders("{a} and {b.c} but {zzz}", { a: "1", "b.c": "(2, 3)" })).toBe("1 and (2, 3) but {zzz}");
    expect(placeholderNames("{x0+h} {sum.length} {x0+h}")).toEqual(["x0+h", "sum.length", "x0+h"]);
  });

  test("does not treat prototype keys as readouts", () => {
    expect(fillPlaceholders("{constructor}", {})).toBe("{constructor}");
  });
});

describe("readouts at the end of a beat", () => {
  test("growth-compare: values once n has reached the beat's target", () => {
    const s = load(linearVsExponential);
    expect(readoutsAfterBeat(s, 2)).toMatchObject({ n: "25", "exp.steps": "33,554,432", "n.steps": "25" });
    expect(readoutsAfterBeat(s, 3)["exp.time"]).toBe("18.3 min");
    expect(filledCaptions(s)[2]).toBe("n = 25: 2ⁿ needs 33,554,432 steps. n needs 25.");
  });

  test("unit-circle: the angle the beat turns to", () => {
    const s = load(unitCircle);
    expect(readoutsAfterBeat(s, 0)).toMatchObject({ theta: "30°", sin: "0.50", cos: "0.87", rad: "π/6" });
    expect(filledCaptions(s)[3]).toBe("At 270°, the bottom: −1.00.");
  });
});

test("literalNumbers skips formula parts", () => {
  expect(literalNumbers("x^3 at x = 2, 2ⁿ vs n², log2 n, 50,000× and −1.5")).toEqual([2, 50000, -1.5]);
});
