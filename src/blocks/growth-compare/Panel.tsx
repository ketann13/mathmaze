"use client";

import { textTone } from "@/config";
import type { BlockViewProps } from "../types";
import { CURVE_INFO, exactSteps, formatSteps, formatTime, steps } from "./growth";
import { CURVE_COLORS, currentN, orderedCurves, type GrowthCompareProps } from "./schema";

export function GrowthComparePanel({ props, params, highlighted }: BlockViewProps<GrowthCompareProps>) {
  const n = Math.round(currentN(props, params));
  const curves = orderedCurves(props.curves);
  const anyHighlighted = highlighted.length > 0;

  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-display text-2xl">
        Steps at <span className="italic">n</span> = {n}
      </h2>
      <p className="text-xs text-muted">Time assumes a computer doing a billion steps a second.</p>
      <ul className="flex flex-col divide-y divide-line">
        {curves.map((c) => (
          <li
            key={c}
            className={`py-2.5 transition-opacity ${anyHighlighted && !highlighted.includes(c) ? "opacity-45" : ""}`}
          >
            <div className="flex items-center gap-2">
              <span
                aria-hidden
                className="inline-block size-2.5 shrink-0 rounded-full"
                style={{ background: CURVE_COLORS[c] }}
              />
              <span className="font-display text-xl" style={{ color: textTone(CURVE_COLORS[c]) }}>
                {CURVE_INFO[c].label}
              </span>
              <span className="text-xs text-muted">{CURVE_INFO[c].name}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-3 font-display text-base">
              <span className="min-w-0 break-all">{formatSteps(exactSteps(c, n))} steps</span>
              <span className="shrink-0 text-muted">{formatTime(steps(c, n))}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
