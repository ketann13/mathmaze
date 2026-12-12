import type { BlockDefinition } from "../types";
import { Vectors2dBoard } from "./Block";
import { Vectors2dPanel } from "./Panel";
import {
  VECTOR_READOUT_INFO,
  vectorParams,
  vectorReadouts,
  vectors2dProps,
  vectorTargets,
  type Vectors2dProps,
} from "./schema";

export const vectors2d: BlockDefinition<Vectors2dProps> = {
  name: "vectors-2d",
  purpose:
    "Two arrows a and b on a grid (whole-number parts, −5 to 5), b can slide tip-to-tail onto a, and a + b can be drawn.",
  goodFor:
    "Good for: adding vectors, tip-to-tail, the parts (components) of a vector, a vector's length (Pythagoras on its parts), subtracting by adding a b that points the other way.",
  notFor:
    "Not for: dot or cross products, angles between vectors, 3D, matrices, scaling one vector by a number (there is no scale control), fractional parts.",
  propsSchema: vectors2dProps,
  params: vectorParams,
  targets: vectorTargets,
  readouts: vectorReadouts,
  readoutInfo: VECTOR_READOUT_INFO,
  Component: Vectors2dBoard,
  Panel: Vectors2dPanel,
};
