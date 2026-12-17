"use client";

import { PanelRows } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { CHANCE_COLORS as C, chanceReadouts, type ChanceProps } from "./schema";

export function ChanceBarsPanel({ props, params, highlighted }: BlockViewProps<ChanceProps>) {
  const r = chanceReadouts(props, params);
  return (
    <PanelRows
      title={`${r.n} ${r.n === "1" ? "try" : "tries"}`}
      sub={`${r.each} chance of ${props.event} each time`}
      rows={[
        { label: `Exactly ${r.k} ${props.event}`, value: r.exactly, color: C.picked, target: "picked" },
        { label: `${r.k} or more`, value: r["at.least"] },
        { label: `Orders that give ${r.k}`, value: `${r.ways} of ${r.outcomes}` },
        { label: "On average", value: `${r.average} ${props.event}` },
      ]}
      highlighted={highlighted}
    />
  );
}
