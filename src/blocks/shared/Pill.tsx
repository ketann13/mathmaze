"use client";

import type { vec } from "mafs";
import { colors, textTone } from "@/config";
import { useBoardBounds, useToPx } from "./MafsBoard";
import { PILL, pillWidth } from "./style";

export type PillAnchor = "center" | "left" | "right";

type PillProps = {
  text: string;
  /** Text colour. */
  color?: string;
  fontSize?: number;
  anchor?: PillAnchor;
};

/**
 * A board label at pixel position (x, y), Manim style: Computer Modern text on a black
 * BackgroundRectangle (no border). Written in (outline, then fill) when it first appears.
 * If bounds are given it stays inside them.
 */
export function Pill({
  x,
  y,
  text,
  color = colors.ink,
  fontSize = PILL.fontSize,
  anchor = "center",
  bounds,
}: PillProps & {
  x: number;
  y: number;
  bounds?: { left: number; top: number; right: number; bottom: number } | null;
}) {
  const w = pillWidth(text, fontSize);
  const h = PILL.height * (fontSize / PILL.fontSize);
  let left = anchor === "center" ? x - w / 2 : anchor === "left" ? x : x - w;
  let top = y - h / 2;
  if (bounds) {
    left = Math.min(Math.max(left, bounds.left + 4), bounds.right - w - 4);
    top = Math.min(Math.max(top, bounds.top + 4), bounds.bottom - h - 4);
  }
  return (
    <g pointerEvents="none" className="write-in" style={{ color: textTone(color) }}>
      <rect x={left} y={top} width={w} height={h} rx={PILL.radius} fill={colors.board} fillOpacity={0.75} />
      <text
        x={left + w / 2}
        y={top + h / 2 + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        style={{ fill: textTone(color), fontFamily: `${PILL.font}, Georgia, serif` }}
      >
        {text}
      </text>
    </g>
  );
}

/** A label at a math point, nudged by a pixel offset. Must be inside a MafsBoard. */
export function MathPill({
  at,
  offset = [0, 0],
  ...rest
}: PillProps & { at: vec.Vector2; offset?: vec.Vector2 }) {
  const toPx = useToPx();
  const bounds = useBoardBounds();
  const [x, y] = toPx(at);
  return <Pill x={x + offset[0]} y={y + offset[1]} bounds={bounds} {...rest} />;
}
