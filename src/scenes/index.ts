/**
 * Handmade scenes. They are the fallback when an LLM spec fails twice, and (until
 * prompt 4) the only scenes: matchScene is a temporary keyword matcher.
 */
import { validateScene, type Scene } from "@/engine/spec";
import addingVectors from "./adding-vectors.json";
import linearVsExponential from "./linear-vs-exponential.json";
import mergeVsBubbleSort from "./merge-vs-bubble-sort.json";
import unitCircleAndSine from "./unit-circle-and-sine.json";
import whatIsADerivative from "./what-is-a-derivative.json";

export type HandmadeScene = {
  spec: unknown;
  /** A question that opens this scene (used for chips). */
  example: string;
  /** Lower-case words or phrases. A question matching more of them wins. */
  keywords: string[];
};

export const HANDMADE_SCENES: HandmadeScene[] = [
  {
    spec: linearVsExponential,
    example: "linear vs exponential",
    keywords: ["exponential", "exponent", "linear", "doubling", "2^n", "2ⁿ", "time complexity", "big o", "growth"],
  },
  {
    spec: mergeVsBubbleSort,
    example: "merge sort vs bubble sort",
    keywords: ["sort", "sorting", "sorted", "merge", "mergesort", "bubble", "bubblesort", "n log n", "nlogn", "quadratic"],
  },
  {
    spec: whatIsADerivative,
    example: "what is a derivative",
    keywords: [
      "derivative",
      "derivatives",
      "differentiate",
      "differentiation",
      "slope",
      "tangent",
      "tangent line",
      "secant",
      "rate of change",
      "calculus",
      "limit",
    ],
  },
  {
    spec: addingVectors,
    example: "adding vectors",
    keywords: [
      "vector",
      "vectors",
      "adding vectors",
      "add vectors",
      "vector addition",
      "tip to tail",
      "head to tail",
      "resultant",
      "displacement",
    ],
  },
  {
    spec: unitCircleAndSine,
    example: "unit circle and sine",
    keywords: [
      "unit circle",
      "sine",
      "sin",
      "cosine",
      "cos",
      "trig",
      "trigonometry",
      "circle",
      "sine wave",
      "radian",
      "radians",
    ],
  },
];

/** Text for keyword matching: lower case, words and digits only. */
function keywordText(q: string): string {
  return q
    .toLowerCase()
    .replace(/[^\p{L}\p{N}^]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Best keyword match, or null. Ties go to the scene listed first. */
export function matchScene(question: string): Scene | null {
  const text = ` ${keywordText(question)} `;
  let best: { score: number; entry: HandmadeScene } | null = null;
  for (const entry of HANDMADE_SCENES) {
    const score = entry.keywords.filter((k) => text.includes(` ${keywordText(k)} `)).length;
    if (score > 0 && (!best || score > best.score)) best = { score, entry };
  }
  if (!best) return null;

  const result = validateScene(best.entry.spec);
  if (!result.ok) {
    console.error(`Handmade scene failed validation:\n${result.errors.join("\n")}`);
    return null;
  }
  return result.scene;
}
