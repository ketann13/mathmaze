import type { BlockDefinition } from "../types";
import { UnitCircleBoard } from "./Block";
import { UnitCirclePanel } from "./Panel";
import { unitCircleParams, unitCircleProps, unitCircleTargets, type UnitCircleProps } from "./schema";

export const unitCircle: BlockDefinition<UnitCircleProps> = {
  name: "unit-circle",
  propsSchema: unitCircleProps,
  params: unitCircleParams,
  targets: unitCircleTargets,
  Component: UnitCircleBoard,
  Panel: UnitCirclePanel,
};
