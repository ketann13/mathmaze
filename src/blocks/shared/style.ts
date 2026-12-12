/**
 * Shared look for every block: one place to tune emphasis and labels.
 *
 * Inside a Mafs board, Mafs's CSS sets `stroke` on every <path> and `fill` on every
 * <text>, which beats SVG attributes. Set those two through `style={{ … }}` instead.
 */

/** Opacity of everything that is NOT highlighted while something is. */
export const DIM_OPACITY = 0.3;

export const EMPHASIS_TRANSITION = "opacity 300ms ease, filter 300ms ease";

/** CSS glow for a highlighted element in `color` (a #rrggbb hex). */
export function glowFilter(color: string): string {
  return `drop-shadow(0 0 3px ${color}) drop-shadow(0 0 10px ${color}99)`;
}

export type EmphasisState = "hi" | "dim" | "none";

/** How an element with this target id should look, given the highlighted ids. */
export function emphasisOf(id: string | string[], highlighted: string[]): EmphasisState {
  if (highlighted.length === 0) return "none";
  const ids = Array.isArray(id) ? id : [id];
  return ids.some((i) => highlighted.includes(i)) ? "hi" : "dim";
}

/** Label pills: JetBrains Mono, so widths are exact without measuring (0.6em per glyph). */
export const PILL = {
  fontSize: 13,
  charWidth: 0.6,
  padX: 7,
  height: 22,
  radius: 7,
} as const;

export function pillWidth(text: string, fontSize: number = PILL.fontSize): number {
  return [...text].length * fontSize * PILL.charWidth + PILL.padX * 2;
}

/** Stroke widths, px. */
export const STROKE = { curve: 3, highlighted: 4, guide: 1.5 } as const;
