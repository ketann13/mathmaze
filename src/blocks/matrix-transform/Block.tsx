"use client";

import { MovablePoint, type vec } from "mafs";
import { colors } from "@/config";
import { Arrow, Emphasis, MafsBoard, MathPill, emphasisOf, useToPx } from "../shared";
import type { BlockViewProps } from "../types";
import { apply, fmtEntry, fmtPoint, snapEntry, type V } from "./matrix";
import { currentMatrix, MATRIX_COLORS as C, type MatrixProps } from "./schema";

/** Gridlines either side of the origin, and how far each one runs. */
const LINES = 14;

function Scene({ props, params, highlighted, mode, setParam }: BlockViewProps<MatrixProps>) {
  const toPx = useToPx();
  const m = currentMatrix(props, params);
  const corner: V = [m.i[0] + m.j[0], m.i[1] + m.j[1]];
  const areaColor = m.det < -1e-9 ? colors.red : C.area;

  const segment = (from: V, to: V) => {
    const [x1, y1] = toPx(apply(m.now, from));
    const [x2, y2] = toPx(apply(m.now, to));
    return { x1, y1, x2, y2 };
  };
  const ks = Array.from({ length: 2 * LINES + 1 }, (_, k) => k - LINES);
  const square = ([[0, 0], m.i, corner, m.j] as V[]).map((p) => toPx(p).join(",")).join(" ");

  // Labels sit past the arrow's tip, away from the origin.
  const past = (p: V): vec.Vector2 => {
    const [ox, oy] = toPx([0, 0]);
    const [x, y] = toPx(p);
    const len = Math.hypot(x - ox, y - oy);
    return len < 1 ? [0, -22] : [((x - ox) / len) * 42, ((y - oy) / len) * 22];
  };
  const snap = ([x, y]: vec.Vector2): vec.Vector2 => [snapEntry(x), snapEntry(y)];
  // Dragging a tip says where that arrow LANDS, so the matrix is fully applied from then on.
  const drop = (right: string, up: string) => ([x, y]: vec.Vector2) => {
    if (m.t < 1) setParam("t", 1);
    setParam(right, snapEntry(x));
    setParam(up, snapEntry(y));
  };

  return (
    <>
      <Emphasis state={emphasisOf("grid", highlighted)} color={C.grid}>
        {ks.map((k) => (
          <g key={k} stroke={C.grid} strokeWidth={k === 0 ? 2.2 : 1.2} strokeOpacity={k === 0 ? 1 : 0.75}>
            <line {...segment([k, -LINES], [k, LINES])} />
            <line {...segment([-LINES, k], [LINES, k])} />
          </g>
        ))}
      </Emphasis>

      {m.showArea && (
        <Emphasis state={emphasisOf("area", highlighted)} color={areaColor}>
          <polygon points={square} fill={areaColor} fillOpacity={0.35} stroke={areaColor} strokeWidth={1.5} />
        </Emphasis>
      )}

      <Emphasis state={emphasisOf("i", highlighted)} color={C.i}>
        <Arrow from={[0, 0]} to={m.i} color={C.i} width={4.5} drawIn />
        <MathPill at={m.i} offset={past(m.i)} text={`î ${fmtPoint(m.i)}`} color={C.i} />
      </Emphasis>
      <Emphasis state={emphasisOf("j", highlighted)} color={C.j}>
        <Arrow from={[0, 0]} to={m.j} color={C.j} width={4.5} drawIn delayMs={300} />
        <MathPill at={m.j} offset={past(m.j)} text={`ĵ ${fmtPoint(m.j)}`} color={C.j} />
      </Emphasis>

      {m.v && m.image && (
        <Emphasis state={emphasisOf("v", highlighted)} color={C.v}>
          {m.t > 0.02 && <Arrow from={[0, 0]} to={m.v} color={C.v} dashed opacity={0.45} width={2.5} />}
          <Arrow from={[0, 0]} to={m.image} color={C.v} width={4} drawIn delayMs={600} />
          <MathPill at={m.image} offset={past(m.image)} text={`v ${fmtPoint(m.image)}`} color={C.v} />
        </Emphasis>
      )}

      {m.showArea && (
        <Emphasis state={emphasisOf("area", highlighted)} color={areaColor}>
          <MathPill at={[corner[0] / 2, corner[1] / 2]} text={`area ${fmtEntry(Math.abs(m.det))}`} color={areaColor} />
        </Emphasis>
      )}

      {mode === "free" && (
        <>
          <MovablePoint point={m.i} color={C.i} constrain={snap} onMove={drop("a", "c")} />
          <MovablePoint point={m.j} color={C.j} constrain={snap} onMove={drop("b", "d")} />
        </>
      )}
    </>
  );
}

export function MatrixTransformBoard(view: BlockViewProps<MatrixProps>) {
  const m = currentMatrix(view.props, view.params);
  // Fit where everything starts and lands (not where it is now), so the view holds still while it moves.
  const points: V[] = [apply(m.full, [1, 0]), apply(m.full, [0, 1])];
  if (m.showArea) points.push(apply(m.full, [1, 1]));
  if (m.v) points.push(m.v, apply(m.full, m.v));
  const reach = (k: 0 | 1, least: number) => Math.max(least, ...points.map((p) => Math.abs(p[k]) + 1));
  const [x, y] = [reach(0, 3), reach(1, 3)];
  return (
    <MafsBoard viewBox={{ x: [-x, x], y: [-y, y] }} preserveAspectRatio="contain" padding={0.2} grid={{}}>
      <Scene {...view} />
    </MafsBoard>
  );
}
