/**
 * Small, safe clean-ups on a scene the LLM wrote, before it is validated. Only things that
 * can't change what the lesson says: a "move" to the value a param already has shows
 * nothing, so it is dropped when the beat still does something else. Everything else is
 * the validator's job.
 */
import { getBlock } from "@/blocks/registry";
import { defaultParams, type ParamValues } from "@/blocks/types";

type Action = { kind?: unknown; param?: unknown; to?: unknown };

export function repairScene(json: unknown): unknown {
  const scene = json as { block?: { type?: unknown; props?: unknown }; beats?: { actions?: Action[] }[] } | null;
  const block = getBlock(String(scene?.block?.type));
  const props = block?.propsSchema.safeParse(scene?.block?.props);
  if (!scene || !block || !props?.success || !Array.isArray(scene.beats)) return json;

  const current: ParamValues = defaultParams(block.params(props.data));
  const beats = scene.beats.map((beat) => {
    if (!Array.isArray(beat?.actions)) return beat;
    const kept = beat.actions.filter((a) => {
      if (a?.kind !== "setParam" || typeof a.param !== "string") return true;
      if (current[a.param] === a.to) return false;
      current[a.param] = a.to as number | boolean;
      return true;
    });
    return kept.length ? { ...beat, actions: kept } : beat;
  });
  return { ...scene, beats };
}
