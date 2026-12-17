import type { BlockDefinition } from "../types";
import { ChanceBarsBoard } from "./Block";
import { ChanceBarsPanel } from "./Panel";
import { CHANCE_READOUT_INFO, chanceParams, chanceProps, chanceReadouts, chanceTargets, type ChanceProps } from "./schema";

export const chanceBars: BlockDefinition<ChanceProps> = {
  name: "chance-bars",
  purpose:
    "Repeat the same yes/no try n times (coin flips, dice, shots): one bar per possible number of successes, as tall as its exact chance. With 5 tries or fewer the bars are built from the actual orders (●○, ○●).",
  goodFor:
    "Good for: probability of two heads, at least one six, coin flips, independent events, why middle results are likelier, the binomial distribution, Pascal's triangle counts, combinations (how many orders give k).",
  notFor:
    "Not for: what happens over hundreds of tries (use long-run), sums of two dice, drawing without replacement (cards), conditional probability, Bayes, the normal curve.",
  propsSchema: chanceProps,
  params: chanceParams,
  targets: chanceTargets,
  readouts: chanceReadouts,
  readoutInfo: CHANCE_READOUT_INFO,
  Component: ChanceBarsBoard,
  Panel: ChanceBarsPanel,
};
