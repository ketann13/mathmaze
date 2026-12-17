"use client";

import { colors, textTone } from "@/config";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { niceStep } from "../growth-compare/growth";
import { Emphasis } from "../shared/Emphasis";
import { Pill } from "../shared/Pill";
import { emphasisOf } from "../shared/style";
import { numParam, type BlockViewProps } from "../types";
import { currentRun, LONG_RUN_COLORS as C, longRunReadouts, type LongRunProps } from "./schema";

const MARGIN = { top: 44, right: 20, bottom: 42, left: 50 };

export function LongRunBoard({ props, params, highlighted }: BlockViewProps<LongRunProps>) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const { n, chance, counts, share } = currentRun(props, params);
  const r = longRunReadouts(props, params);

  const plotW = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotH = Math.max(0, height - MARGIN.top - MARGIN.bottom);
  const bottom = MARGIN.top + plotH;
  // The axis grows with n (fractional mid-tween, so it glides).
  const xMax = Math.max(numParam(params, "n", 1), 10);
  const px = (i: number) => MARGIN.left + ((i - 1) / (xMax - 1)) * plotW;
  const py = (v: number) => bottom - v * plotH;

  let d = "";
  for (let i = 1; i <= n; i++) d += `${i > 1 ? "L" : "M"}${px(i).toFixed(1)},${py(counts[i] / i).toFixed(1)}`;

  const step = Math.max(1, niceStep(xMax, 5));
  const ticks = Array.from({ length: Math.floor(xMax / step + 1e-9) }, (_, i) => (i + 1) * step);

  // The latest tries as dots, so it's clear the line comes from real flips.
  const fits = Math.max(0, Math.min(24, Math.floor((plotW - 90) / 17)));
  const first = Math.max(1, n - fits + 1);
  const recent = Array.from({ length: n - first + 1 }, (_, k) => counts[first + k] > counts[first + k - 1]);

  // The label goes on the side of the line away from the dashed one, unless that's off the board.
  const above = share > chance ? share < 0.88 : share < 0.12;

  return (
    <div ref={ref} className="absolute inset-0">
      {width > 0 && height > 0 && (
        <svg width={width} height={height} role="img" aria-label={`Share of ${props.event} after ${n} tries: ${r.share}. True chance: ${r.chance}`} className="block">
          {recent.map((hit, k) => (
            <circle key={first + k} cx={MARGIN.left + 8 + k * 17} cy={20} r={6} fill={hit ? C.share : "none"} stroke={hit ? C.share : colors.muted} strokeWidth={1.6} />
          ))}
          <text x={MARGIN.left + plotW} y={21} textAnchor="end" dominantBaseline="middle" fontSize={16} className="font-display" fill={colors.ink}>
            {r.n} {n === 1 ? "try" : "tries"}
          </text>

          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v}>
              {v > 0 && <line x1={MARGIN.left} x2={MARGIN.left + plotW} y1={py(v)} y2={py(v)} stroke={colors.grid} />}
              <text x={MARGIN.left - 8} y={py(v)} textAnchor="end" dominantBaseline="middle" fontSize={11} className="font-display" fill={colors.muted}>
                {100 * v}%
              </text>
            </g>
          ))}
          <line x1={MARGIN.left} x2={MARGIN.left + plotW} y1={bottom} y2={bottom} stroke={colors.muted} strokeOpacity={0.5} />
          {ticks.map((v) => (
            <text key={v} x={px(v)} y={bottom + 18} textAnchor="middle" fontSize={11} className="font-display" fill={colors.muted}>
              {v}
            </text>
          ))}
          <text x={MARGIN.left + plotW / 2} y={bottom + 35} textAnchor="middle" fontSize={13} className="font-display" fill={colors.muted}>
            number of tries
          </text>

          <Emphasis state={emphasisOf("share", highlighted)}>
            <path d={d} fill="none" stroke={C.share} strokeWidth={n > 300 ? 2.5 : 3.5} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={px(n)} cy={py(share)} r={5} fill={C.share} />
          </Emphasis>

          <Emphasis state={emphasisOf("expected", highlighted)}>
            <line x1={MARGIN.left} x2={MARGIN.left + plotW} y1={py(chance)} y2={py(chance)} stroke={C.expected} strokeWidth={2.5} strokeDasharray="7 6" />
            <text x={MARGIN.left + 8} y={bottom - 12} fontSize={14} className="font-display" fill={textTone(C.expected)}>
              - - true chance {r.chance}
            </text>
          </Emphasis>

          <Emphasis state={emphasisOf("share", highlighted)}>
            <Pill
              x={px(n)}
              y={py(share) + (above ? -26 : 26)}
              text={`${r.share} ${props.event}`}
              color={C.share}
              fontSize={20}
              bounds={{ left: MARGIN.left, right: width, top: MARGIN.top - 20, bottom }}
            />
          </Emphasis>
        </svg>
      )}
    </div>
  );
}
