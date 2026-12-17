import type { BlockDefinition } from "../types";
import { FunctionPlotterBoard } from "./Block";
import { FunctionPlotterPanel } from "./Panel";
import {
  functionPlotterProps,
  PLOTTER_READOUT_INFO,
  plotterParams,
  plotterReadouts,
  plotterTargets,
  type FunctionPlotterProps,
} from "./schema";

export const functionPlotter: BlockDefinition<FunctionPlotterProps> = {
  name: "function-plotter",
  purpose:
    "Plot y = f(x), with one number in the formula on a slider if wanted (a in a*x^2), a movable point at x₀, an optional secant line to x₀ + h and an optional tangent line.",
  goodFor:
    "Good for: derivatives as a limit of secant slopes, slope at a point, what a function's graph looks like (x², x³, sin x, 1/x, eˣ), where a function is undefined, what changing a number in a formula does (parabolas a·x², lines m·x + 1, waves sin(k·x), growth 100·(1 + r)^x like compound interest).",
  notFor:
    "Not for: areas or integrals (use riemann-area), more than one changing number, equations to solve, more than one curve, anything not a function of x.",
  propsSchema: functionPlotterProps,
  params: plotterParams,
  targets: plotterTargets,
  readouts: plotterReadouts,
  readoutInfo: PLOTTER_READOUT_INFO,
  Component: FunctionPlotterBoard,
  Panel: FunctionPlotterPanel,
};
