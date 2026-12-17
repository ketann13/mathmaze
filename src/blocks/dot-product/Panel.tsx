"use client";

import { PanelRows } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { DOT_COLORS as C, dotReadouts, type DotProps } from "./schema";

const wrap = (v: string) => (v.startsWith("−") ? `(${v})` : v);

export function DotProductPanel({ props, params, highlighted }: BlockViewProps<DotProps>) {
  const r = dotReadouts(props, params);
  return (
    <PanelRows
      title={`a · b = ${r.dot}`}
      sub={`${r["a.x"]} × ${wrap(r["b.x"])} + ${wrap(r["a.y"])} × ${wrap(r["b.y"])} = ${r["x.part"]} + ${wrap(r["y.part"])}`}
      rows={[
        { label: "Length of a", value: r["a.length"], color: C.a, target: "a" },
        { label: "b's shadow on a", value: r.shadow, color: r.shadow.startsWith("−") ? C.against : C.shadow, target: "shadow" },
        { label: "Angle between them", value: r.angle, target: "angle" },
      ]}
      highlighted={highlighted}
    />
  );
}
