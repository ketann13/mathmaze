import type { BlockDefinition } from "../types";
import { MatrixTransformBoard } from "./Block";
import { MatrixTransformPanel } from "./Panel";
import { MATRIX_READOUT_INFO, matrixParams, matrixProps, matrixReadouts, matrixTargets, type MatrixProps } from "./schema";

export const matrixTransform: BlockDefinition<MatrixProps> = {
  name: "matrix-transform",
  purpose:
    "A 2×2 matrix moving the whole plane: param t slides the grid, the arrows î and ĵ (and an optional vector v) from where they start (t = 0) to where the matrix sends them (t = 1).",
  goodFor:
    "Good for: what a matrix is, matrix as a transformation, matrix times a vector, quarter-turn/shear/reflection/stretch matrices, the identity matrix, the determinant as area, singular matrices squashing the plane flat, eigenvectors (a v that stays on its line), multiplying a vector by a number (that number twice on the diagonal, and a v).",
  notFor:
    "Not for: multiplying two matrices, matrices bigger than 2×2, computing inverses, solving systems of equations, rotations by angles other than 90° and 180° (entries move in steps of 0.5).",
  propsSchema: matrixProps,
  params: matrixParams,
  targets: matrixTargets,
  readouts: matrixReadouts,
  readoutInfo: MATRIX_READOUT_INFO,
  Component: MatrixTransformBoard,
  Panel: MatrixTransformPanel,
};
