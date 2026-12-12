"use client";

import { useId } from "react";
import { colors } from "@/config";
import { useElementSize } from "@/lib/hooks/useElementSize";
import type { BlockViewProps } from "../types";
import { CURVE_INFO, formatCompact, niceStep, steps, type CurveId } from "./growth";
import { CURVE_COLORS, currentN, orderedCurves, type GrowthCompareProps } from "./schema";

const MARGIN = { top: 20, right: 76, bottom: 36, left: 52 };
const SAMPLES = 160;
const LABEL_GAP = 18;

/** Push label y positions apart so none are closer than LABEL_GAP, staying inside [top, bottom]. */
function spreadLabels(ys: number[], top: number, bottom: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const placed = order.map((o) => o.y);
  for (let k = 1; k < placed.length; k++) placed[k] = Math.max(placed[k], placed[k - 1] + LABEL_GAP);
  if (placed.length) placed[placed.length - 1] = Math.min(placed[placed.length - 1], bottom);
  for (let k = placed.length - 2; k >= 0; k--) placed[k] = Math.min(placed[k], placed[k + 1] - LABEL_GAP);
  if (placed.length && placed[0] < top) {
    placed[0] = top;
    for (let k = 1; k < placed.length; k++) placed[k] = Math.max(placed[k], placed[k - 1] + LABEL_GAP);
  }
  const out = new Array<number>(ys.length);
  order.forEach((o, k) => (out[o.i] = placed[k]));
  return out;
}

function xTicks(xMax: number): number[] {
  let step = niceStep(xMax - 1, 5);
  step = Math.max(1, Math.round(step));
  const ticks = [1];
  for (let v = step; v <= xMax + 1e-9; v += step) if (v > 1) ticks.push(v);
  return ticks;
}

export function GrowthCompareBoard({ props, params, highlighted }: BlockViewProps<GrowthCompareProps>) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const glowId = `glow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const n = currentN(props, params);
  const logScale = params.logScale === true;
  const curves = orderedCurves(props.curves);

  const plotW = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotH = Math.max(0, height - MARGIN.top - MARGIN.bottom);
  const left = MARGIN.left;
  const right = MARGIN.left + plotW;
  const bottom = MARGIN.top + plotH;

  const xMax = Math.max(n, 2);
  const px = (x: number) => left + ((x - 1) / (xMax - 1)) * plotW;
  const t = (v: number) => (logScale ? Math.log10(Math.max(v, 1)) : v);
  const peak = Math.max(...curves.map((c) => t(steps(c, n))));
  const yTop = (logScale ? Math.max(peak, 1) : Math.max(peak, 2)) * 1.08;
  const py = (v: number) => bottom - (t(v) / yTop) * plotH;

  // Y gridlines: 4–5 lines, nice values.
  const yTicks: number[] = [];
  if (logScale) {
    const eStep = Math.max(1, Math.ceil(yTop / 4.5));
    for (let e = eStep; e <= yTop; e += eStep) yTicks.push(10 ** e);
  } else {
    const step = niceStep(yTop);
    for (let v = step; v <= yTop + 1e-9; v += step) yTicks.push(v);
  }

  const anyHighlighted = highlighted.length > 0;
  const isHi = (c: CurveId) => highlighted.includes(c);
  // Highlighted curves are drawn last so they sit on top.
  const drawOrder = [...curves].sort((a, b) => Number(isHi(a)) - Number(isHi(b)));

  const ends = curves.map((c) => py(steps(c, n)));
  const labelYs = spreadLabels(ends, MARGIN.top + 6, bottom);
  const endOf = (c: CurveId) => ends[curves.indexOf(c)];
  const labelOf = (c: CurveId) => labelYs[curves.indexOf(c)];

  function path(c: CurveId) {
    if (n <= 1.0001) return "";
    let d = "";
    for (let i = 0; i <= SAMPLES; i++) {
      const x = 1 + ((n - 1) * i) / SAMPLES;
      d += `${i ? "L" : "M"}${px(x).toFixed(1)},${py(steps(c, x)).toFixed(1)}`;
    }
    return d;
  }

  const shownN = Math.round(n);
  const ariaLabel = `Growth of ${curves.map((c) => CURVE_INFO[c].label).join(", ")} from n = 1 to n = ${shownN}${logScale ? ", log scale" : ""}`;

  return (
    <div ref={ref} className="absolute inset-0">
      {width > 0 && height > 0 && (
        <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block">
          <defs>
            <filter id={glowId} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>

          {/* Grid + y labels */}
          {yTicks.map((v) => (
            <g key={`y${v}`}>
              <line x1={left} x2={right} y1={py(v)} y2={py(v)} stroke={colors.line} strokeWidth={1} />
              <text
                x={left - 8}
                y={py(v)}
                textAnchor="end"
                dominantBaseline="middle"
                className="font-mono"
                fontSize={11}
                fill={colors.muted}
              >
                {formatCompact(v)}
              </text>
            </g>
          ))}
          <text
            x={left - 8}
            y={bottom}
            textAnchor="end"
            dominantBaseline="middle"
            className="font-mono"
            fontSize={11}
            fill={colors.muted}
          >
            {logScale ? "1" : "0"}
          </text>

          {/* Axes */}
          <line x1={left} x2={right} y1={bottom} y2={bottom} stroke={colors.muted} strokeOpacity={0.5} />
          <line x1={left} x2={left} y1={MARGIN.top} y2={bottom} stroke={colors.muted} strokeOpacity={0.5} />

          {/* X labels */}
          {xTicks(xMax).map((v) => (
            <text
              key={`x${v}`}
              x={px(v)}
              y={bottom + 18}
              textAnchor="middle"
              className="font-mono"
              fontSize={11}
              fill={colors.muted}
            >
              {v}
            </text>
          ))}
          <text x={right + 12} y={bottom + 18} className="font-mono" fontSize={12} fill={colors.muted}>
            n →
          </text>

          {/* Curves */}
          {drawOrder.map((c) => {
            const hi = isHi(c);
            const color = CURVE_COLORS[c];
            const d = path(c);
            return (
              <g
                key={c}
                style={{ opacity: anyHighlighted && !hi ? 0.3 : 1, transition: "opacity 300ms ease" }}
              >
                {hi && d && (
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={10}
                    strokeOpacity={0.45}
                    filter={`url(#${glowId})`}
                  />
                )}
                {d && (
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={hi ? 4 : 3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                <circle cx={px(n)} cy={endOf(c)} r={hi ? 5.5 : 4} fill={color} />
                {Math.abs(labelOf(c) - endOf(c)) > 3 && (
                  <line
                    x1={px(n) + 5}
                    y1={endOf(c)}
                    x2={right + 9}
                    y2={labelOf(c)}
                    stroke={color}
                    strokeOpacity={0.5}
                  />
                )}
                <text
                  x={right + 12}
                  y={labelOf(c)}
                  dominantBaseline="middle"
                  fontSize={14}
                  fontWeight={600}
                  fill={color}
                >
                  {CURVE_INFO[c].label}
                </text>
              </g>
            );
          })}

          {/* Readout */}
          <text x={left + 12} y={MARGIN.top + 16} className="font-mono" fontSize={15} fill={colors.ink}>
            n = {shownN}
          </text>
          {logScale && (
            <text x={left + 12} y={MARGIN.top + 36} className="font-mono" fontSize={11} fill={colors.muted}>
              log scale
            </text>
          )}
        </svg>
      )}
    </div>
  );
}
