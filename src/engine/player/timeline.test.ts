import { describe, expect, test } from "vitest";
import type { ParamValues } from "@/blocks/types";
import type { Action, Beat } from "@/engine/spec";
import { easeInOut, paramsAtBeatStart, runActions, type Frame } from "./timeline";

const beats: Beat[] = [
  { caption: "a", actions: [{ kind: "setParam", param: "n", to: 4 }] },
  { caption: "b", actions: [{ kind: "highlight", target: "exp" }, { kind: "setParam", param: "n", to: 12 }] },
  { caption: "c", actions: [{ kind: "setParam", param: "logScale", to: true }] },
];

/** A fake clock: each frame advances 16 ms. */
function fakeFrames(): Frame {
  let now = 0;
  return (cb) => {
    now += 16;
    queueMicrotask(() => cb(now));
  };
}

function harness(start: ParamValues, reducedMotion = false) {
  let params = { ...start };
  const seen: number[] = [];
  const highlights: string[] = [];
  const controller = new AbortController();
  const hooks = {
    getParams: () => params,
    setParam: (id: string, v: number | boolean) => {
      params = { ...params, [id]: v };
      if (typeof v === "number") seen.push(v);
    },
    highlight: (t: string) => highlights.push(t),
    reducedMotion,
    signal: controller.signal,
    frame: fakeFrames(),
  };
  return { hooks, seen, highlights, controller, get params() { return params; } };
}

describe("easeInOut", () => {
  test("starts at 0, ends at 1, symmetric", () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBe(0.5);
    expect(easeInOut(0.25) + easeInOut(0.75)).toBeCloseTo(1);
    // Manim's smooth: sigmoid with inflection 10.
    expect(easeInOut(0.25)).toBeCloseTo(0.0702, 3);
  });
});

describe("paramsAtBeatStart", () => {
  const defaults = { n: 1, logScale: false };
  test("applies earlier beats only", () => {
    expect(paramsAtBeatStart(beats, defaults, 0)).toEqual({ n: 1, logScale: false });
    expect(paramsAtBeatStart(beats, defaults, 2)).toEqual({ n: 12, logScale: false });
    expect(paramsAtBeatStart(beats, defaults, 3)).toEqual({ n: 12, logScale: true });
  });
});

describe("runActions", () => {
  const actions: Action[] = [
    { kind: "highlight", target: "exp" },
    { kind: "setParam", param: "n", to: 12, durationMs: 200 },
    { kind: "setParam", param: "logScale", to: true },
  ];

  test("tweens through in-between values and lands exactly", async () => {
    const h = harness({ n: 4, logScale: false });
    await runActions(actions, h.hooks);
    expect(h.highlights).toEqual(["exp"]);
    expect(h.seen.length).toBeGreaterThan(5);
    expect(h.seen.some((v) => v > 4 && v < 12)).toBe(true);
    expect(h.params).toEqual({ n: 12, logScale: true });
  });

  test("reduced motion jumps straight to the value", async () => {
    const h = harness({ n: 4, logScale: false }, true);
    await runActions(actions, h.hooks);
    expect(h.seen).toEqual([12]);
    expect(h.params).toEqual({ n: 12, logScale: true });
  });

  test("stops when aborted", async () => {
    const h = harness({ n: 4, logScale: false });
    const run = runActions(actions, h.hooks);
    h.controller.abort();
    await run;
    expect(h.params).toEqual({ n: 4, logScale: false });
  });
});
