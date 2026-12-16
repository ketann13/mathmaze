import { z } from "zod";
import { colors } from "@/config";
import { boolParam, numParam, type ParamMeta, type ParamValues, type Readouts, type TargetMeta } from "../types";
import { apply, det, ENTRY_MAX, ENTRY_MIN, ENTRY_STEP, fmtEntry, fmtPoint, partWay, type M, type V } from "./matrix";

const entry = z.number().min(ENTRY_MIN).max(ENTRY_MAX).multipleOf(ENTRY_STEP);
const part = z.number().int().min(-3).max(3);

export const matrixProps = z.object({
  matrix: z
    .tuple([z.tuple([entry, entry]), z.tuple([entry, entry])])
    .describe("rows [[a, b], [c, d]], entries -3 to 3 in steps of 0.5; î lands on (a, c), ĵ on (b, d)"),
  vector: z.tuple([part, part]).optional().describe("optional vector v that gets transformed too (whole parts)"),
  showArea: z.boolean().default(false).describe("start with the unit square shaded, for determinants"),
});
export type MatrixProps = z.infer<typeof matrixProps>;

const ENTRIES = ["a", "b", "c", "d"] as const;

export function matrixParams(p: MatrixProps): ParamMeta[] {
  const [a, b, c, d] = p.matrix.flat();
  const entryMeta = (id: string, label: string, value: number): ParamMeta => ({
    id, label, kind: "number", min: ENTRY_MIN, max: ENTRY_MAX, step: ENTRY_STEP, default: value,
  });
  const metas: ParamMeta[] = [
    { id: "t", label: "Apply the matrix", kind: "number", min: 0, max: 1, step: 0.01, default: 0 },
    entryMeta("a", "a (î right/left)", a),
    entryMeta("b", "b (ĵ right/left)", b),
    entryMeta("c", "c (î up/down)", c),
    entryMeta("d", "d (ĵ up/down)", d),
    { id: "showArea", label: "Shade the unit square", kind: "boolean", default: p.showArea },
  ];
  if (p.vector) {
    metas.push(
      { id: "vx", label: "v: right/left", kind: "number", min: -3, max: 3, step: 1, default: p.vector[0] },
      { id: "vy", label: "v: up/down", kind: "number", min: -3, max: 3, step: 1, default: p.vector[1] },
    );
  }
  return metas;
}

export function matrixTargets(p: MatrixProps): TargetMeta[] {
  return [
    { id: "i", label: "î, the arrow that starts at (1, 0)" },
    { id: "j", label: "ĵ, the arrow that starts at (0, 1)" },
    { id: "grid", label: "the moving grid" },
    { id: "area", label: "the shaded unit square (needs showArea)" },
    ...(p.vector ? [{ id: "v", label: "the vector v" }] : []),
  ];
}

/** Everything on the board right now. */
export function currentMatrix(p: MatrixProps, params: ParamValues) {
  const [a, b, c, d] = p.matrix.flat().map((v, i) => numParam(params, ENTRIES[i], v));
  const full: M = [[a, b], [c, d]];
  const t = Math.min(Math.max(numParam(params, "t", 0), 0), 1);
  const now = partWay(full, t);
  const v: V | null = p.vector ? [numParam(params, "vx", p.vector[0]), numParam(params, "vy", p.vector[1])] : null;
  return {
    full, t, now,
    i: apply(now, [1, 0]),
    j: apply(now, [0, 1]),
    det: det(now),
    v,
    image: v ? apply(now, v) : null,
    showArea: boolParam(params, "showArea", p.showArea),
  };
}

export function matrixReadouts(p: MatrixProps, params: ParamValues): Readouts {
  const m = currentMatrix(p, params);
  const out: Readouts = {
    i: fmtPoint(m.i),
    j: fmtPoint(m.j),
    det: fmtEntry(m.det),
    area: fmtEntry(Math.abs(m.det)),
  };
  ENTRIES.forEach((id, k) => (out[id] = fmtEntry(m.full.flat()[k])));
  if (m.v && m.image) {
    out.v = fmtPoint(m.v);
    out["v.image"] = fmtPoint(m.image);
  }
  return out;
}

export const MATRIX_READOUT_INFO: Record<string, string> = {
  i: "where î is now: (1, 0) before the matrix (t = 0), its first column (a, c) after (t = 1)",
  j: "where ĵ is now: (0, 1) before, the second column (b, d) after",
  det: "determinant of the transformation as applied so far (1 at t = 0, ad − bc at t = 1), with sign",
  area: "area of the transformed unit square, |det|",
  "<entry>": "a, b, c or d of the full matrix",
  v: "the original vector v (only with props.vector)",
  "v.image": "where v is now (only with props.vector)",
};

export const MATRIX_COLORS = {
  i: colors.green, j: colors.red, grid: colors.brandDark, area: colors.yellow, v: colors.pink,
} as const;
