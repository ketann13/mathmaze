import { describe, expect, test } from "vitest";
import linearVsExponential from "@/scenes/linear-vs-exponential.json";
import derivative from "@/scenes/what-is-a-derivative.json";
import { validateScene } from "./validate";

/** A fresh, valid scene to break in each test. */
function scene() {
  return structuredClone(linearVsExponential) as typeof linearVsExponential & Record<string, unknown>;
}

function errorsOf(json: unknown): string[] {
  const result = validateScene(json);
  expect(result.ok).toBe(false);
  return result.ok ? [] : result.errors;
}

describe("validateScene", () => {
  test("accepts the handmade scene", () => {
    const result = validateScene(scene());
    expect(result.ok).toBe(true);
  });

  test("rejects a param the block does not have", () => {
    const s = scene();
    s.beats[1].actions[1] = { kind: "setParam", param: "m", to: 12, durationMs: 2000 };
    expect(errorsOf(s)).toEqual([
      "beat 2, action 2: param 'm' does not exist on growth-compare; valid: n, logScale",
    ]);
  });

  test("rejects a value outside the param's range", () => {
    const s = scene();
    s.beats[2].actions[0] = { kind: "setParam", param: "n", to: 80, durationMs: 2000 };
    expect(errorsOf(s)).toEqual([
      "beat 3, action 1: n = 80 is out of range for growth-compare; must be 1 to 50",
    ]);
  });

  test("rejects a highlight target the block does not show", () => {
    const s = scene();
    s.beats[1].actions[0] = { kind: "highlight", target: "n3" };
    expect(errorsOf(s)).toEqual([
      "beat 2, action 1: highlight target 'n3' is not on this growth-compare; valid: n, n2, exp",
    ]);
  });

  test("rejects a correctIndex past the options", () => {
    const s = scene();
    s.predict.correctIndex = 3;
    expect(errorsOf(s)).toEqual([
      "predict.correctIndex is 3, but there are only 3 options (use 0 to 2)",
    ]);
  });

  test("rejects a value of the wrong type and an unknown free-play param", () => {
    const s = scene();
    s.beats[0].actions[0] = { kind: "setParam", param: "logScale", to: 4, durationMs: 1500 };
    s.freePlay.unlockedParams = ["n", "speed"];
    expect(errorsOf(s)).toEqual([
      "beat 1, action 1: param 'logScale' is true/false, got 4",
      "freePlay.unlockedParams: param 'speed' does not exist on growth-compare; valid: n, logScale",
    ]);
  });

  test("names an unknown block type and lists the valid ones", () => {
    const s = scene();
    (s.block as { type: string }).type = "pie-chart";
    const errors = errorsOf(s);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("block");
    expect(errors[0]).toContain("valid: growth-compare");
  });

  test("reports block props errors with their path", () => {
    const s = scene();
    s.block.props.nMax = 500;
    expect(errorsOf(s)[0]).toMatch(/^block\.props\.nMax: /);
  });

  test("reports structural errors in plain words", () => {
    const s = scene();
    s.beats = s.beats.slice(0, 1);
    s.predict.options = ["only one"];
    const errors = errorsOf(s);
    expect(errors.some((e) => e.startsWith("predict.options:"))).toBe(true);
    expect(errors.some((e) => e.startsWith("beats:"))).toBe(true);
  });

  test("expression params: beats can't set them, free play unlocks them via the flag", () => {
    const s = structuredClone(derivative) as typeof derivative & Record<string, unknown>;
    (s.beats[1].actions as unknown[])[0] = { kind: "setParam", param: "fn", to: 3 };
    s.freePlay.unlockedParams = ["x0", "fn"];
    expect(errorsOf(s)).toEqual([
      "beat 2, action 1: param 'fn' is a typed expression; beats can't change it",
      "freePlay.unlockedParams: 'fn' is a typed expression; remove it and set freePlay.allowCustomExpression to true instead",
    ]);
  });

  test("allowCustomExpression needs a block with an expression", () => {
    const s = scene();
    s.freePlay.allowCustomExpression = true;
    expect(errorsOf(s)).toEqual([
      "freePlay.allowCustomExpression: growth-compare has no expression to type; set it to false",
    ]);
  });

  test("rejects an unusable function", () => {
    const s = structuredClone(derivative);
    s.block.props.fn = "import(1)";
    expect(errorsOf(s)).toEqual([
      "block.props.fn: 'import(1)' is not usable: That function isn't allowed here.",
    ]);
  });

  test("rejects invalid JSON text", () => {
    expect(errorsOf("{ not json")[0]).toMatch(/^scene is not valid JSON/);
  });
});
