"use client";

import { MovablePoint, type vec } from "mafs";
import { colors } from "@/config";
import { Emphasis, MafsBoard, PILL, Pill, STROKE, emphasisOf, pillWidth, useBoardBounds, useToPx, useUnitPx } from "../shared";
import type { BlockViewProps } from "../types";
import {
  WAVE_WIDTH,
  WAVE_X0,
  pointAt,
  readout,
  snapToCircle,
  toRad,
  unwrapAngle,
  viewBox,
  wavePoints,
  waveTicks,
  waveWindowStart,
  waveX,
  type V,
} from "./circle";
import { CIRCLE_COLORS as C, currentAngle, type UnitCircleProps } from "./schema";

function pathOf(points: vec.Vector2[]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
}

/** Points of the angle mark: a small arc that widens a little per turn, so 390° looks different from 30°. */
function anglePoints(theta: number): V[] {
  const pts: V[] = [];
  for (let d = 0; d < theta; d += 3) {
    const r = 0.2 + 0.07 * (d / 360);
    pts.push([r * Math.cos(toRad(d)), r * Math.sin(toRad(d))]);
  }
  const r = 0.2 + 0.07 * (theta / 360);
  pts.push([r * Math.cos(toRad(theta)), r * Math.sin(toRad(theta))]);
  return pts;
}

/** The cos and sin readouts, in a strip above the drawing: one row if it fits, else stacked. */
function Readouts({ theta, unit, highlighted }: { theta: number; unit: "deg" | "rad"; highlighted: string[] }) {
  const bounds = useBoardBounds();
  if (!bounds) return null;
  const items = [
    { id: "cos", text: readout("cos", theta, unit), color: C.cos },
    { id: "sin", text: readout("sin", theta, unit), color: C.sin },
  ];
  const gap = 8;
  const widths = items.map((it) => pillWidth(it.text));
  const oneRow = widths[0] + gap + widths[1] <= bounds.right - bounds.left - 8;
  const top = bounds.top + 4 + PILL.height / 2;
  return (
    <>
      {items.map((it, i) => (
        <Emphasis key={it.id} state={emphasisOf(it.id, highlighted)} color={it.color}>
          <Pill
            x={bounds.left + 4 + (oneRow && i === 1 ? widths[0] + gap : 0)}
            y={top + (!oneRow && i === 1 ? PILL.height + 6 : 0)}
            anchor="left"
            text={it.text}
            color={it.color}
          />
        </Emphasis>
      ))}
    </>
  );
}

function Scene({ props, params, highlighted, mode, setParam }: BlockViewProps<UnitCircleProps>) {
  const toPx = useToPx();
  const unit = useUnitPx().x;
  const { theta, showWave } = currentAngle(props, params);
  const p = pointAt(theta);
  const [ox, oy] = toPx([0, 0]);
  const [px, py] = toPx(p);
  const [fx] = toPx([p[0], 0]); // foot of the sin segment, on the x-axis

  const start = waveWindowStart(theta);
  const tip = toPx([waveX(theta, start), p[1]]);
  const waveEnd = WAVE_X0 + WAVE_WIDTH;

  const faint = { stroke: colors.grid, strokeWidth: STROKE.guide };
  const axis = { stroke: "#888888", strokeWidth: STROKE.guide }; // GREY_C, like Manim axes beside a plane

  return (
    <>
      {/* Axes through the circle, and the circle itself. */}
      <line x1={toPx([-1.15, 0])[0]} y1={oy} x2={toPx([1.15, 0])[0]} y2={oy} style={axis} />
      <line x1={ox} y1={toPx([0, -1.15])[1]} x2={ox} y2={toPx([0, 1.15])[1]} style={axis} />
      <circle
        cx={ox}
        cy={oy}
        r={unit}
        fill="none"
        pathLength={1}
        className="draw-in"
        transform={`rotate(0 ${ox} ${oy})`}
        style={{ stroke: colors.ink, strokeWidth: 2.5 }}
      />

      {showWave && (
        <>
          {/* The wave's own axis: angle along it, height up. */}
          <line x1={toPx([WAVE_X0, 0])[0]} y1={oy} x2={toPx([waveEnd, 0])[0]} y2={oy} style={axis} />
          {[1, -1].map((h) => (
            <line
              key={h}
              x1={toPx([WAVE_X0, h])[0]}
              y1={toPx([0, h])[1]}
              x2={toPx([waveEnd, h])[0]}
              y2={toPx([0, h])[1]}
              style={{ ...faint, strokeDasharray: "3 5" }}
            />
          ))}
          {waveTicks(theta).map((d) => {
            const [tx] = toPx([waveX(d, start), 0]);
            return (
              <text
                key={d}
                x={tx}
                y={toPx([0, -1])[1] + 16}
                textAnchor="middle"
                className="font-display"
                fontSize={11}
                style={{ fill: colors.muted }}
              >
                {d}°
              </text>
            );
          })}
          <Emphasis state={emphasisOf("wave", highlighted)} color={C.wave}>
            <path
              d={pathOf(wavePoints(theta).map(toPx))}
              fill="none"
              data-target="wave"
              style={{ stroke: C.wave, strokeWidth: STROKE.curve, strokeLinejoin: "round", strokeLinecap: "round" }}
            />
            <circle cx={tip[0]} cy={tip[1]} r={4} style={{ fill: C.wave }} />
          </Emphasis>
          {/* Same height: the point's height is the wave's height. */}
          <line x1={px} y1={py} x2={tip[0]} y2={tip[1]} style={{ stroke: colors.ink, strokeWidth: 1.25, strokeDasharray: "4 4", opacity: 0.45 }} />
        </>
      )}

      <Emphasis state={emphasisOf("angle", highlighted)} color={C.angle}>
        <path d={pathOf(anglePoints(theta).map(toPx))} fill="none" style={{ stroke: C.angle, strokeWidth: 2.5 }} />
      </Emphasis>

      {/* Radius from the centre to the point. */}
      <line x1={ox} y1={oy} x2={px} y2={py} style={{ stroke: colors.ink, strokeWidth: 2, opacity: 0.7 }} />

      <Emphasis state={emphasisOf("cos", highlighted)} color={C.cos}>
        <line x1={ox} y1={oy} x2={fx} y2={oy} data-target="cos" style={{ stroke: C.cos, strokeWidth: STROKE.highlighted, strokeLinecap: "round" }} />
      </Emphasis>
      <Emphasis state={emphasisOf("sin", highlighted)} color={C.sin}>
        <line x1={fx} y1={oy} x2={px} y2={py} data-target="sin" style={{ stroke: C.sin, strokeWidth: STROKE.highlighted, strokeLinecap: "round" }} />
      </Emphasis>

      <Emphasis state={emphasisOf("point", highlighted)} color={C.point}>
        <circle cx={px} cy={py} r={6} style={{ fill: C.point }} data-target="point" />
      </Emphasis>

      <Readouts theta={theta} unit={props.angleUnit} highlighted={highlighted} />

      {mode === "free" && (
        <MovablePoint
          point={p}
          color={colors.yellow}
          constrain={(q) => snapToCircle(q, theta)}
          onMove={(q) => setParam("theta", unwrapAngle(q, theta))}
        />
      )}
    </>
  );
}

export function UnitCircleBoard(view: BlockViewProps<UnitCircleProps>) {
  const { showWave } = currentAngle(view.props, view.params);
  return (
    <MafsBoard viewBox={viewBox(showWave)} preserveAspectRatio="contain" padding={0.1}>
      <Scene {...view} />
    </MafsBoard>
  );
}
