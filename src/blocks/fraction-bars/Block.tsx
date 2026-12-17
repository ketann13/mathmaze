"use client";

import { colors } from "@/config";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { Emphasis } from "../shared/Emphasis";
import { Pill } from "../shared/Pill";
import { emphasisOf } from "../shared/style";
import type { BlockViewProps } from "../types";
import { fmtFrac, fmtSimple, over, type Frac } from "./fractions";
import { currentFractions, FRACTION_COLORS as C, type FractionProps } from "./schema";

const MARGIN = { x: 24, top: 12, bottom: 16 };
const LABEL = 34;

type Bar = { x: number; y: number; h: number; whole: number; wholes: number };

/** Cut lines every 1/den, skipped when they would be a solid smear. */
function Cuts({ bar: { x, y, h, whole, wholes }, den, opacity }: { bar: Bar; den: number; opacity: number }) {
  if (opacity < 0.01 || whole / den < 4) return null;
  return (
    <g stroke={colors.ink} strokeOpacity={opacity} strokeWidth={1.5}>
      {Array.from({ length: wholes * den }, (_, k) => k)
        .filter((k) => k % den !== 0)
        .map((k) => (
          <line key={k} x1={x + (k * whole) / den} x2={x + (k * whole) / den} y1={y} y2={y + h} />
        ))}
    </g>
  );
}

/** The empty bar: one outlined box per whole. */
function Wholes({ bar: { x, y, h, whole, wholes } }: { bar: Bar }) {
  return (
    <g fill="none" stroke={colors.ink} strokeWidth={2.4}>
      {Array.from({ length: wholes }, (_, k) => (
        <rect key={k} x={x + k * whole} y={y} width={whole} height={h} />
      ))}
    </g>
  );
}

export function FractionBarsBoard({ props, params, highlighted, mode, setParam }: BlockViewProps<FractionProps>) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const { a, b, lcd, sum, common, join } = currentFractions(props, params);

  // As long as the most wholes needed; room for a + b only once the parts slide together.
  const need = (v: number) => Math.max(1, Math.ceil(v - 1e-9));
  const wholes = Math.max(need(a.value), b ? need(b.value) : 1, b && join > 0 ? need(a.value + b.value) : 1);

  const whole = Math.max(0, width - MARGIN.x * 2) / wholes;
  // Two rows that make room for a third as the parts slide down into it.
  const rowH = Math.max(0, height - MARGIN.top - MARGIN.bottom) / (b ? 2 + join : 1);
  const h = Math.max(16, Math.min(110, rowH - LABEL - 12));
  const x = MARGIN.x;
  const rowY = (row: number) => MARGIN.top + row * rowH + LABEL + Math.max(0, (rowH - LABEL - h) / 2);
  const barAt = (row: number): Bar => ({ x, y: rowY(row), h, whole, wholes });

  const same = (f: Frac) => (common > 0.5 && f.den !== lcd ? ` = ${fmtFrac(over(f, lcd))}` : "");
  const rows = [{ id: "a" as const, ...a }, ...(b ? [{ id: "b" as const, ...b }] : [])];
  const label = `${rows.map((r) => `${r.id} = ${fmtFrac(r.frac)}`).join(", ")}${join > 0.5 && sum ? `, a + b = ${fmtFrac(sum)}` : ""}`;

  return (
    <div ref={ref} className="absolute inset-0">
      {width > 0 && height > 0 && (
        <svg width={width} height={height} role="img" aria-label={label} className="block">
          {rows.map((r, i) => {
            const bar = barAt(i);
            return (
              <Emphasis key={r.id} state={emphasisOf(r.id, highlighted)}>
                <Pill x={x} y={bar.y - 18} anchor="left" text={`${b ? `${r.id} = ` : ""}${fmtFrac(r.frac)}${same(r.frac)}`} color={C[r.id]} fontSize={22} />
                <rect x={x} y={bar.y} width={r.value * whole} height={h} fill={C[r.id]} fillOpacity={0.75 - 0.45 * join} />
                <Cuts bar={bar} den={r.frac.den} opacity={1} />
                {b && r.frac.den !== lcd && <Cuts bar={bar} den={lcd} opacity={common * 0.8} />}
                <Wholes bar={bar} />
                {/* Free play: tap a piece to take that many. */}
                {mode === "free" &&
                  Array.from({ length: Math.min(12, wholes * r.frac.den) }, (_, k) => (
                    <rect
                      key={k}
                      x={x + (k * whole) / r.frac.den}
                      y={bar.y}
                      width={whole / r.frac.den}
                      height={h}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={() => setParam(`n${r.id}`, r.frac.num === k + 1 ? k : k + 1)}
                    />
                  ))}
              </Emphasis>
            );
          })}

          {b && sum && join > 0.01 && (
            <Emphasis state={emphasisOf("sum", highlighted)}>
              {/* Each shaded part travels from its own bar to its place in the a + b bar. */}
              <rect x={x} y={rowY(0) + (rowY(2) - rowY(0)) * join} width={a.value * whole} height={h} fill={C.a} fillOpacity={0.8} />
              <rect x={x + a.value * whole * join} y={rowY(1) + (rowY(2) - rowY(1)) * join} width={b.value * whole} height={h} fill={C.b} fillOpacity={0.8} />
              <g opacity={join}>
                <Cuts bar={barAt(2)} den={lcd} opacity={common} />
                <Wholes bar={barAt(2)} />
                <Pill
                  x={x}
                  y={rowY(2) - 18}
                  anchor="left"
                  text={`a + b = ${fmtFrac(sum)}${fmtSimple(sum) !== fmtFrac(sum) ? ` = ${fmtSimple(sum)}` : ""}`}
                  color={C.sum}
                  fontSize={22}
                />
              </g>
            </Emphasis>
          )}
        </svg>
      )}
    </div>
  );
}
