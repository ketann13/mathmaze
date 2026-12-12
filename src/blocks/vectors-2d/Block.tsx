"use client";

import { MovablePoint, type vec } from "mafs";
import { Arrow, Emphasis, MafsBoard, MathPill, PILL, emphasisOf, pillWidth, useToPx } from "../shared";
import type { BlockViewProps } from "../types";
import { VECTOR_COLORS as C, type Vectors2dProps } from "./schema";
import { currentVectors } from "./useVectors";
import { add, formatVec, scale, snapComponent, viewBounds, type V } from "./vectors";

/**
 * Pixel offset that puts a label beside the middle of from→to, on its clockwise
 * (side = 1) or counter-clockwise (side = -1) side, far enough to clear the arrow.
 */
function labelOffset(toPx: (p: vec.Vector2) => vec.Vector2, from: V, to: V, text: string, side: 1 | -1): vec.Vector2 {
  const [x1, y1] = toPx(from);
  const [x2, y2] = toPx(to);
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  // Pixel space has y pointing down, so (-dy, dx) is the clockwise normal on screen.
  const nx = (-(y2 - y1) / len) * side;
  const ny = ((x2 - x1) / len) * side;
  const dist = 8 + Math.abs(nx) * (pillWidth(text) / 2) + Math.abs(ny) * (PILL.height / 2);
  return [nx * dist, ny * dist];
}

function Scene({ props, params, highlighted, mode, setParam }: BlockViewProps<Vectors2dProps>) {
  const toPx = useToPx();
  const { a, b, t, tail, bTip, sum, showSum } = currentVectors(props, params);
  const origin: V = [0, 0];

  const aText = `a = ${formatVec(a)}`;
  const bText = `b = ${formatVec(b)}`;
  const sumText = `a + b = ${formatVec(sum)}`;
  const mid = (p: V, q: V): V => scale(add(p, q), 0.5);

  const snapA = ([x, y]: vec.Vector2): vec.Vector2 => [snapComponent(x), snapComponent(y)];
  const snapBTip = ([x, y]: vec.Vector2): vec.Vector2 => [
    tail[0] + snapComponent(x - tail[0]),
    tail[1] + snapComponent(y - tail[1]),
  ];

  return (
    <>
      {/* Where b started, once it has moved. */}
      {t > 0.02 && <Arrow from={origin} to={b} color={C.b} dashed opacity={0.25} width={2.5} />}

      <Emphasis state={emphasisOf("a", highlighted)} color={C.a}>
        <Arrow from={origin} to={a} color={C.a} drawIn />
        <MathPill at={mid(origin, a)} offset={labelOffset(toPx, origin, a, aText, 1)} text={aText} color={C.a} />
      </Emphasis>

      <Emphasis state={emphasisOf("b", highlighted)} color={C.b}>
        <Arrow from={tail} to={bTip} color={C.b} drawIn delayMs={350} />
        <MathPill at={mid(tail, bTip)} offset={labelOffset(toPx, tail, bTip, bText, 1)} text={bText} color={C.b} />
      </Emphasis>

      {showSum && (
        <Emphasis state={emphasisOf("sum", highlighted)} color={C.sum}>
          <Arrow from={origin} to={sum} color={C.sum} width={4} drawIn />
          <MathPill at={mid(origin, sum)} offset={labelOffset(toPx, origin, sum, sumText, -1)} text={sumText} color={C.sum} />
        </Emphasis>
      )}

      <Emphasis state={emphasisOf("tip", highlighted)} color={C.tip}>
        <circle cx={toPx(a)[0]} cy={toPx(a)[1]} r={4.5} fill={C.tip} />
      </Emphasis>

      {mode === "free" && (
        <>
          <MovablePoint
            point={a}
            color={C.a}
            constrain={snapA}
            onMove={([x, y]) => {
              setParam("ax", x);
              setParam("ay", y);
            }}
          />
          <MovablePoint
            point={bTip}
            color={C.b}
            constrain={snapBTip}
            onMove={([x, y]) => {
              setParam("bx", Math.round(x - tail[0]));
              setParam("by", Math.round(y - tail[1]));
            }}
          />
        </>
      )}
    </>
  );
}

export function Vectors2dBoard(view: BlockViewProps<Vectors2dProps>) {
  const { a, tail, bTip, sum, showSum, b, t } = currentVectors(view.props, view.params);
  const points: V[] = [[0, 0], a, tail, bTip, ...(showSum ? [sum] : []), ...(t > 0.02 ? [b] : [])];
  const box = viewBounds(view.props.grid, points);
  return (
    <MafsBoard viewBox={box} preserveAspectRatio="contain" padding={0.3} grid={{}}>
      <Scene {...view} />
    </MafsBoard>
  );
}
