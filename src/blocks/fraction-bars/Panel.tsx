"use client";

import { PanelRows, type PanelRow } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { fractionReadouts, FRACTION_COLORS as C, type FractionProps } from "./schema";

export function FractionBarsPanel({ props, params, highlighted }: BlockViewProps<FractionProps>) {
  const r = fractionReadouts(props, params);
  const equals = (x: string, y: string) => (x === y ? x : `${x} = ${y}`);
  const rows: PanelRow[] = props.b
    ? [
        { label: "Common denominator", value: r.lcd },
        { label: "a", value: equals(r.a, r["a.common"]), color: C.a, target: "a" },
        { label: "b", value: equals(r.b, r["b.common"]), color: C.b, target: "b" },
        { label: "a + b", value: equals(r.sum, r["sum.simple"]), color: C.sum, target: "sum" },
      ]
    : [
        { label: "Pieces taken (top)", value: r["a.num"], color: C.a, target: "a" },
        { label: "Pieces in a whole (bottom)", value: r["a.den"] },
        { label: "As a decimal", value: r["a.decimal"] },
        { label: "As a percentage", value: r["a.percent"] },
      ];
  return <PanelRows title={props.b ? "Same-size pieces" : r.a} rows={rows} highlighted={highlighted} />;
}
