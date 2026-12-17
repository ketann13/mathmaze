"use client";

import { useMemo } from "react";
import { colors } from "@/config";
import { sampleCurve, type Pt } from "../function-plotter/plotter";
import { Emphasis, MafsBoard, MathPill, STROKE, emphasisOf, useToPx } from "../shared";
import { strParam, type BlockViewProps } from "../types";
import { AREA_COLORS as C, areaReadouts, compiled, currentArea, type AreaProps } from "./schema";

/** Blend two #rrggbb colours, the way Manim colours Riemann rectangles. */
function mix(from: string, to: string, t: number): string {
  const part = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(part(from, i) + (part(to, i) - part(from, i)) * t)).join(",")})`;
}

/** The curve only changes with its formula, not on every frame of the strips. */
function useCurve(props: AreaProps, fn: string): Pt[][] {
  return useMemo(() => sampleCurve(compiled(fn), props.xRange, props.yRange), [fn, props.xRange, props.yRange]);
}

function Scene({ props, params, highlighted }: BlockViewProps<AreaProps>) {
  const toPx = useToPx();
  const { f, n, strips, showExact } = currentArea(props, params);
  const read = areaReadouts(props, params);

  const pieces = useCurve(props, strParam(params, "fn", props.fn));
  const pathOf = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${toPx(p).map((v) => v.toFixed(1)).join(",")}`).join("");

  const area: Pt[] = [];
  if (showExact) {
    area.push([props.a, 0]);
    for (let i = 0; i <= 200; i++) {
      const x = props.a + ((props.b - props.a) * i) / 200;
      const y = f(x);
      if (Number.isFinite(y)) area.push([x, y]);
    }
    area.push([props.b, 0]);
  }
  const mid = (props.a + props.b) / 2;

  return (
    <>
      <Emphasis state={emphasisOf("strips", highlighted)}>
        {strips.map((s, k) => {
          if (!Number.isFinite(s.height)) return null;
          const [x1, y1] = toPx([s.x, Math.max(s.height, 0)]);
          const [x2, y2] = toPx([s.x + s.width, Math.min(s.height, 0)]);
          return (
            <rect
              key={k}
              x={x1}
              y={y1}
              width={x2 - x1}
              height={y2 - y1}
              fill={s.height < 0 ? C.below : mix(C.from, C.to, n > 1 ? k / (n - 1) : 0)}
              fillOpacity={0.65}
              stroke={colors.board}
              strokeWidth={n > 60 ? 0.4 : 1.2}
            />
          );
        })}
      </Emphasis>

      {showExact && (
        <Emphasis state={emphasisOf("exact", highlighted)}>
          <path d={`${pathOf(area)}Z`} strokeWidth={2} style={{ stroke: C.exact, fill: C.exact, fillOpacity: 0.3 }} />
        </Emphasis>
      )}

      <Emphasis state={emphasisOf("curve", highlighted)}>
        <path
          d={pieces.map(pathOf).join("")}
          fill="none"
          strokeWidth={STROKE.curve}
          strokeLinejoin="round"
          pathLength={1}
          className="draw-in"
          style={{ stroke: C.curve }}
        />
      </Emphasis>

      <MathPill at={[mid, props.yRange[1]]} offset={[0, 22]} text={`${n} strip${n === 1 ? "" : "s"}: ${read.sum}`} color={C.from} fontSize={20} />
      {showExact && <MathPill at={[mid, props.yRange[1]]} offset={[0, 54]} text={`exact: ${read.exact}`} color={C.exact} fontSize={20} />}
    </>
  );
}

export function RiemannAreaBoard(view: BlockViewProps<AreaProps>) {
  const { xRange, yRange } = view.props;
  return (
    <MafsBoard viewBox={{ x: xRange, y: yRange }} preserveAspectRatio={false} padding={0} grid={{}}>
      <Scene {...view} />
    </MafsBoard>
  );
}
