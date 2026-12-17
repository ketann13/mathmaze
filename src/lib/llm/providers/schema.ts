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
/**
 * Length limits multiply the states Gemini must track: with 11 blocks it refuses the schema
 * ("too many states for serving"). The prompt states them in words and validateScene enforces them.
 */
const LENGTHS = new Set(["minItems", "maxItems", "minLength", "maxLength"]);
/** Bigger than any real bound: Zod's "safe integer" limits. */
const HUGE = 1e15;

export function simplifySchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(simplifySchema);
  if (!node || typeof node !== "object") return node;
  const out: Json = {};
  for (const [key, value] of Object.entries(node as Json)) {
    if (DROP.has(key) || (LENGTHS.has(key) && typeof value === "number")) continue;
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

/**
 * `block.props` as a string holding a JSON object, so the schema stays small however many
 * blocks there are. (A bare `object` doesn't work: Gemini then leaves the props out.)
 * Read the answer back with parseBlockProps.
 */
export function stringPropsSchema(scene: Json): Json {
  const copy = structuredClone(scene) as Json;
  const props = copy.properties as Json;
  const blocks = ((props.block as Json).anyOf ?? []) as { properties: { type: { enum: string[] } } }[];
  props.block = {
    type: "object",
    properties: {
      type: { type: "string", enum: blocks.flatMap((b) => b.properties.type.enum) },
      props: {
        type: "string",
        description: "the chosen block's props: ONE JSON object written as a string, following that block's props schema in the catalog",
      },
    },
    required: ["type", "props"],
  };
  return copy;
}

/** Turn string props back into an object. Unreadable JSON stays a string, for the validator to reject. */
export function parseBlockProps(scene: unknown): unknown {
  const block = (scene as { block?: { props?: unknown } } | null)?.block;
  if (typeof block?.props !== "string") return scene;
  try {
    return { ...(scene as Json), block: { ...block, props: JSON.parse(block.props) } };
  } catch {
    return scene;
  }
}
