"use client";

import type { ReactNode } from "react";
import { DIM_OPACITY, EMPHASIS_TRANSITION, glowFilter, type EmphasisState } from "./style";

/** Wraps SVG content: glows when highlighted, dims to 30% while something else is. */
export function Emphasis({
  state,
  color,
  children,
}: {
  state: EmphasisState;
  color: string;
  children: ReactNode;
}) {
  return (
    <g
      style={{
        opacity: state === "dim" ? DIM_OPACITY : 1,
        filter: state === "hi" ? glowFilter(color) : undefined,
        transition: EMPHASIS_TRANSITION,
      }}
    >
      {children}
    </g>
  );
}
