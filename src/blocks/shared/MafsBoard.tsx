"use client";

import { Coordinates, Mafs, useTransformContext, vec } from "mafs";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { PILL } from "./style";
import { useElementSize } from "@/lib/hooks/useElementSize";

type MathRect = { x: vec.Vector2; y: vec.Vector2 };
const BoundsContext = createContext<MathRect | null>(null);

/**
 * The board's guaranteed-visible area in PIXELS (left/top/right/bottom), for keeping
 * labels inside it. Mafs's SVG viewBox does not start at (0, 0), so use this rather
 * than the element size.
 */
export function useBoardBounds(): { left: number; top: number; right: number; bottom: number } | null {
  const rect = useContext(BoundsContext);
  const toPx = useToPx();
  if (!rect) return null;
  const [left, top] = toPx([rect.x[0], rect.y[1]]);
  const [right, bottom] = toPx([rect.x[1], rect.y[0]]);
  return { left, top, right, bottom };
}

/** Math point → pixel point, inside a MafsBoard. */
export function useToPx() {
  const { userTransform, viewTransform } = useTransformContext();
  return useCallback(
    (p: vec.Vector2): vec.Vector2 => vec.transform(vec.transform(p, userTransform), viewTransform),
    [userTransform, viewTransform],
  );
}

/** Pixels per math unit along x and y (both positive). */
export function useUnitPx(): { x: number; y: number } {
  const { viewTransform } = useTransformContext();
  return { x: Math.abs(viewTransform[0]), y: Math.abs(viewTransform[4]) };
}

export type GridOptions = {
  /** Gridline spacing in math units, per axis. */
  x?: number;
  y?: number;
};

/**
 * The shared board frame: fills its container, no pan/zoom, our grid styling.
 * Children are Mafs content (use useToPx for custom SVG).
 */
export function MafsBoard({
  viewBox,
  preserveAspectRatio = "contain",
  padding = 0.3,
  grid,
  children,
}: {
  viewBox: { x: vec.Vector2; y: vec.Vector2 };
  preserveAspectRatio?: "contain" | false;
  padding?: number;
  /** Cartesian grid with axis labels; omit to draw your own axes. */
  grid?: GridOptions;
  children: ReactNode;
}) {
  const [ref, size] = useElementSize<HTMLDivElement>();
  // Labels are measured in Computer Modern: draw again once that face has loaded.
  const [, setFontsReady] = useState(false);
  useEffect(() => {
    let live = true;
    document.fonts?.load(`${PILL.fontSize}px ${PILL.font}`).then(() => live && setFontsReady(true), () => {});
    return () => {
      live = false;
    };
  }, []);
  // No label at 0 (the axes cross there) or on the board's edge, where it would be cut off.
  const labeler = (lo: number, hi: number) => (n: number) =>
    n === 0 || n <= lo + 1e-9 || n >= hi - 1e-9 ? "" : String(n);

  return (
    <div ref={ref} className="board-intro absolute inset-0">
      {size.height > 0 && (
        <BoundsContext
          value={{
            x: [viewBox.x[0] - padding, viewBox.x[1] + padding],
            y: [viewBox.y[0] - padding, viewBox.y[1] + padding],
          }}
        >
          <Mafs
            height={size.height}
            pan={false}
            zoom={false}
            viewBox={{ ...viewBox, padding }}
            preserveAspectRatio={preserveAspectRatio}
          >
            {grid && (
              <Coordinates.Cartesian
                xAxis={{ lines: grid.x ?? 1, labels: labeler(viewBox.x[0] - padding, viewBox.x[1] + padding) }}
                yAxis={{ lines: grid.y ?? 1, labels: labeler(viewBox.y[0] - padding, viewBox.y[1] + padding) }}
                subdivisions={false}
              />
            )}
            {children}
          </Mafs>
        </BoundsContext>
      )}
    </div>
  );
}
