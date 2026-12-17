"use client";

import { PanelRows } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { PYTHAGORAS_COLORS as C, pythagorasReadouts, type PythagorasProps } from "./schema";

export function PythagorasPanel({ props, params, highlighted }: BlockViewProps<PythagorasProps>) {
  const r = pythagorasReadouts(props, params);
  return (
    <PanelRows
      title="a² + b² = c²"
      sub={`${r.a2} + ${r.b2} = ${r.c2}`}
      rows={[
        { label: `a = ${r.a}, so a²`, value: r.a2, color: C.a, target: "a2" },
        { label: `b = ${r.b}, so b²`, value: r.b2, color: C.b, target: "b2" },
        { label: "c²", value: r.c2, color: C.c, target: "c2" },
        { label: "c (the long side)", value: r.c, color: C.c },
      ]}
      highlighted={highlighted}
    />
  );
}
