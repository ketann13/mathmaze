"use client";

import { colors, textTone } from "@/config";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { niceStep } from "../growth-compare/growth";
import { Emphasis } from "../shared/Emphasis";
import { Pill } from "../shared/Pill";
import { emphasisOf } from "../shared/style";
import type { BlockViewProps } from "../types";
import { exactly, orders, percent } from "./chance";
import { CHANCE_COLORS as C, currentChance, type ChanceProps } from "./schema";

const MARGIN = { top: 40, right: 18, bottom: 50, left: 48 };
/** Up to this many tries, bars are built from the actual orders. */
const SHOW_ORDERS = 5;

export function ChanceBarsBoard({ props, params, highlighted, mode, setParam }: BlockViewProps<ChanceProps>) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const { n, k, p, orMore, picked } = currentChance(props, params);

  const plotW = Math.max(0, width - MARGIN.left - MARGIN.right);
  const plotH = Math.max(0, height - MARGIN.top - MARGIN.bottom);
  const bottom = MARGIN.top + plotH;
  const bars = Array.from({ length: n + 1 }, (_, i) => ({ i, v: exactly(n, i, p) }));
  // Headroom above the tallest bar for its percentage.
  const top = Math.max(...bars.map((b) => b.v)) * 1.14;
  const slot = plotW / (n + 1);
  const barW = Math.min(slot * 0.82, 130);
  const cx = (i: number) => MARGIN.left + (i + 0.5) * slot;
  const barH = (v: number) => (v / top) * plotH;

  const step = niceStep(top);
  const ticks = Array.from({ length: Math.floor(top / step + 1e-9) }, (_, i) => (i + 1) * step).filter((v) => v <= 1 + 1e-9);

  const isPicked = (i: number) => (orMore ? i >= k : i === k);

  const bar = ({ v, i }: { v: number; i: number }) => {
    const hit = isPicked(i);
    const h = barH(v);
    const left = cx(i) - barW / 2;
    // One tile per order (●○ and ○●). Within a bar they're equally likely, so they're the same size.
    const list = n <= SHOW_ORDERS ? orders(n, i) : [];
    const tile = list.length ? h / list.length : 0;
    const r = Math.min(8, barW / (n * 2.9), tile / 3);
    return (
      <g key={i} onClick={mode === "free" ? () => setParam("k", i) : undefined} className={mode === "free" ? "cursor-pointer" : undefined}>
        <rect x={cx(i) - slot / 2} y={MARGIN.top} width={slot} height={plotH + 24} fill="transparent" />
        <rect x={left} y={bottom - h} width={barW} height={h} fill={hit ? C.picked : C.others} fillOpacity={hit ? 0.9 : 0.55} />
        {r >= 2.5 &&
          list.map((order, t) => (
            <g key={t} stroke={colors.board}>
              {t > 0 && <line x1={left} x2={left + barW} y1={bottom - h + t * tile} y2={bottom - h + t * tile} strokeWidth={2} />}
              {order.map((s, j) => (
                <circle key={j} cx={cx(i) + (j - (n - 1) / 2) * r * 2.6} cy={bottom - h + (t + 0.5) * tile} r={r} fill={s ? colors.board : "none"} strokeWidth={1.8} />
              ))}
            </g>
          ))}
        {slot >= 46 && (
          <text x={cx(i)} y={bottom - h - 8} textAnchor="middle" fontSize={15} className="font-display" fill={textTone(hit ? C.picked : colors.muted)}>
            {percent(v)}
          </text>
        )}
        {(slot >= 18 || i % 2 === 0) && (
          <text x={cx(i)} y={bottom + 19} textAnchor="middle" fontSize={15} className="font-display" fill={textTone(hit ? C.picked : colors.muted)}>
            {i}
          </text>
        )}
      </g>
    );
  };

  const asked = `${k}${orMore ? " or more" : ""} ${props.event}: ${percent(picked)}`;
  return (
    <div ref={ref} className="absolute inset-0">
      {width > 0 && height > 0 && (
        <svg width={width} height={height} role="img" aria-label={`Chance of each number of ${props.event} in ${n} tries. ${asked}`} className="block">
          {ticks.map((v) => (
            <g key={v}>
              <line x1={MARGIN.left} x2={MARGIN.left + plotW} y1={bottom - barH(v)} y2={bottom - barH(v)} stroke={colors.grid} />
              <text x={MARGIN.left - 8} y={bottom - barH(v)} textAnchor="end" dominantBaseline="middle" fontSize={11} className="font-display" fill={colors.muted}>
                {percent(v)}
              </text>
            </g>
          ))}
          <line x1={MARGIN.left} x2={MARGIN.left + plotW} y1={bottom} y2={bottom} stroke={colors.muted} strokeOpacity={0.5} />
          <Emphasis state={emphasisOf("others", highlighted)}>{bars.filter((b) => !isPicked(b.i)).map(bar)}</Emphasis>
          <Emphasis state={emphasisOf("picked", highlighted)}>{bars.filter((b) => isPicked(b.i)).map(bar)}</Emphasis>
          <text x={MARGIN.left + plotW / 2} y={bottom + 41} textAnchor="middle" fontSize={14} className="font-display" fill={colors.muted}>
            number of {props.event} in {n} {n === 1 ? "try" : "tries"}
          </text>
          <Pill x={MARGIN.left + plotW} y={18} anchor="right" text={asked} color={C.picked} fontSize={20} />
        </svg>
      )}
    </div>
  );
}
