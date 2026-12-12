import type { Scene } from "@/engine/spec";

/** Where a stored scene came from. Only validated LLM scenes are stored today. */
export type SceneSource = "llm" | "handmade";

export type StoredScene = {
  normalizedQ: string;
  /** The first wording that produced it. */
  question: string;
  spec: Scene;
  source: SceneSource;
  hits: number;
  createdAt: string;
};

export type GenerationLogEntry = {
  at: string;
  normalizedQ: string;
  provider: string;
  model: string;
  outcome: string;
  /** What was shown: llm:<block>, matcher:<scene id>, none, cache. */
  shown: string;
  latencyMs: number;
  validatorErrors: string[][];
  inputTokens: number;
  outputTokens: number;
  /** "ip" or "daily" when a cap stopped the LLM call. */
  limited?: "ip" | "daily";
};

/**
 * Scenes by normalized question. FileSceneStore today; swap for Supabase/Redis before
 * public launch (only src/lib/store changes).
 */
export interface SceneStore {
  get(normalizedQ: string): Promise<StoredScene | null>;
  put(normalizedQ: string, question: string, spec: Scene, source: SceneSource): Promise<void>;
  incrementHits(normalizedQ: string): Promise<void>;
  logGeneration(entry: GenerationLogEntry): Promise<void>;
}

export interface RateLimiter {
  /** Counts one generation if allowed. `ipHash` is a hash, never a raw IP. */
  check(ipHash: string): Promise<{ allowed: boolean; reason?: "ip" | "daily" }>;
}
