/**
 * Shared look for every block: one place to tune emphasis and labels.
 *
 * Inside a Mafs board, Mafs's CSS sets `stroke` on every <path> and `fill` on every
 * <text>, which beats SVG attributes. Set those two through `style={{ … }}` instead.
 */

/** Opacity of everything that is NOT highlighted while something is. */
export const DIM_OPACITY = 0.3;

export const EMPHASIS_TRANSITION = "opacity 500ms cubic-bezier(0.7, 0, 0.3, 1)";

/** Manim's Indicate colour. */
export const INDICATE_COLOR = "#ffff00";

export type EmphasisState = "hi" | "dim" | "none";

/** How an element with this target id should look, given the highlighted ids. */
export function emphasisOf(id: string | string[], highlighted: string[]): EmphasisState {
  if (highlighted.length === 0) return "none";
  const ids = Array.isArray(id) ? id : [id];
  return ids.some((i) => highlighted.includes(i)) ? "hi" : "dim";
}

/**
 * Board labels, Manim style: Computer Modern text (KaTeX_Main) on a black
 * BackgroundRectangle, no border. Widths are measured (the face is proportional).
 */
export const PILL = {
  fontSize: 17,
  padX: 6,
  height: 26,
  radius: 4,
  font: "KaTeX_Main",
} as const;

let measureCtx: CanvasRenderingContext2D | null | undefined;
const widthCache = new Map<string, number>();

/** Width of `text` in Computer Modern at `fontSize`, plus padding. Estimates on the server. */
export function pillWidth(text: string, fontSize: number = PILL.fontSize): number {
  const key = `${fontSize}|${text}`;
  const cached = widthCache.get(key);
  if (cached !== undefined) return cached;
  if (measureCtx === undefined) {
    measureCtx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  }
  let w = [...text].length * fontSize * 0.5;
  if (measureCtx) {
    measureCtx.font = `${fontSize}px ${PILL.font}, Georgia, serif`;
    w = measureCtx.measureText(text).width;
    // Only cache once the real face is in, so early estimates get corrected.
    if (typeof document !== "undefined" && document.fonts?.check(`${fontSize}px ${PILL.font}`)) widthCache.set(key, w + PILL.padX * 2);
  }
  return w + PILL.padX * 2;
}

/** Stroke widths, px (Manim's DEFAULT_STROKE_WIDTH is 4). */
export const STROKE = { curve: 4, highlighted: 5, guide: 1.5 } as const;
