import type { BlockDefinition } from "../types";
import { PythagorasBoard } from "./Block";
import { PythagorasPanel } from "./Panel";
import {
  PYTHAGORAS_READOUT_INFO,
  pythagorasParams,
  pythagorasProps,
  pythagorasReadouts,
  pythagorasTargets,
  type PythagorasProps,
} from "./schema";

export const pythagoras: BlockDefinition<PythagorasProps> = {
  name: "pythagoras",
  purpose:
    "The sliding-triangles proof: four equal right triangles in a big square leave a c × c hole (slide = 0); slide them and the same empty space becomes an a × a and a b × b square (slide = 1).",
  goodFor:
    "Good for: the Pythagorean theorem, why a² + b² = c², the long side (hypotenuse) of a right triangle, whole-number triangles like 3-4-5, the diagonal of a rectangle.",
  notFor: "Not for: triangles without a right angle, sine and cosine, the area of one triangle, other geometry theorems, finding a short side from c.",
  propsSchema: pythagorasProps,
  params: pythagorasParams,
  targets: pythagorasTargets,
  readouts: pythagorasReadouts,
  readoutInfo: PYTHAGORAS_READOUT_INFO,
  Component: PythagorasBoard,
  Panel: PythagorasPanel,
};
