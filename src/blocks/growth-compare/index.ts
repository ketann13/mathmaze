import type { BlockDefinition } from "../types";
import { GrowthCompareBoard } from "./Block";
import { GrowthComparePanel } from "./Panel";
import { growthCompareProps, growthParams, growthTargets, type GrowthCompareProps } from "./schema";

export const growthCompare: BlockDefinition<GrowthCompareProps> = {
  name: "growth-compare",
  propsSchema: growthCompareProps,
  params: growthParams,
  targets: growthTargets,
  Component: GrowthCompareBoard,
  Panel: GrowthComparePanel,
};
