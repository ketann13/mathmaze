import { describe, expect, test } from "vitest";
import { formatTime, steps } from "@/blocks/growth-compare/growth";
import { secantSlope, tangentSlope } from "@/blocks/function-plotter/plotter";
import { pointAt } from "@/blocks/unit-circle/circle";
import { add, type V } from "@/blocks/vectors-2d/vectors";
import { filledCaptions, validateScene, type Scene } from "@/engine/spec";
import { makeRealFunction } from "@/lib/math/fn";
import { HANDMADE_SCENES, matchScene } from ".";
import { numbersIn } from "./captionNumbers";

function scene(id: string): Scene {
  const entry = HANDMADE_SCENES.find((s) => (s.spec as { id: string }).id === id);
  if (!entry) throw new Error(`no scene ${id}`);
  const r = validateScene(entry.spec);
  if (!r.ok) throw new Error(r.errors.join("\n"));
  return r.scene;
}

/** The value a beat tweens `param` to (so captions are checked against the scene's own numbers). */
function target(s: Scene, beat: number, param: string): number {
  const action = s.beats[beat].actions.find((a) => a.kind === "setParam" && a.param === param);
  if (!action || action.kind !== "setParam" || typeof action.to !== "number") {
    throw new Error(`beat ${beat + 1} does not set ${param}`);
  }
  return action.to;
}

const round = (v: number, digits = 0) => Number(v.toFixed(digits));
/** "18.3 min" → 18.3 */
const timeValue = (stepCount: number) => parseFloat(formatTime(stepCount));

describe("handmade scenes", () => {
  test.each(HANDMADE_SCENES.map((s) => [s.example, s] as const))("%s is valid", (_, entry) => {
    const result = validateScene(entry.spec);
    if (!result.ok) throw new Error(result.errors.join("\n"));
    expect(matchScene(entry.example)?.id).toBe(result.scene.id);
  });

  test("ids are unique", () => {
    const ids = HANDMADE_SCENES.map((s) => (s.spec as { id: string }).id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("matchScene", () => {
  test("matches by keywords", () => {
    expect(matchScene("linear vs exponential time complexity")?.id).toBe("linear-vs-exponential");
    expect(matchScene("Why is Merge Sort faster than bubble sort?")?.id).toBe("merge-vs-bubble-sort");
    expect(matchScene("what is a derivative")?.id).toBe("what-is-a-derivative");
    expect(matchScene("how do you add two vectors tip to tail")?.id).toBe("adding-vectors");
    expect(matchScene("unit circle and sine")?.id).toBe("unit-circle-and-sine");
    expect(matchScene("Why does sin(x) look like a wave?")?.id).toBe("unit-circle-and-sine");
  });

  test("returns null when nothing matches", () => {
    expect(matchScene("probability of rolling a six")).toBeNull();
    expect(matchScene("")).toBeNull();
  });
});

test("numbersIn", () => {
  expect(numbersIn("Around n = 5, 2ⁿ passes n². By n = 12 it's 28× bigger.")).toEqual([5, 12, 28]);
  expect(numbersIn("about 50,000× apart")).toEqual([50000]);
  expect(numbersIn("a + b = (4, 3). The bottom: −1. Slope: 2.01.")).toEqual([4, 3, -1, 2.01]);
});

/**
 * Every number in every FILLED caption (placeholders replaced by the block's readouts),
 * computed independently from the scene and the block's maths (rule 3).
 * One list per beat, in the order the numbers appear.
 */
const CAPTION_NUMBERS: Record<string, (s: Scene) => number[][]> = {
  "linear-vs-exponential": (s) => {
    const n2 = target(s, 1, "n");
    const n3 = target(s, 2, "n");
    const n4 = target(s, 3, "n");
    const n5 = target(s, 4, "n");
    expect(steps("exp", n5 + 1) / steps("exp", n5)).toBe(2); // "each time n goes up by one, the work doubles"
    return [
      [],
      [n2, round(steps("exp", n2) / steps("n2", n2))],
      [n3, steps("exp", n3), steps("n", n3)],
      [n4, timeValue(steps("exp", n4)), timeValue(steps("n", n4))],
      [n5, timeValue(steps("exp", n5))],
    ];
  },

  "merge-vs-bubble-sort": (s) => {
    const n = target(s, 1, "n");
    const last = target(s, 2, "n");
    const million = 1e6;
    const ratio = (k: number) => steps("n2", k) / steps("nlogn", k);
    // "For a million items it'd be tens of thousands."
    expect(ratio(million)).toBeGreaterThan(10_000);
    expect(ratio(million)).toBeLessThan(100_000);
    return [[], [n, steps("n2", n), steps("nlogn", n), ratio(n)], [last, round(ratio(last), 1)]];
  },

  "what-is-a-derivative": (s) => {
    const props = s.block.props as { fn: string; x0: { default: number } };
    const r = makeRealFunction(props.fn);
    if (!r.ok) throw new Error(r.error);
    const x0 = props.x0.default;
    const slope = (beat: number) => round(secantSlope(r.f, x0, target(s, beat, "h")), 3);
    const derivative = round(tangentSlope(r.f, x0), 3);
    return [[slope(0)], [slope(1)], [slope(2)], [slope(3), derivative], [derivative, x0]];
  },

  "adding-vectors": (s) => {
    const { a, b } = s.block.props as { a: V; b: V };
    const sum = add(a, b);
    return [[a[0], a[1]], [b[0], b[1]], [], [sum[0], sum[1]]];
  },

  "unit-circle-and-sine": (s) => {
    const theta = (beat: number) => target(s, beat, "theta");
    // The point's height at that beat's angle, as the caption rounds it (+ 0 turns −0 into 0).
    const height = (beat: number) => round(pointAt(theta(beat))[1], 1) + 0;
    return [
      [theta(0), height(0), theta(0)],
      [theta(1), theta(1), height(1)],
      [theta(2), height(2)],
      [theta(3), height(3)],
      [],
    ];
  },
};

describe("every caption number matches our maths", () => {
  test("every handmade scene has a caption check", () => {
    const ids = HANDMADE_SCENES.map((h) => (h.spec as { id: string }).id).sort();
    expect(Object.keys(CAPTION_NUMBERS).sort()).toEqual(ids);
  });

  test.each(Object.keys(CAPTION_NUMBERS))("%s", (id) => {
    const s = scene(id);
    const expected = CAPTION_NUMBERS[id](s);
    expect(expected).toHaveLength(s.beats.length);
    filledCaptions(s).forEach((caption, i) => {
      expect(caption, `beat ${i + 1} has an unfilled placeholder`).not.toMatch(/[{}]/);
      expect(numbersIn(caption), `beat ${i + 1}: "${caption}"`).toEqual(expected[i]);
    });
  });
});

/** The free-play challenges have real answers inside the unlocked ranges. */
describe("challenges are answerable", () => {
  test("2ⁿ passes n² for good at 5 (and on a log scale 2ⁿ is a straight line)", () => {
    const passedForGood = (n: number) => Array.from({ length: 50 - n + 1 }, (_, i) => n + i).every((k) => steps("exp", k) > steps("n2", k));
    let n = 1;
    while (!passedForGood(n)) n++;
    expect(n).toBe(5);
    const slope = (k: number) => Math.log10(steps("exp", k + 1)) - Math.log10(steps("exp", k));
    expect(slope(3)).toBeCloseTo(slope(40), 9);
  });

  test("n² first takes 3× the steps of n log n at n = 10", () => {
    let n = 2;
    while (steps("n2", n) < 3 * steps("nlogn", n)) n++;
    expect(n).toBe(10);
  });

  test("x² has a flat tangent inside x₀'s range", () => {
    const r = makeRealFunction("x^2");
    if (!r.ok) throw new Error(r.error);
    expect(tangentSlope(r.f, 0)).toBeCloseTo(0, 6);
  });

  test("sin θ = 0.5 at two angles in one turn", () => {
    const hits = Array.from({ length: 361 }, (_, d) => d).filter((d) => Math.abs(pointAt(d)[1] - 0.5) < 1e-9);
    expect(hits).toEqual([30, 150]);
  });

  test("a + b can point straight up with whole parts in range", () => {
    const sum = add([3, 1], [-3, 2]);
    expect(sum[0]).toBe(0);
    expect(sum[1]).toBeGreaterThan(0);
  });
});
