/**
 * Cache key for a question: two wordings of the same question should meet.
 * Lower case, punctuation gone (maths symbols and ^ kept), filler words dropped.
 */

/** Phrases that don't change what is being asked. Whole words only. */
const FILLER = ["what is", "whats", "explain", "show me", "how does", "a", "the"];

/** Characters kept besides letters, digits and spaces: maths, not punctuation. */
const MATH = "\\^+\\-−*×·/÷=<>≤≥≠()\\[\\]!%√π∞∫∑";
const STRIP = new RegExp(`[^\\p{L}\\p{N}\\s${MATH}\\u0000]`, "gu");
/** Spaces around these don't matter: "x = 2" and "x=2" are the same. */
const TIGHT = /\s*([=^*/+×÷<>≤≥≠])\s*/g;

const DECIMAL = "\u0000";

export function normalizeQuestion(question: string): string {
  let s = question
    .toLowerCase()
    .trim()
    // "what's" → "whats": apostrophes join, they don't split.
    .replace(/['’]/g, "")
    // Keep a decimal point (1.5), drop every other full stop.
    .replace(/(?<=\d)\.(?=\d)/g, DECIMAL)
    .replace(STRIP, " ")
    .replaceAll(DECIMAL, ".")
    .replace(/\s+/g, " ")
    .replace(TIGHT, "$1")
    .trim();

  const filler = new RegExp(` (?:${FILLER.join("|")})(?= )`, "g");
  let padded = ` ${s} `;
  for (let prev = ""; prev !== padded; ) {
    prev = padded;
    padded = padded.replace(filler, "");
  }
  s = padded.replace(/\s+/g, " ").trim();
  return s;
}
