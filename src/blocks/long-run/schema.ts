import { z } from "zod";
import { colors } from "@/config";
import { percent } from "../chance-bars/chance";
import { eventName, oddsSpec } from "../chance-bars/schema";
import { numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { runningCounts } from "./run";

const RUNS = 50;

export const longRunProps = z.object({
  event: eventName,
  odds: oddsSpec.describe("chance of one success as a fraction: a fair coin is 1/2, a six on a die 1/6"),
  nMax: z.number().int().min(50).max(1000).default(1000).describe("most tries the student can reach"),
  run: z.number().int().min(1).max(RUNS).default(1).describe("which random run; each is fixed, so it replays the same"),
});
export type LongRunProps = z.infer<typeof longRunProps>;

export function longRunParams(p: LongRunProps): ParamMeta[] {
  return [
    { id: "n", label: "Number of tries", kind: "number", min: 1, max: p.nMax, step: 1, default: 1 },
    { id: "run", label: "Try another run", kind: "number", min: 1, max: RUNS, step: 1, default: p.run },
  ];
}

export function longRunTargets(): TargetMeta[] {
  return [
    { id: "share", label: "the wiggly line: the share of successes so far" },
    { id: "expected", label: "the dashed line: the true chance" },
  ];
}

export function currentRun(p: LongRunProps, params: ParamValues) {
  const n = Math.min(Math.max(Math.round(numParam(params, "n", 1)), 1), p.nMax);
  const run = Math.round(numParam(params, "run", p.run));
  const chance = p.odds.num / p.odds.den;
  const counts = runningCounts(run, chance, p.nMax);
  return { n, run, chance, counts, count: counts[n], share: counts[n] / n };
}

export function longRunReadouts(p: LongRunProps, params: ParamValues): Readouts {
  const { n, chance, count, share } = currentRun(p, params);
  const one = (v: number) => String(Number(v.toFixed(1)));
  return {
    n: n.toLocaleString("en-US"),
    count: count.toLocaleString("en-US"),
    share: `${one(100 * share)}%`,
    chance: percent(chance),
    expected: one(n * chance),
    "off.by": one(Math.abs(count - n * chance)),
  };
}

export const LONG_RUN_READOUT_INFO: Record<string, string> = {
  n: "tries so far",
  count: "successes so far in this run (random: you can't know it, so never describe it as high or low)",
  share: "successes ÷ tries so far, as a percentage",
  chance: "the true chance (50%)",
  expected: "successes you'd expect on average after n tries",
  "off.by": "how many successes the run is away from the expected count",
};

export const LONG_RUN_COLORS = { share: colors.yellow, expected: colors.blue } as const;
