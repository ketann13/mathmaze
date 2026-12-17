import type { BlockDefinition } from "../types";
import { UnitCircleBoard } from "./Block";
import { UnitCirclePanel } from "./Panel";
import {
  CIRCLE_READOUT_INFO,
  unitCircleParams,
  unitCircleProps,
  unitCircleReadouts,
  unitCircleTargets,
  type UnitCircleProps,
} from "./schema";

export const unitCircle: BlockDefinition<UnitCircleProps> = {
  name: "unit-circle",
  purpose:
    "A point going round a circle of radius 1 at angle θ (0° to 720°), showing cos θ (across) and sin θ (up), with an optional sine wave traced beside it.",
  goodFor:
    "Good for: what sin and cos are, sin/cos of an angle, why sine repeats every 360°, where the sine wave comes from, radians vs degrees, tan as sin ÷ cos.",
  notFor:
    "Not for: triangles with sides other than 1, the Pythagorean theorem in general, areas, graphs of other functions, inverse trig, anything past two full turns.",
  given: [1],
  propsSchema: unitCircleProps,
  params: unitCircleParams,
  targets: unitCircleTargets,
  readouts: unitCircleReadouts,
  readoutInfo: CIRCLE_READOUT_INFO,
  Component: UnitCircleBoard,
  Panel: UnitCirclePanel,
};
