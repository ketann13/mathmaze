/**
 * Caption placeholders. A caption says "{exp.steps}" and the player fills in the block's
 * own readout at the END of that beat's actions, so no computed number is ever written
 * by the LLM (or by hand).
 */
import { getBlock } from "@/blocks/registry";
import { defaultParams, type Readouts } from "@/blocks/types";
import { paramsAtBeatStart } from "@/engine/player/timeline";
import type { Scene } from "./schema";

/** `{name}`: letters, digits, dots, underscores and + (x0+h). */
const PLACEHOLDER = /\{([A-Za-z0-9_.+]+)\}/g;

/** Names used in a text, in order, with repeats. */
export function placeholderNames(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER)].map((m) => m[1]);
}

/** Replace every known `{name}`; unknown ones stay as written (the validator rejects them). */
export function fillPlaceholders(text: string, readouts: Readouts): string {
  return text.replace(PLACEHOLDER, (whole, name: string) =>
    Object.hasOwn(readouts, name) ? readouts[name] : whole,
  );
}

/** Text with placeholders removed, for checks that look at what the author wrote by hand. */
export function withoutPlaceholders(text: string): string {
  return text.replace(PLACEHOLDER, " ");
}

/**
 * Numbers a text states, in order. Not counted: formula bases and exponents ("2ⁿ", "10²",
 * "x^3"), and digits glued to a letter ("log2", "x1"). Reads "50,000" as 50000 and "−1" as -1.
 */
export function literalNumbers(text: string): number[] {
  const cleaned = text
    .replace(/−/g, "-")
    .replace(/\d+(?:\.\d+)?(?=[ⁿ⁰¹²³⁴⁵⁶⁷⁸⁹])/g, " ")
    .replace(/\^\s*\(?-?\d+(?:\.\d+)?/g, "^ ")
    .replace(/(?<=[\p{L}_])\d+(?:\.\d+)?/gu, "");
  return [...cleaned.matchAll(/-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?/g)].map((m) =>
    Number(m[0].replace(/,/g, "")),
  );
}

/** The block's readouts once beat `index` has finished (the values its caption talks about). */
export function readoutsAfterBeat(scene: Scene, index: number): Readouts {
  const block = getBlock(scene.block.type);
  if (!block) return {};
  const defaults = defaultParams(block.params(scene.block.props));
  return block.readouts(scene.block.props, paramsAtBeatStart(scene.beats, defaults, index + 1));
}

/** Every caption with its placeholders filled in. */
export function filledCaptions(scene: Scene): string[] {
  return scene.beats.map((beat, i) => fillPlaceholders(beat.caption, readoutsAfterBeat(scene, i)));
}
