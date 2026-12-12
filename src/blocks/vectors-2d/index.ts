import type { BlockDefinition } from "../types";
import { Vectors2dBoard } from "./Block";
import { Vectors2dPanel } from "./Panel";
import { vectorParams, vectors2dProps, vectorTargets, type Vectors2dProps } from "./schema";

export const vectors2d: BlockDefinition<Vectors2dProps> = {
  name: "vectors-2d",
  propsSchema: vectors2dProps,
  params: vectorParams,
  targets: vectorTargets,
  Component: Vectors2dBoard,
  Panel: Vectors2dPanel,
};
