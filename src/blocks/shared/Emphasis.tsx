"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { DIM_OPACITY, EMPHASIS_TRANSITION, INDICATE_COLOR, type EmphasisState } from "./style";

/**
 * Wraps SVG content. When it becomes highlighted it plays Manim's Indicate once
 * (scale up and back with a yellow flash, `there_and_back`); while something else
 * is highlighted it dims to 30%.
 */
export function Emphasis({
  state,
  children,
}: {
  state: EmphasisState;
  /** Kept for callers; Indicate always flashes in Manim's yellow. */
  color?: string;
  children: ReactNode;
}) {
  const ref = useRef<SVGGElement>(null);
  const prev = useRef<EmphasisState>(state);

  useEffect(() => {
    const was = prev.current;
    prev.current = state;
    const el = ref.current;
    if (state !== "hi" || was === "hi" || !el?.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Manim scales by 1.2; big things (a whole curve) get less, or they'd swing off the board.
    let size = 0;
    try {
      const box = el.getBBox();
      size = Math.max(box.width, box.height);
    } catch {
      // not rendered yet
    }
    const scale = size > 260 ? 1.04 : size > 120 ? 1.1 : 1.2;
    const anim = el.animate(
      [
        { transform: "scale(1)", filter: "none" },
        { transform: `scale(${scale})`, filter: `drop-shadow(0 0 5px ${INDICATE_COLOR})`, offset: 0.5 },
        { transform: "scale(1)", filter: "none" },
      ],
      { duration: 1000, easing: "cubic-bezier(0.7, 0, 0.3, 1)" },
    );
    return () => anim.cancel();
  }, [state]);

  return (
    <g
      ref={ref}
      style={{
        opacity: state === "dim" ? DIM_OPACITY : 1,
        transition: EMPHASIS_TRANSITION,
        transformBox: "fill-box",
        transformOrigin: "center",
      }}
    >
      {children}
    </g>
  );
}
