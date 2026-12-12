/** Working name. Rename the app here and nowhere else. */
export const APP_NAME = "MathViz";

export const APP_TAGLINE = "Type any concept. Get a visual you can play with.";

/**
 * Theme tokens for JS (Mafs `color` props, canvas drawing).
 * The same values are CSS variables in src/app/globals.css: change both together.
 */
export const colors = {
  bg: "#14181c",
  panel: "#1d232a",
  board: "#0f1215",
  ink: "#ece8df",
  muted: "#9aa3ab",
  line: "#2c343d",
  blue: "#58c4dd",
  lightBlue: "#8fb8ff",
  green: "#83c167",
  yellow: "#f4d35e",
  red: "#fc6255",
  purple: "#c77dff",
  orange: "#f2a65a",
} as const;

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
