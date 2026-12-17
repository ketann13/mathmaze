"use client";

import { MovablePoint, type vec } from "mafs";
import { useMemo } from "react";
import { Emphasis, MafsBoard, MathPill, PILL, emphasisOf, pillWidth, snapToStep, useToPx, STROKE } from "../shared";
import { boolParam, numParam, type BlockViewProps } from "../types";
import { fmt3, lineAcross, sampleCurve, secantSlope, tangentSlope, type Pt } from "./plotter";
import { PLOTTER_COLORS as C, type FunctionPlotterProps } from "./schema";
import { useFunction } from "./useFunction";

function Scene({ props, params, highlighted, mode, setParam }: BlockViewProps<FunctionPlotterProps>) {
  const toPx = useToPx();
  const { f, start } = useFunction(props, params);
  const xRange = props.xRange;
  const x0 = numParam(params, "x0", props.x0.default);
  const h = numParam(params, "h", props.h.default);
  const showTangent = !!props.features.tangent && boolParam(params, "showTangent");
  const showSecant = !!props.features.secant;

  const pieces = useMemo(() => sampleCurve(f, props.xRange, props.yRange), [f, props.xRange, props.yRange]);
  const pathOf = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${toPx(p).map((v) => v.toFixed(1)).join(",")}`).join("");
  const ghostPath = useMemo(() => (start ? sampleCurve(start, props.xRange, props.yRange) : []), [start, props.xRange, props.yRange])
    .map(pathOf)
    .join("");
  const curvePath = pieces.map(pathOf).join("");

  const y0 = f(x0);
  const x1 = x0 + h;
  const y1 = f(x1);
  const pointOk = Number.isFinite(y0);
  const secantOk = pointOk && Number.isFinite(y1);
  const m = secantOk ? secantSlope(f, x0, h) : NaN;
  const mt = pointOk ? tangentSlope(f, x0) : NaN;

  const line = (slope: number) => {
    const [a, b] = lineAcross(x0, y0, slope, xRange);
    const [ax, ay] = toPx(a);
    const [bx, by] = toPx(b);
    return { x1: ax, y1: ay, x2: bx, y2: by };
  };

  // Slope pill: beside the middle of the secant, pushed off the line (upward), in pixels.
  const slopeText = `slope = ${fmt3(m)}`;
  let pillOffset: vec.Vector2 = [0, -26];
  if (secantOk) {
    const [px, py] = toPx([x0, y0]);
    const [qx, qy] = toPx([x1, y1]);
    const len = Math.hypot(qx - px, qy - py) || 1;
    let nx = (qy - py) / len;
    let ny = -(qx - px) / len;
    if (ny > 0) [nx, ny] = [-nx, -ny];
    // Far enough along the normal that the whole pill clears the line.
    const dist = 10 + Math.abs(nx) * (pillWidth(slopeText) / 2) + Math.abs(ny) * (PILL.height / 2);
    pillOffset = [nx * dist, ny * dist];
  }

  const drag = (p: vec.Vector2): vec.Vector2 => {
    const x = snapToStep(p[0], props.x0.min, props.x0.max, props.x0.step);
    const y = f(x);
    return Number.isFinite(y) ? [x, y] : [x0, y0];
  };

  return (
    <>
      {ghostPath && (
        <path d={ghostPath} fill="none" strokeWidth={2} strokeDasharray="5 6" strokeOpacity={0.55} style={{ stroke: C.curve }} />
      )}
      <Emphasis state={emphasisOf("curve", highlighted)} color={C.curve}>
        <path
          d={curvePath}
          fill="none"
          strokeWidth={STROKE.curve}
          strokeLinejoin="round"
          data-target="curve"
          pathLength={1}
          className="draw-in"
          style={{ stroke: C.curve }}
        />
      </Emphasis>

      {showSecant && secantOk && Math.abs(h) > 1e-9 && (
        <Emphasis state={emphasisOf("secant", highlighted)} color={C.secant}>
          <line {...line(m)} stroke={C.secant} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={toPx([x1, y1])[0]} cy={toPx([x1, y1])[1]} r={6} fill={C.secant} />
        </Emphasis>
      )}

      {showTangent && pointOk && Number.isFinite(mt) && (
        <Emphasis state={emphasisOf("tangent", highlighted)} color={C.tangent}>
          <line {...line(mt)} stroke={C.tangent} strokeWidth={3} strokeLinecap="round" pathLength={1} className="draw-in" />
        </Emphasis>
      )}

      {pointOk && (
        <Emphasis state={emphasisOf("point", highlighted)} color={C.point}>
          {mode === "free" ? (
            <MovablePoint point={[x0, y0]} color={C.point} constrain={drag} onMove={([x]) => setParam("x0", x)} />
          ) : (
            <circle cx={toPx([x0, y0])[0]} cy={toPx([x0, y0])[1]} r={6.5} fill={C.point} />
          )}
        </Emphasis>
      )}

      {showSecant && pointOk && (
        <Emphasis state={emphasisOf("slopeLabel", highlighted)} color={C.secant}>
          <MathPill
            at={secantOk ? [(x0 + x1) / 2, (y0 + y1) / 2] : [x0, y0]}
            offset={pillOffset}
            text={slopeText}
            color={C.secant}
          />
        </Emphasis>
      )}
    </>
  );
}

export function FunctionPlotterBoard(view: BlockViewProps<FunctionPlotterProps>) {
  const { xRange, yRange } = view.props;
  return (
    <MafsBoard viewBox={{ x: xRange, y: yRange }} preserveAspectRatio={false} padding={0} grid={{}}>
      <Scene {...view} />
    </MafsBoard>
  );
}
