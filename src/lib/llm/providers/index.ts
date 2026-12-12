import { LLM_PROVIDER } from "@/config";
import { GeminiProvider } from "./gemini";
import type { LLMProvider } from "./types";

export type { LLMProvider, ProviderInput, ProviderResult, ProviderUsage } from "./types";

let provider: LLMProvider | null = null;

/** The provider named by LLM_PROVIDER in src/config.ts, made once per process. */
export function getProvider(): LLMProvider {
  if (provider) return provider;
  switch (LLM_PROVIDER) {
    case "gemini":
      provider = new GeminiProvider();
      break;
    // TODO(anthropic): add providers/anthropic.ts (an LLMProvider using tool_choice "any"
    // with the same two tools), add "anthropic" to LLM_PROVIDER, and a case here.
    default:
      throw new Error(`Unknown LLM_PROVIDER '${String(LLM_PROVIDER)}'`);
  }
  return provider;
}
