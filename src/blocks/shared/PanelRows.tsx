"use client";

import type { ReactNode } from "react";
import { textTone } from "@/config";
import { emphasisOf } from "./style";

export type PanelRow = { label: string; value: string; color?: string; target?: string };

/** The side panel most blocks need: a title, an optional line of working, and number rows. */
export function PanelRows({
  title,
  sub,
  figure,
  rows,
  highlighted,
}: {
  title: ReactNode;
  sub?: ReactNode;
  /** Something to look at between the title and the rows (the matrix itself). */
  figure?: ReactNode;
  rows: PanelRow[];
  highlighted: string[];
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-display text-2xl">{title}</h2>
      {sub && <p className="font-display text-base text-muted">{sub}</p>}
      {figure}
      <dl className="flex flex-col divide-y divide-line">
        {rows.map((r) => (
          <div
            key={r.label}
            className={`flex items-baseline justify-between gap-3 py-2 transition-opacity ${
              r.target && emphasisOf(r.target, highlighted) === "dim" ? "opacity-45" : ""
            }`}
          >
            <dt className="text-sm text-muted">{r.label}</dt>
            <dd className="font-display text-lg" style={r.color ? { color: textTone(r.color) } : undefined}>
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
