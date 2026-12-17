"use client";

import { ExpressionTex } from "@/components/Tex";
import { PanelRows } from "../shared/PanelRows";
import type { BlockViewProps } from "../types";
import { AREA_COLORS as C, areaReadouts, currentArea, type AreaProps } from "./schema";

export function RiemannAreaPanel({ props, params, highlighted }: BlockViewProps<AreaProps>) {
  const { fn, showExact } = currentArea(props, params);
  const r = areaReadouts(props, params);
  return (
    <PanelRows
      title={
        <span className="flex flex-wrap items-baseline gap-x-2">
          Area under <ExpressionTex expression={fn} className="text-base text-ink" />
        </span>
      }
      sub={`From x = ${r.a} to x = ${r.b}`}
      rows={[
        { label: "Strips", value: r.n, target: "strips" },
        { label: "Width of one strip", value: r.width, target: "strips" },
        { label: "Strips added up", value: r.sum, color: C.from, target: "strips" },
        ...(showExact
          ? [
              { label: "Exact area (the integral)", value: r.exact, color: C.exact, target: "exact" },
              { label: "Still off by", value: r.error },
            ]
          : []),
      ]}
      highlighted={highlighted}
    />
  );
}
