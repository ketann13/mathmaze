import type { BlockDefinition } from "../types";
import { RiemannAreaBoard } from "./Block";
import { RiemannAreaPanel } from "./Panel";
import { AREA_READOUT_INFO, areaParams, areaProps, areaReadouts, areaTargets, type AreaProps } from "./schema";

export const riemannArea: BlockDefinition<AreaProps> = {
  name: "riemann-area",
  purpose: "The area under y = f(x) between a and b, filled with n strips (1 to 100) that can be compared with the exact area.",
  goodFor:
    "Good for: what an integral is, area under a curve, Riemann sums, why more strips get closer, the definite integral of a given function, area below the axis counting as negative.",
  notFor: "Not for: finding antiderivatives by algebra, area between two curves, volumes, improper integrals, derivatives.",
  propsSchema: areaProps,
  params: areaParams,
  targets: areaTargets,
  readouts: areaReadouts,
  readoutInfo: AREA_READOUT_INFO,
  Component: RiemannAreaBoard,
  Panel: RiemannAreaPanel,
};
