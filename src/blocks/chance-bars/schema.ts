import { z } from "zod";
import { colors } from "@/config";
import { boolParam, numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { atLeast, choose, exactly, percent } from "./chance";

const N_MAX = 20;
export const eventName = z.string().trim().min(1).max(16).describe("what counts as a success, lower-case plural: heads, sixes, wins");
export const oddsSpec = z
  .object({ num: z.number().int().min(0).max(100), den: z.number().int().min(1).max(100) })
  .refine((o) => o.num <= o.den, { message: "num must be at most den", path: ["num"] });

export const chanceProps = z
  .object({
    event: eventName,
    odds: oddsSpec.describe("chance of one success as a fraction: a fair coin is 1/2, a six on a die 1/6"),
    n: z.number().int().min(1).max(N_MAX).describe("number of tries at the start"),
    k: z.number().int().min(0).max(N_MAX).describe("the number of successes asked about, at most n"),
  })
  .refine((p) => p.k <= p.n, { message: "k must be at most n", path: ["k"] });
export type ChanceProps = z.infer<typeof chanceProps>;

export function chanceParams(p: ChanceProps): ParamMeta[] {
  return [
    { id: "n", label: "Number of tries", kind: "number", min: 1, max: N_MAX, step: 1, default: p.n },
    { id: "k", label: `Number of ${p.event}`, kind: "number", min: 0, max: N_MAX, step: 1, default: p.k },
    { id: "odds", label: `Chance each time (out of ${p.odds.den})`, kind: "number", min: 0, max: p.odds.den, step: 1, default: p.odds.num },
    { id: "atLeast", label: "Count this many or more", kind: "boolean", default: false },
  ];
}

export function chanceTargets(): TargetMeta[] {
  return [
    { id: "picked", label: "the bar (or bars) asked about" },
    { id: "others", label: "all the other bars" },
  ];
}

export function currentChance(p: ChanceProps, params: ParamValues) {
  const n = Math.min(Math.max(Math.round(numParam(params, "n", p.n)), 1), N_MAX);
  const k = Math.max(0, Math.round(numParam(params, "k", p.k)));
  const chance = Math.min(Math.max(numParam(params, "odds", p.odds.num) / p.odds.den, 0), 1);
  const orMore = boolParam(params, "atLeast");
  return { n, k, p: chance, orMore, picked: orMore ? atLeast(n, k, chance) : exactly(n, k, chance) };
}

export function chanceReadouts(props: ChanceProps, params: ParamValues): Readouts {
  const { n, k, p } = currentChance(props, params);
  return {
    n: String(n),
    k: String(k),
    each: percent(p),
    exactly: percent(exactly(n, k, p)),
    "at.least": percent(atLeast(n, k, p)),
    ways: choose(n, k).toLocaleString("en-US"),
    outcomes: (2 ** n).toLocaleString("en-US"),
    average: String(Number((n * p).toFixed(2))),
  };
}

export const CHANCE_READOUT_INFO: Record<string, string> = {
  n: "number of tries",
  k: "the number of successes asked about",
  each: "chance of success on one try (50%)",
  exactly: "chance of exactly k successes (two heads in two flips → 25%)",
  "at.least": "chance of k or more successes",
  ways: "how many orders give exactly k successes (n choose k)",
  outcomes: "how many different orders there are in total, 2ⁿ (equally likely ONLY when each try is 1/2)",
  average: "the average number of successes, n × chance",
};

export const CHANCE_COLORS = { picked: colors.yellow, others: colors.blue } as const;
