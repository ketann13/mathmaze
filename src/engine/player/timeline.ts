/**
 * Pure beat logic for the player. No React. Generic: knows nothing about any block.
 */
import type { ParamValues } from "@/blocks/types";
import type { Action, Beat } from "@/engine/spec";

export const DEFAULT_TWEEN_MS = 1200;

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/**
 * Manim's default rate function `smooth` (manim/utils/rate_functions.py): a sigmoid with
 * inflection 10, rescaled to hit 0 and 1 exactly. Slow start, quick middle, slow settle.
 */
export function easeInOut(t: number, inflection = 10): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const error = sigmoid(-inflection / 2);
  return Math.min(Math.max((sigmoid(inflection * (t - 0.5)) - error) / (1 - 2 * error), 0), 1);
}

/**
 * Params at the START of beat `index`: the defaults with every setParam of the earlier
 * beats applied. Back, Replay and skipping ahead all start from here, so they are
 * deterministic. `paramsAtBeatStart(beats, d, beats.length)` is the state after the last beat.
 */
export function paramsAtBeatStart(beats: Beat[], defaults: ParamValues, index: number): ParamValues {
  const params = { ...defaults };
  for (const beat of beats.slice(0, index)) {
    for (const action of beat.actions) {
      if (action.kind === "setParam") params[action.param] = action.to;
    }
  }
  return params;
}

export type Frame = (cb: (now: number) => void) => void;

export type RunHooks = {
  getParams: () => ParamValues;
  setParam: (id: string, value: number | boolean) => void;
  highlight: (target: string) => void;
  reducedMotion: boolean;
  signal: AbortSignal;
  /** requestAnimationFrame, injectable for tests. */
  frame?: Frame;
};

function tween(
  from: number,
  to: number,
  durationMs: number,
  onValue: (v: number) => void,
  signal: AbortSignal,
  frame: Frame,
): Promise<void> {
  return new Promise((resolve) => {
    let start: number | null = null;
    const step = (now: number) => {
      if (signal.aborted) return resolve();
      if (start === null) start = now;
      const t = durationMs <= 0 ? 1 : Math.min(1, (now - start) / durationMs);
      onValue(t >= 1 ? to : from + (to - from) * easeInOut(t));
      if (t < 1) frame(step);
      else resolve();
    };
    frame(step);
  });
}

const nextFrame = (frame: Frame) => new Promise<void>((resolve) => frame(() => resolve()));

/** Play a beat's actions in order. Resolves when done or aborted. */
export async function runActions(actions: Action[], hooks: RunHooks): Promise<void> {
  const frame: Frame = hooks.frame ?? ((cb) => requestAnimationFrame(cb));
  // Never touch state synchronously: the first change lands on the next frame.
  await nextFrame(frame);
  for (const action of actions) {
    if (hooks.signal.aborted) return;
    if (action.kind === "highlight") {
      hooks.highlight(action.target);
      continue;
    }
    const from = hooks.getParams()[action.param];
    if (typeof action.to === "boolean" || typeof from !== "number" || hooks.reducedMotion) {
      hooks.setParam(action.param, action.to);
      continue;
    }
    await tween(
      from,
      action.to,
      action.durationMs ?? DEFAULT_TWEEN_MS,
      (v) => hooks.setParam(action.param, v),
      hooks.signal,
      frame,
    );
  }
}
