"use client";

import { colors } from "@/config";
import { useElementSize } from "@/lib/hooks/useElementSize";
import { Emphasis } from "../shared/Emphasis";
import { Pill } from "../shared/Pill";
import { emphasisOf } from "../shared/style";
import type { BlockViewProps } from "../types";
import { holeA, holeB, holeC, triangles, type P } from "./proof";
import { currentTriangle, PYTHAGORAS_COLORS as C, pythagorasReadouts, type PythagorasProps } from "./schema";

const MARGIN = 40;

export function PythagorasBoard({ props, params, highlighted }: BlockViewProps<PythagorasProps>) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>();
  const { a, b, slide } = currentTriangle(props, params);
  const r = pythagorasReadouts(props, params);

  const s = a + b;
  const size = Math.max(0, Math.min(width, height) - MARGIN * 2);
  const left = (width - size) / 2;
  const bottom = (height + size) / 2;
  const at = ([x, y]: P): P => [left + (x / s) * size, bottom - (y / s) * size];
  const points = (ps: P[]) => ps.map((p) => at(p).map((v) => v.toFixed(1)).join(",")).join(" ");
  const middle = (ps: P[]): P => at([ps.reduce((t, p) => t + p[0], 0) / ps.length, ps.reduce((t, p) => t + p[1], 0) / ps.length]);

  // The old hole fades as soon as a triangle enters it; the new ones appear as the last two arrive.
  const before = Math.max(0, 1 - slide * 4);
  const after = Math.max(0, slide * 4 - 3);

  const hole = (id: string, ps: P[], color: string, text: string, opacity: number) => {
    if (opacity < 0.01) return null;
    const [x, y] = middle(ps);
    return (
      <Emphasis key={id} state={emphasisOf(id, highlighted)}>
        <g opacity={opacity}>
          <polygon points={points(ps)} fill={color} fillOpacity={0.45} stroke={color} strokeWidth={2.5} />
          <Pill x={x} y={y} text={text} color={color} fontSize={22} />
        </g>
      </Emphasis>
    );
  };

  const side = (x: number, y: number, text: string, color: string) => (
    <text key={`${text}${x.toFixed(0)}${y.toFixed(0)}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={20} className="font-display" fill={color}>
      {text}
    </text>
  );
  const [ax, ay] = at([a / 2, 0]);
  const [bx, by] = at([0, b / 2]);

  return (
    <div ref={ref} className="absolute inset-0">
      {size > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={`Four right triangles with sides ${r.a} and ${r.b} in a square. ${slide < 0.5 ? `Empty space: c² = ${r.c2}` : `Empty space: a² = ${r.a2} and b² = ${r.b2}`}`}
          className="block"
        >
          {hole("c2", holeC(a, b), C.c, `c² = ${r.c2}`, before)}
          {hole("a2", holeA(a, b), C.a, `a² = ${r.a2}`, after)}
          {hole("b2", holeB(a, b), C.b, `b² = ${r.b2}`, after)}
          <Emphasis state={emphasisOf("triangles", highlighted)}>
            {triangles(a, b, slide).map((t, i) => (
              <polygon key={i} points={points(t)} fill={C.triangle} fillOpacity={0.8} stroke={colors.ink} strokeWidth={2} strokeLinejoin="round" />
            ))}
          </Emphasis>
          <rect x={left} y={bottom - size} width={size} height={size} fill="none" stroke={colors.ink} strokeWidth={2.5} />
          {side(ax, ay + 20, `a = ${r.a}`, C.a)}
          {side(bx - 20, by, "b", C.b)}
        </svg>
      )}
    </div>
  );
}
