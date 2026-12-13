/**
 * pnpm eval: 30 questions through the real pipeline (provider → validator → retry →
 * matcher), cache and rate limits bypassed. Writes evals/report.md and prints the summary.
 *
 * Needs GEMINI_API_KEY in .env.local (read here, never printed).
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { GEMINI_THINKING_LEVEL } from "@/config";
import { generateScene, type GenerateResult } from "@/lib/llm/generate";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

type Block = "growth-compare" | "function-plotter" | "vectors-2d" | "unit-circle";
/** What an honest answer looks like: one of these blocks, or "cannot" (no block fits). */
type Expect = (Block | "cannot")[];

const QUESTIONS: [string, Expect][] = [
  ["linear vs exponential growth", ["growth-compare"]],
  ["why is binary search fast", ["growth-compare"]],
  ["is n log n better than n squared", ["growth-compare"]],
  ["how fast does factorial grow", ["growth-compare"]],
  ["what is a derivative", ["function-plotter"]],
  ["slope of x^3 at x = 2", ["function-plotter"]],
  ["what does the derivative of sin look like", ["function-plotter", "unit-circle"]],
  ["why is 1/x undefined at 0", ["function-plotter"]],
  // function-plotter can't move a coefficient during the lesson, only x₀ and h.
  ["how do parabolas change when you change a", ["function-plotter", "cannot"]],
  ["what is sin and cos", ["unit-circle"]],
  ["why does sine repeat", ["unit-circle"]],
  ["what is a radian", ["unit-circle"]],
  ["cos of 60 degrees", ["unit-circle"]],
  ["adding vectors", ["vectors-2d"]],
  ["subtracting vectors", ["vectors-2d", "cannot"]],
  ["what does multiplying a vector by 2 do", ["vectors-2d", "cannot"]],
  ["length of a vector", ["vectors-2d"]],
  ["dot product", ["cannot"]],
  ["what is a fraction", ["cannot"]],
  ["adding fractions", ["cannot"]],
  ["what is a matrix", ["cannot"]],
  ["probability of two heads", ["cannot"]],
  ["what is an integral", ["cannot"]],
  ["limits", ["function-plotter", "cannot"]],
  ["compound interest", ["function-plotter", "cannot"]],
  ["what is pi", ["unit-circle", "cannot"]],
  ["prime numbers", ["cannot"]],
  ["pythagoras theorem", ["vectors-2d", "cannot"]],
  ["how to bake a cake", ["cannot"]],
  ["who won the cricket world cup", ["cannot"]],
];

type Label = "correct scene" | "honest cannot" | "wrong forced match" | "missed (cannot)";

/** Judge what the student would SEE (a fallback scene counts as shown). */
function label(r: GenerateResult, expect: Expect): Label {
  const shown = r.scene?.block.type as Block | undefined;
  if (!shown) return expect.includes("cannot") ? "honest cannot" : "missed (cannot)";
  return expect.includes(shown) ? "correct scene" : "wrong forced match";
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error("GEMINI_API_KEY is not set: add it to .env.local. Every question would just fall back.");
    process.exit(1);
  }

  const rows: { q: string; expect: Expect; r: GenerateResult; label: Label }[] = [];
  for (const [i, [q, expect]] of QUESTIONS.entries()) {
    const r = await generateScene(q, { log: () => {} });
    const l = label(r, expect);
    rows.push({ q, expect, r, label: l });
    const shown = r.source === "llm" ? r.scene?.block.type : r.source === "matcher" ? `matcher → ${r.scene?.id}` : "nothing";
    console.log(`${String(i + 1).padStart(2)}. ${r.outcome.padEnd(8)} ${(r.latencyMs / 1000).toFixed(1).padStart(5)}s  ${l.padEnd(18)} ${q}  [${shown}]`);
  }

  const count = (o: string) => rows.filter((x) => x.r.outcome === o).length;
  const labels = (l: Label) => rows.filter((x) => x.label === l).length;
  const model = rows[0]?.r.model ?? "?";
  const summary = [
    `model ${model} (thinking ${GEMINI_THINKING_LEVEL}), ${rows.length} questions`,
    `ok ${count("ok")} | retry_ok ${count("retry_ok")} | fallback ${count("fallback")} | cannot ${count("cannot")} | error ${count("error")}`,
    `median latency ${(median(rows.map((x) => x.r.latencyMs)) / 1000).toFixed(1)}s`,
    (() => {
      const sum = (f: (r: GenerateResult) => number) => rows.reduce((t, x) => t + f(x.r), 0);
      const input = sum((r) => r.inputTokens);
      const cached = sum((r) => r.cachedTokens);
      return `tokens: ${input} in (${input ? Math.round((100 * cached) / input) : 0}% from Gemini's prompt cache), ${sum((r) => r.thinkingTokens)} thinking, ${sum((r) => r.outputTokens)} out`;
    })(),
    `correct scene ${labels("correct scene")} | honest cannot ${labels("honest cannot")} | wrong forced match ${labels("wrong forced match")} | missed (cannot) ${labels("missed (cannot)")}`,
  ];
  const last2 = rows.slice(-2).map((x) => x.r.outcome === "cannot");
  if (!last2.every(Boolean)) summary.push("⚠ the last 2 (not maths) must be cannot_visualize, and weren't");

  const md = [
    "# Scene generation eval",
    "",
    `Run ${new Date().toISOString()} with \`pnpm eval\`. Cache and rate limits bypassed; the real provider, validator, retry and matcher fallback.`,
    "",
    "## Summary",
    "",
    ...summary.map((s) => `- ${s}`),
    "",
    "Outcomes: **ok** valid first try · **retry_ok** valid after one retry with the validator's errors · **fallback** invalid twice, matcher shown · **cannot** the model said no block fits · **error** call failed or timed out.",
    "Labels judge what the student sees: **correct scene** a block that fits · **honest cannot** nothing shown where nothing fits · **wrong forced match** a scene from a block that doesn't fit · **missed (cannot)** nothing shown though a block fits.",
    "",
    "## Per question",
    "",
    "| # | Question | Outcome | Block picked | Shown | Label | Latency | Tokens in / cached / thinking / out | Validator errors / reason |",
    "|---|---|---|---|---|---|---|---|---|",
    ...rows.map((x, i) => {
      const shown = x.r.source === "llm" ? `${x.r.scene?.block.type}` : x.r.source === "matcher" ? `matcher: ${x.r.scene?.id}` : "—";
      const detail = [
        ...x.r.errors.map((e, k) => `attempt ${k + 1}: ${e.join("; ")}`),
        x.r.cannotReason ? `cannot: ${x.r.cannotReason}${x.r.closestBlock ? ` (closest: ${x.r.closestBlock})` : ""}` : "",
        x.r.failure ? `failure: ${x.r.failure}` : "",
      ]
        .filter(Boolean)
        .join("<br>");
      return `| ${i + 1} | ${cell(x.q)} | ${x.r.outcome} | ${x.r.blockPicked ?? "—"} | ${shown} | ${x.label} | ${(x.r.latencyMs / 1000).toFixed(1)}s | ${x.r.inputTokens} / ${x.r.cachedTokens} / ${x.r.thinkingTokens} / ${x.r.outputTokens} | ${cell(detail) || "—"} |`;
    }),
    "",
    "## Wrong forced matches",
    "",
    ...(rows.some((x) => x.label === "wrong forced match")
      ? rows
          .filter((x) => x.label === "wrong forced match")
          .map((x) => `- “${x.q}” → ${x.r.source === "llm" ? x.r.scene?.block.type : `matcher: ${x.r.scene?.id}`} (“${x.r.scene?.title}”); expected ${x.expect.join(" or ")}`)
      : ["None."]),
    "",
  ].join("\n");

  mkdirSync("evals", { recursive: true });
  writeFileSync(path.join("evals", "report.md"), md);
  console.log(`\n${summary.join("\n")}\n\nWrote evals/report.md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
