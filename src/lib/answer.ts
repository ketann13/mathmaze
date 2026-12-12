/**
 * The whole server path for a question: cache → handmade example → rate limits → LLM.
 * Used by /api/scene (and the cache half by the /visualize page, for instant hits).
 */
import { validateScene, type Scene } from "@/engine/spec";
import { generateScene, NOTE_FALLBACK } from "@/lib/llm/generate";
import { getRateLimiter, getSceneStore, hashIp, normalizeQuestion } from "@/lib/store";
import { HANDMADE_SCENES, matchScene } from "@/scenes";

export const NOTE_BUSY = "Lots of people learning right now — here's the closest scene we have.";
export { NOTE_FALLBACK };

export type SceneAnswer = {
  scene: Scene | null;
  source: "cache" | "handmade" | "llm" | "matcher" | "none";
  note?: string;
};

/** A handmade scene whose example question is this exact question (the home page cards). */
function handmadeFor(normalizedQ: string): Scene | null {
  const entry = HANDMADE_SCENES.find((h) => normalizeQuestion(h.example) === normalizedQ);
  if (!entry) return null;
  const r = validateScene(entry.spec);
  return r.ok ? r.scene : null;
}

/** Instant answers only: no LLM, no limits. Null means "generate it". */
export async function lookupScene(question: string): Promise<SceneAnswer | null> {
  const normalizedQ = normalizeQuestion(question);
  if (!normalizedQ) return null;
  const store = getSceneStore();
  const hit = await store.get(normalizedQ);
  if (hit) {
    await store.incrementHits(normalizedQ);
    return { scene: hit.spec, source: "cache" };
  }
  const handmade = handmadeFor(normalizedQ);
  return handmade ? { scene: handmade, source: "handmade" } : null;
}

export async function answerQuestion(question: string, ip: string): Promise<SceneAnswer> {
  const instant = await lookupScene(question);
  if (instant) return instant;

  const normalizedQ = normalizeQuestion(question);
  const store = getSceneStore();
  const limit = await getRateLimiter().check(hashIp(ip));
  if (!limit.allowed) {
    const scene = matchScene(question);
    console.info(`[scene] ${JSON.stringify({ outcome: "limited", reason: limit.reason, shown: scene ? `matcher:${scene.id}` : "none" })}`);
    await store.logGeneration({
      at: new Date().toISOString(),
      normalizedQ,
      provider: "none",
      model: "none",
      outcome: "limited",
      shown: scene ? `matcher:${scene.id}` : "none",
      latencyMs: 0,
      validatorErrors: [],
      inputTokens: 0,
      outputTokens: 0,
      limited: limit.reason,
    });
    return scene ? { scene, source: "matcher", note: NOTE_BUSY } : { scene: null, source: "none" };
  }

  const result = await generateScene(question);
  if (result.scene && result.source === "llm") {
    await store.put(normalizedQ, question, result.scene, "llm");
  }
  await store.logGeneration({
    at: new Date().toISOString(),
    normalizedQ,
    provider: result.provider,
    model: result.model,
    outcome: result.outcome,
    shown:
      result.source === "llm" ? `llm:${result.scene?.block.type}` : result.source === "matcher" ? `matcher:${result.scene?.id}` : "none",
    latencyMs: result.latencyMs,
    validatorErrors: result.errors,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
  });
  return { scene: result.scene, source: result.source, note: result.note };
}
