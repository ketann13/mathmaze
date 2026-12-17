/**
 * Question → validated scene. One provider call, validateScene, one retry with the exact
 * validator errors, then the keyword matcher. Never throws: every failure ends in a
 * fallback scene or none (the "can't visualize yet" state).
 */
import { GENERATION_TIMEOUT_MS } from "@/config";
import { validateScene, type Scene } from "@/engine/spec";
import { matchScene } from "@/scenes";
import { repairScene } from "./repair";
import { systemPrompt } from "./prompt";
import { getProvider, type LLMProvider, type ProviderResult } from "./providers";

export type GenerateOutcome =
  /** Valid on the first try. */
  | "ok"
  /** Valid after the one retry. */
  | "retry_ok"
  /** Invalid twice: matcher fallback. */
  | "fallback"
  /** The model said no block fits: matcher fallback. */
  | "cannot"
  /** The call failed or timed out: matcher fallback. */
  | "error";

export const NOTE_FALLBACK = "We couldn't build that exact one yet — here's the closest.";

export type GenerateResult = {
  outcome: GenerateOutcome;
  /** What to show: the LLM's scene, a handmade one, or null for "can't visualize yet". */
  scene: Scene | null;
  source: "llm" | "matcher" | "none";
  /** Shown above a fallback scene. */
  note?: string;
  provider: string;
  model: string;
  latencyMs: number;
  /** Validator errors per rejected attempt. */
  errors: string[][];
  /** The block the model picked (even if its scene was rejected). */
  blockPicked?: string;
  cannotReason?: string;
  closestBlock?: string;
  failure?: string;
  inputTokens: number;
  outputTokens: number;
  /** Of inputTokens, how many came from the provider's prompt cache. */
  cachedTokens: number;
  thinkingTokens: number;
};

export type GenerateOptions = {
  provider?: LLMProvider;
  /** Budget for both attempts together. */
  timeoutMs?: number;
  /** The fallback; the keyword matcher by default. */
  match?: (question: string) => Scene | null;
  /** Where the one-line summary goes; console.info by default. */
  log?: (line: string) => void;
};

function blockOf(json: unknown): string | undefined {
  const type = (json as { block?: { type?: unknown } } | null)?.block?.type;
  return typeof type === "string" ? type : undefined;
}

/** Rejects when the signal fires, even if the provider ignores it. */
function withAbort<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new Error(`timed out`));
    if (signal.aborted) return onAbort();
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener("abort", onAbort));
  });
}

export async function generateScene(question: string, opts: GenerateOptions = {}): Promise<GenerateResult> {
  const started = Date.now();
  const match = opts.match ?? matchScene;
  const log = opts.log ?? ((line: string) => console.info(line));
  const signal = AbortSignal.timeout(opts.timeoutMs ?? GENERATION_TIMEOUT_MS);

  let provider: LLMProvider | null = null;
  const errors: string[][] = [];
  let tokensIn = 0;
  let tokensOut = 0;
  let tokensCached = 0;
  let tokensThinking = 0;
  let blockPicked: string | undefined;
  let outcome: GenerateOutcome = "fallback";
  let scene: Scene | null = null;
  let cannot: Extract<ProviderResult, { kind: "cannot" }> | undefined;
  let failure: string | undefined;

  try {
    provider = opts.provider ?? getProvider();
    const system = systemPrompt();
    let previous: unknown;
    for (let attempt = 0; attempt < 2 && !scene && !cannot; attempt++) {
      const retryErrors = attempt === 0 ? undefined : errors[errors.length - 1];
      const result = await withAbort(
        provider.generateScene({ system, question, retryErrors, previous, signal }),
        signal,
      );
      tokensIn += result.usage.inputTokens ?? 0;
      tokensOut += result.usage.outputTokens ?? 0;
      tokensCached += result.usage.cachedTokens ?? 0;
      tokensThinking += result.usage.thinkingTokens ?? 0;
      if (result.kind === "cannot") {
        cannot = result;
        break;
      }
      if (result.problem) {
        // No usable tool call: tell the model what went wrong, not "expected object".
        errors.push([result.problem]);
        previous = undefined;
        continue;
      }
      blockPicked = blockOf(result.json) ?? blockPicked;
      const json = repairScene(result.json);
      const checked = validateScene(json);
      if (checked.ok) {
        scene = checked.scene;
        outcome = attempt === 0 ? "ok" : "retry_ok";
      } else {
        errors.push(checked.errors);
        previous = json;
      }
    }
    if (cannot) outcome = "cannot";
  } catch (err) {
    outcome = "error";
    failure = signal.aborted ? "timed out" : (err as Error).message;
  }

  let source: GenerateResult["source"] = "llm";
  let note: string | undefined;
  if (!scene) {
    scene = match(question);
    source = scene ? "matcher" : "none";
    note = scene ? NOTE_FALLBACK : undefined;
  }

  const result: GenerateResult = {
    outcome,
    scene,
    source,
    note,
    provider: provider?.name ?? "none",
    model: provider?.model ?? "none",
    latencyMs: Date.now() - started,
    errors,
    blockPicked,
    cannotReason: cannot?.reason,
    closestBlock: cannot?.closestBlock,
    failure,
    inputTokens: tokensIn,
    outputTokens: tokensOut,
    cachedTokens: tokensCached,
    thinkingTokens: tokensThinking,
  };

  log(
    `[scene] ${JSON.stringify({
      provider: result.provider,
      model: result.model,
      latencyMs: result.latencyMs,
      outcome,
      shown: source === "llm" ? `llm:${scene?.block.type}` : source === "matcher" ? `matcher:${scene?.id}` : "none",
      tokens: { in: tokensIn, cached: tokensCached, thinking: tokensThinking, out: tokensOut },
      ...(errors.length ? { validatorErrors: errors } : {}),
      ...(cannot ? { cannot: cannot.reason } : {}),
      ...(failure ? { failure } : {}),
    })}`,
  );
  return result;
}
