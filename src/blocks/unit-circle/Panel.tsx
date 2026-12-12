"use client";

import { emphasisOf } from "../shared/style";
import { textTone } from "@/config";
import type { BlockViewProps } from "../types";
import { fmt, formatRad, toRad } from "./circle";
import { CIRCLE_COLORS as C, currentAngle, type UnitCircleProps } from "./schema";

export function UnitCirclePanel({ props, params, highlighted }: BlockViewProps<UnitCircleProps>) {
  const { theta } = currentAngle(props, params);
  const d = Math.round(theta);
  const dim = (id: string) => (emphasisOf(id, highlighted) === "dim" ? "opacity-45" : "");
  const rows = [
    { id: "angle", label: "θ in degrees", value: `${d}°`, color: C.angle },
    { id: "angle", label: "θ in radians", value: formatRad(d), color: C.angle },
    { id: "cos", label: "cos θ (across)", value: fmt(Math.cos(toRad(d)), 3), color: C.cos },
    { id: "sin", label: "sin θ (up)", value: fmt(Math.sin(toRad(d)), 3), color: C.sin },
  ];
  return (
    <div className="flex flex-col gap-2">
      <h2 className="font-display text-2xl">Around the circle</h2>
      <p className="font-display text-base text-muted">
        point = (cos θ, sin θ) = ({fmt(Math.cos(toRad(d)), 2)}, {fmt(Math.sin(toRad(d)), 2)})
      </p>
      <dl className="flex flex-col divide-y divide-line">
        {rows.map((r) => (
          <div key={r.label} className={`flex items-baseline justify-between gap-3 py-2 transition-opacity ${dim(r.id)}`}>
            <dt className="text-sm text-muted">{r.label}</dt>
            <dd className="font-display text-lg" style={{ color: textTone(r.color) }}>
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
