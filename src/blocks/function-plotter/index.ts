import type { BlockDefinition } from "../types";
import { FunctionPlotterBoard } from "./Block";
import { FunctionPlotterPanel } from "./Panel";
import { functionPlotterProps, plotterParams, plotterTargets, type FunctionPlotterProps } from "./schema";

export const functionPlotter: BlockDefinition<FunctionPlotterProps> = {
  name: "function-plotter",
  propsSchema: functionPlotterProps,
  params: plotterParams,
  targets: plotterTargets,
  Component: FunctionPlotterBoard,
  Panel: FunctionPlotterPanel,
};
