/** Working name. Rename the app here and nowhere else. */
export const APP_NAME = "MathViz";

export const APP_TAGLINE = "Type any concept. Get a visual you can play with.";

/**
 * Theme tokens for JS (Mafs `color` props, SVG drawing).
 * The same values are CSS variables in src/app/globals.css: change both together.
 * Manim look: black board, white Computer Modern text, Manim's own palette
 * (manim/utils/color/manim_colors.py: BLUE_C, YELLOW_C, GREEN_C, RED_C, …).
 */
export const colors = {
  bg: "#0b0b0c",
  panel: "#141416",
  board: "#000000",
  ink: "#ffffff",
  muted: "#bbbbbb", // GREY_B
  line: "#2a2a2d",
  /** NumberPlane background lines: BLUE_D, dimmed so curves stay in front. */
  grid: "#1c6577",
  brand: "#58c4dd", // BLUE_C
  brandDark: "#29abca", // BLUE_D
  blue: "#58c4dd", // BLUE_C
  lightBlue: "#9cdceb", // BLUE_B
  teal: "#5cd0b3", // TEAL_C
  green: "#83c167", // GREEN_C
  yellow: "#f7d96f", // YELLOW_C
  red: "#fc6255", // RED_C
  purple: "#b189c6", // PURPLE_B (PURPLE_C is too dark on black)
  orange: "#ff862f", // ORANGE
  gold: "#f0ac5f", // GOLD_C
  pink: "#d147bd", // PINK
  /** Indicate / Flash colour in Manim. */
  pureYellow: "#ffff00",
} as const;

/** Text in a math colour. On black every Manim colour reads as is; kept as one place to tune. */
export function textTone(color: string): string {
  return color;
}

/** Curve colors in the order blocks should use them. */
export const curveColors = [
  colors.blue,
  colors.yellow,
  colors.green,
  colors.red,
  colors.purple,
  colors.orange,
] as const;

export const EXAMPLE_QUESTIONS = [
  "linear vs exponential",
  "what is a derivative",
  "adding fractions",
  "unit circle and sine",
  "matrix as a transformation",
  "why coin flips even out",
] as const;

/** Longest question we accept from the search box. */
export const MAX_QUESTION_LENGTH = 200;
