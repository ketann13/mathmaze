import { describe, expect, test } from "vitest";
import { exactSteps, formatTime, steps } from "@/blocks/growth-compare/growth";
import { validateScene } from "@/engine/spec";
import { HANDMADE_SCENES, matchScene } from ".";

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
  });

  test("returns null when nothing matches", () => {
    expect(matchScene("what is a derivative")).toBeNull();
    expect(matchScene("")).toBeNull();
  });
});

// The handmade captions state numbers; check them against our own maths (rule 3).
describe("caption facts", () => {
  test("linear vs exponential", () => {
    expect(2 ** 5 > 5 ** 2 && 2 ** 4 <= 4 ** 2).toBe(true); // passes around n = 5
    expect(Math.round(steps("exp", 12) / steps("n2", 12))).toBe(28);
    expect(exactSteps("exp", 25)).toBe(BigInt(33554432)); // 33 million
    expect(formatTime(steps("exp", 40))).toBe("18.3 min");
    expect(formatTime(steps("n", 40))).toBe("40 ns");
    expect(formatTime(steps("exp", 50))).toBe("13 days");
    expect(steps("exp", 30)).toBeGreaterThan(1e9); // "about a billion"
  });

  test("merge vs bubble sort", () => {
    expect(steps("n2", 16)).toBe(256);
    expect(steps("nlogn", 16)).toBe(64);
    expect(Math.round(steps("n2", 1e6) / steps("nlogn", 1e6) / 1000)).toBe(50); // ~50,000×
  });
});
