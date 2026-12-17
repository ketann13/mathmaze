import type { BlockDefinition } from "../types";
import { DotProductBoard } from "./Block";
import { DotProductPanel } from "./Panel";
import { DOT_READOUT_INFO, dotParams, dotProps, dotReadouts, dotTargets, type DotProps } from "./schema";

export const dotProduct: BlockDefinition<DotProps> = {
  name: "dot-product",
  purpose:
    "Two arrows a and b from the origin, the angle between them, and b's shadow (projection) on the line through a. The dot product is length of a × shadow.",
  goodFor:
    "Good for: the dot product, why it is positive, zero or negative, perpendicular vectors, projection of one vector onto another, the angle between two vectors, work as force along a direction.",
  notFor: "Not for: cross products, 3D vectors, adding vectors (use vectors-2d), matrices.",
  propsSchema: dotProps,
  params: dotParams,
  targets: dotTargets,
  readouts: dotReadouts,
  readoutInfo: DOT_READOUT_INFO,
  Component: DotProductBoard,
  Panel: DotProductPanel,
};
