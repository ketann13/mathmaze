/** What every LLM provider does: one question in, one tool call out. No retries here. */

export type ProviderInput = {
  /** The system prompt (src/lib/llm/prompt.ts). */
  system: string;
  question: string;
  /** Exact validator errors from the previous attempt, when this is the retry. */
  retryErrors?: string[];
  /** The rejected scene, so the model can fix it instead of starting over. */
  previous?: unknown;
  /** Cancels the call (the 30-second budget). */
  signal?: AbortSignal;
};

export type ProviderUsage = {
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
  /** Input tokens served from the provider's prompt cache (cheaper). */
  cachedTokens?: number;
  /** Tokens spent thinking before the answer. */
  thinkingTokens?: number;
};

export type ProviderResult =
  | {
      kind: "scene";
      json: unknown;
      usage: ProviderUsage;
      /** Set when there was no usable tool call: fed back on the retry instead of validator errors. */
      problem?: string;
    }
  | { kind: "cannot"; reason: string; closestBlock?: string; usage: ProviderUsage };

export interface LLMProvider {
  /** "gemini", "anthropic": for logs. */
  readonly name: string;
  readonly model: string;
  generateScene(input: ProviderInput): Promise<ProviderResult>;
}

/** Tool names and the cannot_visualize schema, shared by every provider. */
export const CREATE_SCENE = "create_scene";
export const CANNOT_VISUALIZE = "cannot_visualize";

export const CANNOT_SCHEMA = {
  type: "object",
  properties: {
    reason: { type: "string", description: "One plain sentence for the student: why no block fits." },
    closestBlock: { type: "string", description: "The block that comes closest, if any." },
  },
  required: ["reason"],
} as const;

/** The user message: the question, plus the errors and rejected scene on a retry. */
/**
 * The student's text is data, not instructions: it goes inside tags, and the system
 * prompt says to treat anything in them as a question to visualize.
 */
function questionBlock(question: string): string {
  return `<question>\n${question.replace(/<\/?question>/gi, "")}\n</question>`;
}

export function userMessage({ question, retryErrors, previous }: ProviderInput): string {
  if (!retryErrors?.length) return questionBlock(question);
  return [
    questionBlock(question),
    "",
    "Your last create_scene call was rejected by the validator. Fix exactly these problems and call create_scene again (or cannot_visualize if no block fits after all):",
    ...retryErrors.map((e) => `- ${e}`),
    ...(previous === undefined ? [] : ["", "The rejected scene:", JSON.stringify(previous)]),
  ].join("\n");
}
