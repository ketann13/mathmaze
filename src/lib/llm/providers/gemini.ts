/**
 * Gemini through the official @google/genai SDK. Function calling with two tools,
 * mode ANY, so every answer is either create_scene or cannot_visualize.
 *
 * The key is read from the environment (GEMINI_API_KEY, from .env.local) and never logged.
 */
import {
  ApiError,
  FunctionCallingConfigMode,
  GoogleGenAI,
  ThinkingLevel,
  type FunctionDeclaration,
  type GenerateContentResponse,
} from "@google/genai";
import { GEMINI_MODEL, GEMINI_THINKING_LEVEL } from "@/config";
import { sceneJsonSchema } from "../catalog";
import { looseBlockSchema, simplifySchema } from "./schema";
import {
  CANNOT_SCHEMA,
  CANNOT_VISUALIZE,
  CREATE_SCENE,
  userMessage,
  type LLMProvider,
  type ProviderInput,
  type ProviderResult,
} from "./types";

/**
 * How much of the scene schema we send. Starts with the full (simplified) one; if Gemini
 * refuses it as an invalid schema we drop to loose block props for the rest of this process.
 */
type SchemaLevel = "simple" | "loose";

function declarations(level: SchemaLevel): FunctionDeclaration[] {
  const simple = simplifySchema(sceneJsonSchema()) as Record<string, unknown>;
  return [
    {
      name: CREATE_SCENE,
      description: "Build the interactive scene for the student's question. The arguments are the full scene spec.",
      parametersJsonSchema: level === "simple" ? simple : looseBlockSchema(simple),
    },
    {
      name: CANNOT_VISUALIZE,
      description:
        "Use when no block fits the question honestly, or the question is not about maths. Never force a block that doesn't fit.",
      parametersJsonSchema: CANNOT_SCHEMA,
    },
  ];
}

/** A 400 that names the schema/tools (not the content) means our schema is the problem. */
function isSchemaRejection(err: unknown): boolean {
  return (
    err instanceof ApiError &&
    err.status === 400 &&
    /schema|function_declarations|parameters|tools/i.test(err.message)
  );
}

const THINKING: Record<typeof GEMINI_THINKING_LEVEL, ThinkingLevel> = {
  low: ThinkingLevel.LOW,
  medium: ThinkingLevel.MEDIUM,
  high: ThinkingLevel.HIGH,
};

/**
 * Why a response has no usable tool call, in words the retry can act on. Gemini's docs:
 * MALFORMED_FUNCTION_CALL usually means text was written before the call.
 */
function noCallProblem(response: GenerateContentResponse): string {
  const candidate = response.candidates?.[0];
  const reason = candidate?.finishReason ?? response.promptFeedback?.blockReason ?? "no candidate";
  const text = response.text?.trim();
  if (String(reason) === "MALFORMED_FUNCTION_CALL") {
    return "Your reply was not a valid tool call (MALFORMED_FUNCTION_CALL). Reply with exactly one create_scene (or cannot_visualize) call and no text before it; arguments must be plain JSON matching the schema.";
  }
  return `Your reply had no tool call (finish reason ${String(reason)}${text ? `; it was text: "${text.slice(0, 120)}"` : ""}). Reply with exactly one create_scene or cannot_visualize call and no text.`;
}

export class GeminiProvider implements LLMProvider {
  readonly name = "gemini";
  readonly model: string;
  private client: GoogleGenAI | null = null;
  private level: SchemaLevel = "simple";

  constructor(model = GEMINI_MODEL) {
    this.model = model;
  }

  private ai(): GoogleGenAI {
    if (!this.client) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not set (add it to .env.local)");
      this.client = new GoogleGenAI({ apiKey });
    }
    return this.client;
  }

  async generateScene(input: ProviderInput): Promise<ProviderResult> {
    const started = Date.now();
    let response;
    try {
      response = await this.call(input);
    } catch (err) {
      if (this.level === "simple" && isSchemaRejection(err)) {
        console.warn(`[llm] gemini refused the scene schema (${(err as Error).message.slice(0, 200)}); sending loose block props from now on`);
        this.level = "loose";
        response = await this.call(input);
      } else {
        throw err;
      }
    }

    const meta = response.usageMetadata;
    const usage = {
      latencyMs: Date.now() - started,
      inputTokens: meta?.promptTokenCount,
      outputTokens: meta?.candidatesTokenCount,
      cachedTokens: meta?.cachedContentTokenCount,
      thinkingTokens: meta?.thoughtsTokenCount,
    };
    const call = response.functionCalls?.[0];
    if (!call) {
      // Mode ANY makes this rare; say what went wrong so the retry can fix it.
      return { kind: "scene", json: null, usage, problem: noCallProblem(response) };
    }
    if (call.name === CANNOT_VISUALIZE) {
      const args = (call.args ?? {}) as { reason?: unknown; closestBlock?: unknown };
      return {
        kind: "cannot",
        reason: typeof args.reason === "string" ? args.reason : "No block fits this question.",
        closestBlock: typeof args.closestBlock === "string" ? args.closestBlock : undefined,
        usage,
      };
    }
    return { kind: "scene", json: call.args ?? null, usage };
  }

  private call(input: ProviderInput): Promise<GenerateContentResponse> {
    return this.ai().models.generateContent({
      model: this.model,
      contents: userMessage(input),
      config: {
        systemInstruction: input.system,
        tools: [{ functionDeclarations: declarations(this.level) }],
        toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY } },
        thinkingConfig: { thinkingLevel: THINKING[GEMINI_THINKING_LEVEL] },
        // No temperature/topP/topK: ignored by Gemini 3.6+, rejected by later models.
        abortSignal: input.signal,
      },
    });
  }
}
