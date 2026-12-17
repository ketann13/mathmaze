/**
 * Handmade scenes. They are the fallback when an LLM spec fails twice, and (until
 * prompt 4) the only scenes: matchScene is a temporary keyword matcher.
 */
import { validateScene, type Scene } from "@/engine/spec";
import matrixAsATransformation from "./matrix-as-a-transformation.json";
import addingFractions from "./adding-fractions.json";
import whatIsAnIntegral from "./what-is-an-integral.json";
import probabilityOfTwoHeads from "./probability-of-two-heads.json";
import whyCoinFlipsEvenOut from "./why-coin-flips-even-out.json";
import dotProductScene from "./dot-product.json";
import pythagorasScene from "./pythagoras.json";
import howAChangesAParabola from "./how-a-changes-a-parabola.json";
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
  {
    spec: matrixAsATransformation,
    example: "matrix as a transformation",
    keywords: ["matrix", "matrices", "linear transformation", "transformation", "determinant", "eigenvector", "eigenvectors"],
  },
  {
    spec: addingFractions,
    example: "adding fractions",
    keywords: ["fraction", "fractions", "numerator", "denominator", "common denominator", "adding fractions"],
  },
  {
    spec: whatIsAnIntegral,
    example: "what is an integral",
    keywords: ["integral", "integrals", "integration", "integrate", "area under", "area under a curve", "riemann"],
  },
  {
    spec: probabilityOfTwoHeads,
    example: "probability of two heads",
    keywords: ["probability", "chance", "two heads", "binomial", "coin", "dice"],
  },
  {
    spec: whyCoinFlipsEvenOut,
    example: "why coin flips even out",
    keywords: ["coin flips", "even out", "law of large numbers", "gambler s fallacy", "coin"],
  },
  {
    spec: dotProductScene,
    example: "dot product",
    keywords: ["dot product", "scalar product", "projection", "perpendicular"],
  },
  {
    spec: pythagorasScene,
    example: "pythagoras theorem",
    keywords: ["pythagoras", "pythagorean", "hypotenuse", "right triangle", "a² + b²", "a^2 + b^2"],
  },
  {
    spec: howAChangesAParabola,
    example: "how do parabolas change when you change a",
    keywords: ["parabola", "parabolas", "coefficient", "quadratic function", "quadratic graph"],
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
    // Longer phrases say more: "area under" beats "sin" for "area under sin x".
    const score = entry.keywords
      .filter((k) => text.includes(` ${keywordText(k)} `))
      .reduce((sum, k) => sum + k.length, 0);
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
