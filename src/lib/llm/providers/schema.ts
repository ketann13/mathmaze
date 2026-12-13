/**
 * Make a Zod-made JSON Schema acceptable to function-calling APIs that only take a subset
 * (no oneOf, const, prefixItems, propertyNames …). Only what is SENT gets simpler:
 * validateScene still checks the full schema.
 */

type Json = Record<string, unknown>;

/**
 * Gemini's structured-output docs list: type, title, description, properties, required,
 * additionalProperties, enum, format, minimum, maximum, items, prefixItems, minItems,
 * maxItems (anyOf in examples). Not listed: oneOf, const, pattern, propertyNames.
 */
const DROP = new Set(["$schema", "propertyNames", "default", "pattern", "$id"]);
/** Bigger than any real bound: Zod's "safe integer" limits. */
const HUGE = 1e15;

export function simplifySchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(simplifySchema);
  if (!node || typeof node !== "object") return node;
  const out: Json = {};
  for (const [key, value] of Object.entries(node as Json)) {
    if (DROP.has(key)) continue;
    if (key === "oneOf") out.anyOf = simplifySchema(value);
    else if (key === "const") out.enum = [value];
    else if (key === "prefixItems" && Array.isArray(value)) {
      // [number, number] → array of numbers with exactly that many items.
      const first = value[0] as Json | undefined;
      out.items = simplifySchema(first ?? {});
    } else if (key === "items" && typeof value === "boolean") continue;
    // Keep a record's value schema ({ k: number }); a bare true/false adds nothing.
    else if (key === "additionalProperties" && typeof value === "boolean") continue;
    else if ((key === "maximum" || key === "minimum") && typeof value === "number" && Math.abs(value) > HUGE) continue;
    else if (key === "properties" && value && typeof value === "object") {
      out.properties = Object.fromEntries(Object.entries(value as Json).map(([k, v]) => [k, simplifySchema(v)]));
    } else out[key] = simplifySchema(value);
  }
  return out;
}

/** Last resort if even the simple schema is refused: `block.props` becomes any object (the prompt describes it). */
export function looseBlockSchema(scene: Json): Json {
  const copy = structuredClone(scene) as Json;
  const props = copy.properties as Json;
  props.block = {
    type: "object",
    properties: {
      type: { type: "string" },
      props: { type: "object", description: "This block's props, as the catalog describes them." },
    },
    required: ["type", "props"],
  };
  return copy;
}
