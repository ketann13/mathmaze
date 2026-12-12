import type { BlockDefinition } from "../types";
import { GrowthCompareBoard } from "./Block";
import { GrowthComparePanel } from "./Panel";
import {
  GROWTH_READOUT_INFO,
  growthCompareProps,
  growthParams,
  growthReadouts,
  growthTargets,
  type GrowthCompareProps,
} from "./schema";

export const growthCompare: BlockDefinition<GrowthCompareProps> = {
  name: "growth-compare",
  purpose:
    "Race step-count curves (1, log n, n, n log n, n², n³, 2ⁿ, n!) as the input size n grows from 1 to nMax (max 60).",
  goodFor:
    "Good for: big O, time complexity, why one algorithm beats another (binary vs linear search, merge vs bubble sort), how fast 2ⁿ or n! blow up.",
  notFor:
    "Not for: money, populations or any real-world quantity (it counts algorithm steps), plotting a formula, anything that is not one of these eight curves.",
  propsSchema: growthCompareProps,
  params: growthParams,
  targets: growthTargets,
  readouts: growthReadouts,
  readoutInfo: GROWTH_READOUT_INFO,
  Component: GrowthCompareBoard,
  Panel: GrowthComparePanel,
};
