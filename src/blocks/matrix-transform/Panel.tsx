"use client";

import { textTone } from "@/config";
import { PanelRows, type PanelRow } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { fmtEntry, fmtPoint, type M } from "./matrix";
import { currentMatrix, MATRIX_COLORS as C, type MatrixProps } from "./schema";

/** The matrix, each column in the colour of the arrow it belongs to. */
function MatrixView({ rows }: { rows: M }) {
  return (
    <span
      role="img"
      aria-label={`matrix ${rows.map((r) => r.map(fmtEntry).join(" ")).join(", ")}`}
      className="inline-flex items-stretch gap-2 self-start font-display text-2xl"
    >
      <span className="w-2 border-y-2 border-l-2 border-ink" />
      <span className="grid grid-cols-2 gap-x-5 gap-y-1 py-1 text-center">
        {rows.flat().map((v, i) => (
          <span key={i} style={{ color: textTone(i % 2 ? C.j : C.i) }}>
            {fmtEntry(v)}
          </span>
        ))}
      </span>
      <span className="w-2 border-y-2 border-r-2 border-ink" />
    </span>
  );
}

export function MatrixTransformPanel({ props, params, highlighted }: BlockViewProps<MatrixProps>) {
  const m = currentMatrix(props, params);
  const rows: PanelRow[] = [
    { label: "î is at", value: fmtPoint(m.i), color: C.i, target: "i" },
    { label: "ĵ is at", value: fmtPoint(m.j), color: C.j, target: "j" },
  ];
  if (m.v && m.image) rows.push({ label: "v is at", value: fmtPoint(m.image), color: C.v, target: "v" });
  rows.push({ label: "Determinant", value: fmtEntry(m.det), color: C.area, target: "area" });
  return (
    <PanelRows
      title="The matrix"
      sub="Each column says where one arrow lands."
      figure={<MatrixView rows={m.full} />}
      rows={rows}
      highlighted={highlighted}
    />
  );
}
