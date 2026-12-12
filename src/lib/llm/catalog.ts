/**
 * The block catalog the LLM reads. Generated from the registry and the block definitions,
 * never written by hand: adding a block adds it here.
 */
import { z } from "zod";
import { BLOCKS, type BlockType } from "@/blocks/registry";
import type { AnyBlockDefinition, ParamMeta } from "@/blocks/types";
import { sceneSchema } from "@/engine/spec";
import { HANDMADE_SCENES } from "@/scenes";

export type CatalogEntry = {
  name: string;
  purpose: string;
  goodFor: string;
  notFor: string;
  /** JSON Schema of `block.props`. Refinements (min < max, valid formula) are checked by the validator. */
  propsSchema: unknown;
  /** Params with ranges and steps, for the example props (ranges from props follow your props). */
  params: string[];
  /** Highlight targets, for the example props. */
  targets: string[];
  /** Placeholder names with one-line descriptions. */
  readouts: { name: string; description: string }[];
  /** The props of a handmade scene using this block, so params/targets have something concrete to show. */
  exampleProps: unknown;
};

function jsonSchema(schema: z.ZodType): Record<string, unknown> {
  const s = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as Record<string, unknown>;
  delete s.$schema;
  return s;
}

function describeParam(m: ParamMeta): string {
  if (m.kind === "number") return `${m.id} (number ${m.min} to ${m.max}, step ${m.step}) — ${m.label}`;
  if (m.kind === "boolean") return `${m.id} (true/false) — ${m.label}`;
  return `${m.id} (typed formula in ${m.variable}; beats can't set it, free play only with allowCustomExpression) — ${m.label}`;
}

function exampleProps(type: string): unknown {
  const entry = HANDMADE_SCENES.find((h) => (h.spec as { block: { type: string } }).block.type === type);
  if (!entry) throw new Error(`catalog: block '${type}' has no handmade scene to take example props from`);
  // The handmade JSON may leave out props that have defaults: parse to fill them in.
  return (BLOCKS[type as BlockType] as AnyBlockDefinition).propsSchema.parse(
    (entry.spec as { block: { props: unknown } }).block.props,
  );
}

export function buildCatalog(): CatalogEntry[] {
  return (Object.entries(BLOCKS) as [string, AnyBlockDefinition][]).map(([type, def]) => {
    const props = exampleProps(type);
    return {
      name: type,
      purpose: def.purpose,
      goodFor: def.goodFor,
      notFor: def.notFor,
      propsSchema: jsonSchema(def.propsSchema),
      params: def.params(props).map(describeParam),
      targets: def.targets(props).map((t) => `${t.id} — ${t.label}`),
      readouts: Object.entries(def.readoutInfo).map(([name, description]) => ({ name, description })),
      exampleProps: props,
    };
  });
}

/** The catalog as plain text for the system prompt. */
export function catalogText(entries = buildCatalog()): string {
  return entries
    .map((e) =>
      [
        `### ${e.name}`,
        e.purpose,
        e.goodFor,
        e.notFor,
        `props (JSON Schema): ${JSON.stringify(e.propsSchema)}`,
        `params (for example props ${JSON.stringify(e.exampleProps)}):`,
        ...e.params.map((p) => `- ${p}`),
        "highlight targets (for those props):",
        ...e.targets.map((t) => `- ${t}`),
        "readouts (caption placeholders):",
        ...e.readouts.map((r) => `- {${r.name}} — ${r.description}`),
      ].join("\n"),
    )
    .join("\n\n");
}

/** JSON Schema of the whole scene spec (the create_scene tool's parameters). */
export function sceneJsonSchema(): Record<string, unknown> {
  return jsonSchema(sceneSchema);
}
