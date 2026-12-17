/**
 * pnpm eval: 40 questions through the real pipeline (provider → validator → retry →
 * matcher), cache and rate limits bypassed. Writes evals/report.md and prints the summary.
 *
 * Needs GEMINI_API_KEY in .env.local (read here, never printed).
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { BlockType } from "@/blocks/registry";
import { GEMINI_THINKING_LEVEL } from "@/config";
import { filledCaptions } from "@/engine/spec";
import { generateScene, type GenerateResult } from "@/lib/llm/generate";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

type Block = BlockType;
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
  ["how do parabolas change when you change a", ["function-plotter"]],
  ["what is sin and cos", ["unit-circle"]],
  ["why does sine repeat", ["unit-circle"]],
  ["what is a radian", ["unit-circle"]],
  ["cos of 60 degrees", ["unit-circle"]],
  ["adding vectors", ["vectors-2d"]],
  ["subtracting vectors", ["vectors-2d", "cannot"]],
  ["what does multiplying a vector by 2 do", ["matrix-transform"]],
  ["length of a vector", ["vectors-2d"]],
  ["dot product", ["dot-product"]],
  ["what is a fraction", ["fraction-bars"]],
  ["adding fractions", ["fraction-bars"]],
  ["what is a matrix", ["matrix-transform"]],
  ["probability of two heads", ["chance-bars"]],
  ["what is an integral", ["riemann-area"]],
  ["limits", ["function-plotter", "cannot"]],
  ["compound interest", ["function-plotter"]],
  ["what is pi", ["unit-circle", "cannot"]],
  ["prime numbers", ["cannot"]],
  ["pythagoras theorem", ["pythagoras"]],
  ["what does a negative determinant mean", ["matrix-transform"]],
  ["how does y = mx + c work", ["function-plotter"]],
  ["chance of at least one six in 4 rolls", ["chance-bars"]],
  ["gambler's fallacy", ["long-run"]],
  ["area under sin x from 0 to pi", ["riemann-area"]],
  ["is 3/4 bigger than 2/3", ["fraction-bars"]],
  ["how does frequency change a sine wave", ["function-plotter"]],
  ["why do perpendicular vectors have dot product zero", ["dot-product"]],
  ["solve x^2 - 5x + 6 = 0", ["function-plotter", "cannot"]],
  ["volume of a sphere", ["cannot"]],
  ["how to bake a cake", ["cannot"]],
  ["who won the cricket world cup", ["cannot"]],
];

type Label = "correct scene" | "honest cannot" | "wrong forced match" | "related fallback" | "missed";

/**
 * Judge what the student would SEE. A block match is checked automatically; whether the
 * lesson really answers the question still needs a human read. A matcher lesson never counts
 * as correct: it's "related" at best. A failed call is never an honest "cannot".
 */
function label(r: GenerateResult, expect: Expect): Label {
  const shown = r.scene?.block.type as Block | undefined;
  if (!shown) return r.outcome === "cannot" && expect.includes("cannot") ? "honest cannot" : "missed";
  if (r.source === "matcher") return expect.includes(shown) ? "related fallback" : "wrong forced match";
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
  // `pnpm eval 10`: ten questions spread over the list, for a cheap check (no report written).
  const limit = Number(process.argv[2]) || QUESTIONS.length;
  const every = Math.max(1, Math.floor(QUESTIONS.length / limit));
  const picked = limit < QUESTIONS.length ? QUESTIONS.filter((_, i) => i % every === 0).slice(0, limit) : QUESTIONS;
  for (const [i, [q, expect]] of picked.entries()) {
    const r = await generateScene(q, { log: () => {} });
    if (r.failure && /\b(401|402|403)\b/.test(r.failure)) {
      console.error(`Stopped: ${r.failure.slice(0, 200)}\nNo report written: the rest would fail the same way.`);
      process.exit(1);
    }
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
    `correct scene ${labels("correct scene")} | honest cannot ${labels("honest cannot")} | wrong forced match ${labels("wrong forced match")} | related fallback ${labels("related fallback")} | missed ${labels("missed")}`,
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
    "Labels judge what the student sees: **correct scene** a block that fits · **honest cannot** nothing shown where nothing fits · **wrong forced match** a scene from a block that doesn't fit · **related fallback** a handmade lesson on the same block, not the question itself · **missed** nothing shown though a block fits, or the call failed.",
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
    "## AI scenes, as the student reads them",
    "",
    ...rows
      .filter((x) => x.r.source === "llm" && x.r.scene)
      .flatMap((x) => {
        const s = x.r.scene!;
        return [
          `### ${x.q} → ${s.title}`,
          "",
          `\`${JSON.stringify(s.block)}\``,
          "",
          `Guess: ${s.predict.question} (${s.predict.options.map((o, i) => (i === s.predict.correctIndex ? `**${o}**` : o)).join(" / ")})`,
          `Right: ${s.predict.ifRight} Wrong: ${s.predict.ifWrong}`,
          "",
          ...filledCaptions(s).map((c, i) => `${i + 1}. ${c}`),
          "",
          `Challenge: ${s.freePlay.challenge ?? "none"}`,
          "",
        ];
      }),
    "## Wrong forced matches",
    "",
    ...(rows.some((x) => x.label === "wrong forced match")
      ? rows
          .filter((x) => x.label === "wrong forced match")
          .map((x) => `- “${x.q}” → ${x.r.source === "llm" ? x.r.scene?.block.type : `matcher: ${x.r.scene?.id}`} (“${x.r.scene?.title}”); expected ${x.expect.join(" or ")}`)
      : ["None."]),
    "",
  ].join("\n");

  console.log(`\n${summary.join("\n")}`);
  if (picked !== QUESTIONS) return;
  mkdirSync("evals", { recursive: true });
  writeFileSync(path.join("evals", "report.md"), md);
  console.log("\nWrote evals/report.md");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
