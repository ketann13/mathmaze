import type { BlockDefinition } from "../types";
import { LongRunBoard } from "./Block";
import { LongRunPanel } from "./Panel";
import { LONG_RUN_READOUT_INFO, longRunParams, longRunProps, longRunReadouts, longRunTargets, type LongRunProps } from "./schema";

export const longRun: BlockDefinition<LongRunProps> = {
  name: "long-run",
  purpose:
    "Simulate the same yes/no try up to 1000 times (coin flips, dice) and plot the share of successes so far against the true chance. 50 different random runs.",
  goodFor:
    "Good for: the law of large numbers, why coin flips even out, why small samples jump around, the gambler's fallacy, experimental vs theoretical probability.",
  notFor: "Not for: the exact chance of a certain number of successes in a few tries (use chance-bars), averages of measurements, the normal curve.",
  propsSchema: longRunProps,
  params: longRunParams,
  targets: longRunTargets,
  readouts: longRunReadouts,
  readoutInfo: LONG_RUN_READOUT_INFO,
  Component: LongRunBoard,
  Panel: LongRunPanel,
};
