/**
 * Storage and rate limits behind two small interfaces. Swap to a real store
 * (Supabase/Redis) before public launch: only this folder changes.
 */
import { FileSceneStore } from "./file";
import { MemoryRateLimiter } from "./rateLimit";
import type { RateLimiter, SceneStore } from "./types";

export { normalizeQuestion } from "./normalize";
export { hashIp } from "./rateLimit";
export type { GenerationLogEntry, RateLimiter, SceneSource, SceneStore, StoredScene } from "./types";

/** One instance per server process (kept on globalThis so dev reloads don't reset it). */
const g = globalThis as typeof globalThis & { __sceneStore?: SceneStore; __rateLimiter?: RateLimiter };

export function getSceneStore(): SceneStore {
  return (g.__sceneStore ??= new FileSceneStore());
}

export function getRateLimiter(): RateLimiter {
  return (g.__rateLimiter ??= new MemoryRateLimiter());
}
