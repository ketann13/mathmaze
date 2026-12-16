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
    // The caption still says "n = 25", so that is flagged too.
    expect(errorsOf(s)).toContain("beat 3, action 1: n = 80 is out of range for growth-compare; must be 1 to 50");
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

describe("caption placeholders and numbers", () => {
  const VALID =
    "valid: {n}, {n.steps}, {n.time}, {n2.steps}, {n2.time}, {exp.steps}, {exp.time}, {ratio.n2.n}, {ratio.exp.n}, {ratio.exp.n2}";

  test("an unknown placeholder lists the valid names", () => {
    const s = scene();
    s.beats[2].caption = "n = 25: 2ⁿ needs {exp.stepz} steps.";
    expect(errorsOf(s)).toEqual([`beat 3, caption: unknown placeholder {exp.stepz} on growth-compare; ${VALID}`]);
  });

  test("a number the beat sets may be written out; a computed one may not", () => {
    const s = scene();
    s.beats[2].caption = "n = 25: 2ⁿ needs 33,554,432 steps.";
    expect(errorsOf(s)).toEqual([
      `beat 3, caption: writes the number 33554432, but a caption may only write out a number its own beat sets (this beat sets n → 25). Here 33554432 is the value of {exp.steps}: write the one you mean instead. Use a placeholder for anything computed, or reword without the number; ${VALID}`,
    ]);
  });

  test("a beat that sets nothing can't write any number", () => {
    const s = scene();
    s.beats[1].actions = [{ kind: "highlight", target: "exp" }];
    s.beats[1].caption = "By n = 12 it's 28× bigger.";
    const errors = errorsOf(s);
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain("writes the number 12");
    expect(errors[0]).toContain("this beat sets no number");
    expect(errors[1]).toContain("writes the number 28");
  });

  test("formula exponents and bases are not numbers", () => {
    const s = scene();
    s.beats[0].caption = "Compare x^2, n², 2ⁿ and log2 n.";
    expect(validateScene(s).ok).toBe(true);
  });

  test("the scene's own formula may be named; other numbers still may not", () => {
    const s = structuredClone(derivative) as typeof derivative & Record<string, unknown>;
    s.block.props.fn = "1/x";
    s.beats[1].caption = "Look at 1/x here. Slope: {secant.slope}.";
    expect(validateScene(s).ok).toBe(true);
    s.beats[1].caption = "Look at 1/x here. Slope: 7.";
    expect(errorsOf(s)[0]).toContain("writes the number 7");
  });

  test("a stray brace is caught", () => {
    const s = scene();
    s.beats[0].caption = "Look at {the curve}.";
    expect(errorsOf(s)[0]).toMatch(/^beat 1, caption: a \{ or \} that is not a placeholder/);
  });

  test("placeholders are only for captions", () => {
    const s = scene();
    s.predict.ifRight = "Yes: {exp.steps} steps.";
    expect(errorsOf(s)).toEqual(["predict.ifRight: placeholders only work in beat captions; write the value out here"]);
  });

  test("negative values set by the beat may be written with a real minus", () => {
    const s = structuredClone(derivative) as typeof derivative & Record<string, unknown>;
    s.beats[0].actions = [{ kind: "setParam", param: "x0", to: -0.5, durationMs: 1000 }];
    s.beats[0].caption = "At x = −0.5 the slope is {tangent.slope}.";
    expect(validateScene(s).ok).toBe(true);
  });
});

describe("lesson shape", () => {
  test("a beat that sets a param to the value it already has is a no-op", () => {
    const s = scene();
    s.beats[1].actions[1] = { kind: "setParam", param: "n", to: 4, durationMs: 2000 }; // beat 1 already went to 4
    s.beats[1].caption = "Then 2ⁿ pulls ahead of n².";
    expect(errorsOf(s)).toEqual([
      "beat 2, action 2: n is already 4 at this point, so nothing moves; set a different value or drop the action",
    ]);
  });

  test("a scene that never moves anything is rejected", () => {
    const s = scene();
    s.beats = s.beats.slice(0, 2).map(() => ({ caption: "Look at 2ⁿ.", actions: [{ kind: "highlight", target: "exp" }] }));
    expect(errorsOf(s)).toEqual(["beats: no beat ever changes a param, so nothing moves; at least one beat needs a setParam"]);
  });

  test("every beat needs an action", () => {
    const s = scene();
    s.beats[0].actions = [];
    expect(errorsOf(s)[0]).toMatch(/^beat 1, actions: a beat needs at least one action/);
  });

  test("options must differ", () => {
    const s = scene();
    s.predict.options = ["n²", "2ⁿ", " N² "];
    // Options are trimmed before the check, and case doesn't matter.
    expect(errorsOf(s)).toEqual(["predict.options: option 3 repeats option 1 ('N²')"]);
  });

  test("free play needs a control; the challenge is plain words", () => {
    const s = scene();
    s.freePlay = { unlockedParams: [], allowCustomExpression: false, challenge: "Find where {exp.steps} passes a million." } as typeof s.freePlay;
    expect(errorsOf(s)).toEqual([
      "freePlay.unlockedParams: unlock at least one param so the student can try it themselves",
      "freePlay.challenge: no {placeholders} here (values change in free play); write a task in words",
    ]);
  });
});
