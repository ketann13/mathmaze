"use client";

import type { vec } from "mafs";
import { useToPx } from "./MafsBoard";

/** An arrow between two math points, drawn in pixels so the head keeps its size. */
export function Arrow({
  from,
  to,
  color,
  width = 3.5,
  dashed = false,
  opacity = 1,
  drawIn = false,
  delayMs = 0,
}: {
  from: vec.Vector2;
  to: vec.Vector2;
  color: string;
  width?: number;
  dashed?: boolean;
  opacity?: number;
  /** Draw the shaft in, then pop the head, when it first appears. */
  drawIn?: boolean;
  /** Start the draw-in later (Manim's LaggedStart). */
  delayMs?: number;
}) {
  const toPx = useToPx();
  const [x1, y1] = toPx(from);
  const [x2, y2] = toPx(to);
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 0.5) return null;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const head = Math.min(14, len * 0.45);
  const half = head * 0.45;
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  return (
    <g opacity={opacity}>
      <line
        x1={x1}
        y1={y1}
        x2={bx + ux * 1}
        y2={by + uy * 1}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={dashed ? "6 6" : undefined}
        pathLength={drawIn && !dashed ? 1 : undefined}
        className={drawIn && !dashed ? "draw-in" : undefined}
        style={drawIn && !dashed ? { animationDelay: `${delayMs}ms` } : undefined}
      />
      <polygon
        className={drawIn ? "pop-in" : undefined}
        style={drawIn ? { animationDelay: `${delayMs + 700}ms` } : undefined}
        points={`${x2},${y2} ${bx - uy * half},${by + ux * half} ${bx + uy * half},${by - ux * half}`}
        fill={color}
      />
    </g>
  );
}
