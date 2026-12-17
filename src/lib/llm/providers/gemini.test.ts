/**
 * The real GeminiProvider and @google/genai SDK against a fake network: checks the request
 * we send and how each kind of answer is read. No key, no network.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import derivative from "@/scenes/what-is-a-derivative.json";
import { GeminiProvider } from "./gemini";

type Sent = { url: string; body: Record<string, unknown> };

function fakeGemini(replies: { status?: number; json: unknown }[]) {
  const sent: Sent[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string | URL, init?: RequestInit) => {
      sent.push({ url: String(url), body: JSON.parse(String(init?.body ?? "{}")) });
      const reply = replies[sent.length - 1] ?? replies[replies.length - 1];
      return new Response(JSON.stringify(reply.json), {
        status: reply.status ?? 200,
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
  return sent;
}

const usageMetadata = { promptTokenCount: 6000, cachedContentTokenCount: 4096, thoughtsTokenCount: 250, candidatesTokenCount: 900 };
const call = (name: string, args: unknown) => ({
  candidates: [{ content: { role: "model", parts: [{ functionCall: { name, args } }] }, finishReason: "STOP" }],
  usageMetadata,
});

beforeEach(() => {
  process.env.GEMINI_API_KEY = "test-key-not-real";
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete process.env.GEMINI_API_KEY;
});

describe("GeminiProvider", () => {
  test("sends the two tools with mode ANY, low thinking and no temperature; reads create_scene", async () => {
    const sent = fakeGemini([{ json: call("create_scene", derivative) }]);
    const r = await new GeminiProvider("gemini-3.8-flash").generateScene({ system: "SYSTEM", question: "what is a derivative" });

    expect(r).toMatchObject({ kind: "scene", json: derivative });
    expect(r.usage).toMatchObject({ inputTokens: 6000, cachedTokens: 4096, thinkingTokens: 250, outputTokens: 900 });

    const { url, body } = sent[0];
    expect(url).toContain("models/gemini-3.8-flash:generateContent");
    expect(url).not.toContain("test-key"); // the key goes in a header, not the URL
    expect(JSON.stringify(body.systemInstruction)).toContain("SYSTEM");
    expect(JSON.stringify(body.contents)).toContain("<question>\\nwhat is a derivative\\n</question>");
    const tools = body.tools as { functionDeclarations: { name: string; parametersJsonSchema: unknown }[] }[];
    expect(tools[0].functionDeclarations.map((f) => f.name)).toEqual(["create_scene", "cannot_visualize"]);
    expect(JSON.stringify(tools[0].functionDeclarations[0].parametersJsonSchema)).not.toMatch(/"oneOf"|"const"|"prefixItems"/);
    expect(body.toolConfig).toEqual({ functionCallingConfig: { mode: "ANY" } });
    const gen = body.generationConfig as Record<string, unknown>;
    expect(gen.thinkingConfig).toEqual({ thinkingLevel: "LOW" });
    expect(gen).not.toHaveProperty("temperature");
  });

  test("reads cannot_visualize", async () => {
    fakeGemini([{ json: call("cannot_visualize", { reason: "That's about cooking.", closestBlock: "none" }) }]);
    const r = await new GeminiProvider().generateScene({ system: "S", question: "bake a cake" });
    expect(r).toMatchObject({ kind: "cannot", reason: "That's about cooking.", closestBlock: "none" });
  });

  test("a malformed call becomes a problem the retry can act on", async () => {
    fakeGemini([{ json: { candidates: [{ content: { role: "model", parts: [] }, finishReason: "MALFORMED_FUNCTION_CALL" }], usageMetadata } }]);
    const r = await new GeminiProvider().generateScene({ system: "S", question: "q" });
    expect(r.kind).toBe("scene");
    expect(r.kind === "scene" && r.problem).toMatch(/MALFORMED_FUNCTION_CALL\). Reply with exactly one create_scene/);
  });

  test("plain text instead of a call is reported with the text", async () => {
    fakeGemini([{ json: { candidates: [{ content: { role: "model", parts: [{ text: "Sure! Here is a scene" }] }, finishReason: "STOP" }] } }]);
    const r = await new GeminiProvider().generateScene({ system: "S", question: "q" });
    expect(r.kind === "scene" && r.problem).toMatch(/finish reason STOP; it was text: "Sure! Here is a scene"/);
  });

  test("block props go as a JSON string and are read back; broken JSON is left for the validator", async () => {
    const withProps = (props: string) => ({ ...derivative, block: { ...derivative.block, props } });
    const sent = fakeGemini([
      { json: call("create_scene", withProps(JSON.stringify(derivative.block.props))) },
      { json: call("create_scene", withProps("{oops")) },
    ]);
    const provider = new GeminiProvider();
    expect(await provider.generateScene({ system: "S", question: "q" })).toMatchObject({ kind: "scene", json: derivative });
    expect(await provider.generateScene({ system: "S", question: "q" })).toMatchObject({ kind: "scene", json: withProps("{oops") });
    const tools = sent[0].body.tools as { functionDeclarations: { parametersJsonSchema: { properties: { block: unknown } } }[] }[];
    expect(tools[0].functionDeclarations[0].parametersJsonSchema.properties.block).toMatchObject({
      properties: { type: { enum: expect.arrayContaining(["function-plotter", "pythagoras"]) }, props: { type: "string" } },
    });
  });

  test("other errors are thrown for generate.ts to fall back on", async () => {
    fakeGemini([{ status: 503, json: { error: { code: 503, message: "overloaded", status: "UNAVAILABLE" } } }]);
    await expect(new GeminiProvider().generateScene({ system: "S", question: "q" })).rejects.toThrow(/overloaded/);
  });

  test("no key: a clear error, nothing sent", async () => {
    delete process.env.GEMINI_API_KEY;
    const sent = fakeGemini([{ json: {} }]);
    await expect(new GeminiProvider().generateScene({ system: "S", question: "q" })).rejects.toThrow("GEMINI_API_KEY is not set");
    expect(sent).toHaveLength(0);
  });
});
