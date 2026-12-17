"use client";

import { PanelRows } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { LONG_RUN_COLORS as C, longRunReadouts, type LongRunProps } from "./schema";

export function LongRunPanel({ props, params, highlighted }: BlockViewProps<LongRunProps>) {
  const r = longRunReadouts(props, params);
  return (
    <PanelRows
      title="Share so far"
      sub={`${r.count} ${props.event} in ${r.n} ${r.n === "1" ? "try" : "tries"}`}
      rows={[
        { label: "Share so far", value: r.share, color: C.share, target: "share" },
        { label: "True chance", value: r.chance, color: C.expected, target: "expected" },
        { label: `Expected ${props.event}`, value: r.expected },
        { label: "Off by", value: `${r["off.by"]} ${props.event}` },
      ]}
      highlighted={highlighted}
    />
  );
}
