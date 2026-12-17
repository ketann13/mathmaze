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

/** Which LLM writes scene specs. Only "gemini" exists today; see src/lib/llm/providers/index.ts. */
export const LLM_PROVIDER = "gemini" as const;

/**
 * Newest stable Gemini Flash model on Google's model list (aistudio.google.com/docs/models,
 * checked Dec 2026). gemini-3-flash-preview is newer but a preview.
 */
export const GEMINI_MODEL = "gemini-3.8-flash";

/**
 * Gemini 3.8 Flash thinks at low, medium (its default) or high; "minimal" is an error.
 * Measured on our prompt (Dec 2026): medium takes 10–60 s, so a third of questions ran past
 * the 30 s budget; low takes about 5 s, which leaves room for the retry. Temperature is deliberately never sent:
 * Gemini 3.6+ ignores it and later models reject it.
 */
export const GEMINI_THINKING_LEVEL: "low" | "medium" | "high" = "low";

/** LLM generations allowed per day across everyone (cache hits don't count). */
export const DAILY_GENERATION_CAP = 300;
/** LLM generations allowed per IP per hour (cache hits don't count). */
export const PER_IP_HOURLY_CAP = 10;
/** Whole budget for one question: both attempts together. */
export const GENERATION_TIMEOUT_MS = 30_000;
/** No reply after this long: send a backup request beside the first (src/lib/llm/hedge.ts). */
export const BACKUP_AFTER_MS = 9_000;
