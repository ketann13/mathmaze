import type { BlockDefinition } from "../types";
import { FractionBarsBoard } from "./Block";
import { FractionBarsPanel } from "./Panel";
import { fractionParams, fractionProps, FRACTION_READOUT_INFO, fractionReadouts, fractionTargets, type FractionProps } from "./schema";

export const fractionBars: BlockDefinition<FractionProps> = {
  name: "fraction-bars",
  purpose:
    "One or two fractions as shaded bars. With two, both can be cut into same-size pieces (common) and slid together into an a + b bar (join).",
  goodFor:
    "Good for: what a fraction is, numerator and denominator, improper fractions, equivalent fractions, comparing two fractions, adding fractions, common denominators, a fraction as a decimal or percentage.",
  notFor: "Not for: multiplying or dividing fractions, subtracting, negative fractions, ratios of more than two things, algebraic fractions.",
  propsSchema: fractionProps,
  params: fractionParams,
  targets: fractionTargets,
  readouts: fractionReadouts,
  readoutInfo: FRACTION_READOUT_INFO,
  Component: FractionBarsBoard,
  Panel: FractionBarsPanel,
};
