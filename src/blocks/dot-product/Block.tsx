"use client";

import { MovablePoint, type vec } from "mafs";
import { colors } from "@/config";
import { Arrow, Emphasis, MafsBoard, MathPill, emphasisOf, useToPx } from "../shared";
import type { BlockViewProps } from "../types";
import { formatVec, magnitude, snapComponent, type V } from "../vectors-2d/vectors";
import { currentDot, DOT_COLORS as C, dotReadouts, type DotProps } from "./schema";

const ARC = 30;

function Scene({ props, params, highlighted, mode, setParam }: BlockViewProps<DotProps>) {
  const toPx = useToPx();
  const { a, b, dot, foot, angle, showShadow } = currentDot(props, params);
  const read = dotReadouts(props, params);
  const [ox, oy] = toPx([0, 0]);

  const past = (p: V): vec.Vector2 => {
    const len = magnitude(p) || 1;
    return [(p[0] / len) * 46, (-p[1] / len) * 22];
  };

  // The line through a, right across the board, for the shadow to fall on.
  const far = 30 / (magnitude(a) || 1);
  const [lx1, ly1] = toPx([-a[0] * far, -a[1] * far]);
  const [lx2, ly2] = toPx([a[0] * far, a[1] * far]);
  const [bx, by] = toPx(b);
  const [fx, fy] = toPx(foot);

  // Angle arc from a to b, the short way round.
  const ta = Math.atan2(a[1], a[0]);
  let turn = Math.atan2(b[1], b[0]) - ta;
  if (turn > Math.PI) turn -= 2 * Math.PI;
  if (turn < -Math.PI) turn += 2 * Math.PI;
  const on = (t: number, r: number) => [ox + r * Math.cos(t), oy - r * Math.sin(t)];
  const [sx, sy] = on(ta, ARC);
  const [ex, ey] = on(ta + turn, ARC);
  const [tx, ty] = on(ta + turn / 2, ARC + 28);

  const shadowColor = dot < -1e-9 ? C.against : C.shadow;
  const snap = ([x, y]: vec.Vector2): vec.Vector2 => [snapComponent(x), snapComponent(y)];
  const drop = (right: string, up: string) => ([x, y]: vec.Vector2) => {
    setParam(right, x);
    setParam(up, y);
  };

  return (
    <>
      {showShadow && magnitude(a) > 1e-9 && (
        <Emphasis state={emphasisOf("shadow", highlighted)}>
          <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke={colors.muted} strokeOpacity={0.5} strokeWidth={1.5} />
          <line x1={bx} y1={by} x2={fx} y2={fy} stroke={colors.ink} strokeWidth={2} strokeDasharray="5 5" />
        </Emphasis>
      )}

      {Number.isFinite(angle) && (
        <Emphasis state={emphasisOf("angle", highlighted)}>
          <path
            d={`M${sx},${sy} A${ARC},${ARC} 0 0 ${turn > 0 ? 0 : 1} ${ex},${ey}`}
            fill="none"
            strokeWidth={2}
            style={{ stroke: colors.ink }}
          />
          {Math.abs(turn) > 0.3 && (
            <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize={14} className="font-display" style={{ fill: colors.ink }}>
              {Math.round(angle)}°
            </text>
          )}
        </Emphasis>
      )}

      <Emphasis state={emphasisOf("a", highlighted)}>
        <Arrow from={[0, 0]} to={a} color={C.a} drawIn />
        <MathPill at={a} offset={past(a)} text={`a ${formatVec(a)}`} color={C.a} />
      </Emphasis>

      {showShadow && (
        <Emphasis state={emphasisOf("shadow", highlighted)}>
          <line x1={ox} y1={oy} x2={fx} y2={fy} stroke={shadowColor} strokeWidth={9} strokeOpacity={0.75} strokeLinecap="round" />
          <MathPill at={[foot[0] / 2, foot[1] / 2]} offset={[0, b[1] * a[0] - b[0] * a[1] >= 0 ? 24 : -24]} text={`shadow ${read.shadow}`} color={shadowColor} />
        </Emphasis>
      )}

      <Emphasis state={emphasisOf("b", highlighted)}>
        <Arrow from={[0, 0]} to={b} color={C.b} drawIn delayMs={350} />
        <MathPill at={b} offset={past(b)} text={`b ${formatVec(b)}`} color={C.b} />
      </Emphasis>

      {mode === "free" && (
        <>
          <MovablePoint point={a} color={C.a} constrain={snap} onMove={drop("ax", "ay")} />
          <MovablePoint point={b} color={C.b} constrain={snap} onMove={drop("bx", "by")} />
        </>
      )}
    </>
  );
}

export function DotProductBoard(view: BlockViewProps<DotProps>) {
  const { a, b, foot } = currentDot(view.props, view.params);
  const points = [a, b, foot];
  const lo = (k: 0 | 1) => Math.min(-1.5, ...points.map((p) => p[k] - 1));
  const hi = (k: 0 | 1) => Math.max(1.5, ...points.map((p) => p[k] + 1));
  return (
    <MafsBoard viewBox={{ x: [lo(0), hi(0)], y: [lo(1), hi(1)] }} preserveAspectRatio="contain" padding={0.3} grid={{}}>
      <Scene {...view} />
    </MafsBoard>
  );
}
