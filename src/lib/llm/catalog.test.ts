import { expect, test } from "vitest";
import { BLOCK_TYPES } from "@/blocks/registry";
import { buildCatalog, catalogText, sceneJsonSchema } from "./catalog";
import { simplifySchema } from "./providers/schema";
import { systemPrompt } from "./prompt";

test("the catalog has every registered block, with readouts and limits", () => {
  const catalog = buildCatalog();
  expect(catalog.map((c) => c.name)).toEqual(BLOCK_TYPES);
  for (const c of catalog) {
    expect(c.goodFor).toMatch(/^Good for: /);
    expect(c.notFor).toMatch(/^Not for: /);
    expect(c.params.length).toBeGreaterThan(0);
    expect(c.readouts.length).toBeGreaterThan(0);
    expect((c.propsSchema as { type: string }).type).toBe("object");
  }
  expect(catalogText()).toContain("{secant.slope}");
});

test("the system prompt has the rules, catalog and every example", () => {
  const p = systemPrompt();
  expect(p).toContain("cannot_visualize");
  expect(p).toContain("placeholder");
  for (const id of ["linear-vs-exponential", "merge-vs-bubble-sort", "what-is-a-derivative", "adding-vectors", "unit-circle-and-sine"]) {
    expect(p).toContain(`"id":"${id}"`);
  }
});

test("the schema sent to the provider has no oneOf, const or prefixItems", () => {
  const text = JSON.stringify(simplifySchema(sceneJsonSchema()));
  expect(text).not.toMatch(/"oneOf"|"const"|"prefixItems"|"\$schema"|"propertyNames"/);
  expect(text).toContain('"anyOf"');
  // Gemini refuses the schema with these in ("too many states for serving").
  expect(text).not.toMatch(/"(min|max)(Items|Length)":\d/);
});

test("records keep their value schema; booleans and patterns are dropped", () => {
  const out = simplifySchema({
    type: "object",
    additionalProperties: false,
    properties: { c: { type: "object", propertyNames: { pattern: "^a" }, additionalProperties: { type: "number" } } },
  });
  expect(out).toEqual({ type: "object", properties: { c: { type: "object", additionalProperties: { type: "number" } } } });
});

test("the scene schema tells the model about placeholders and the challenge", () => {
  const text = JSON.stringify(sceneJsonSchema());
  expect(text).toContain("{readout} placeholders");
  expect(text).toContain('"challenge"');
});
