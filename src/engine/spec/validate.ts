import type { z } from "zod";
import { getBlock } from "@/blocks/registry";
import { defaultParams, type ParamMeta } from "@/blocks/types";
import { paramsAtBeatStart } from "@/engine/player/timeline";
import { literalNumbers, placeholderNames, readoutsAfterBeat, withoutPlaceholders } from "./placeholders";
import { sceneSchema, type Scene } from "./schema";

export type ValidationResult = { ok: true; scene: Scene } | { ok: false; errors: string[] };

const COUNTED: Record<string, string> = { beats: "beat", actions: "action", options: "option" };

/** ["beats", 1, "actions", 0, "to"] → "beat 2, action 1, to"; ["block", "props", "nMax"] → "block.props.nMax" */
function pathLabel(path: PropertyKey[]): string {
  let out = "";
  let afterCounted = false;
  for (let i = 0; i < path.length; i++) {
    const seg = path[i];
    const next = path[i + 1];
    if (typeof seg === "string" && COUNTED[seg] && typeof next === "number") {
      out += `${out ? ", " : ""}${COUNTED[seg]} ${next + 1}`;
      afterCounted = true;
      i++;
    } else {
      out += out ? `${afterCounted ? ", " : "."}${String(seg)}` : String(seg);
      afterCounted = false;
    }
  }
  return out || "scene";
}

function formatIssue(issue: z.core.$ZodIssue): string {
  return `${pathLabel(issue.path)}: ${issue.message}`;
}

const fmtNum = (v: number) => String(v).replace("-", "−");

/** Props that describe the view or a control's range, not the example being taught. */
const VIEW_PROPS = new Set(["xRange", "yRange", "grid", "min", "max", "step", "nMax"]);

/** Every number the props give as part of the example: a fraction's 3 and 4, the odds' 1 and 6. */
function givenInProps(node: unknown): number[] {
  if (typeof node === "number") return [node];
  if (!node || typeof node !== "object") return [];
  return Object.entries(node).flatMap(([key, value]) => (VIEW_PROPS.has(key) ? [] : givenInProps(value)));
}

/**
 * Captions: every `{name}` must be a readout of this block, and a number written out by
 * hand must be GIVEN, not computed: a param's value before or after this beat, or a number
 * in the props or the scene's own formula (0.1 may be said as 10%). Anything computed has to come from a
 * placeholder, so it can't be wrong.
 */
function captionErrors(scene: Scene): string[] {
  const block = getBlock(scene.block.type);
  if (!block) return [];
  const errors: string[] = [];
  // Names depend only on props, so the readouts after any beat list them all.
  const valid = Object.keys(readoutsAfterBeat(scene, 0));
  const validList = valid.map((n) => `{${n}}`).join(", ");

  // The scene's own formula ("1/x") is a name for the curve, not a computed number.
  const formulas = block
    .params(scene.block.props)
    .flatMap((p) => (p.kind === "expression" && /[a-z]/i.test(p.default) ? [p.default] : []));

  const given = [...(block.given ?? []), ...givenInProps(scene.block.props), ...formulas.flatMap(literalNumbers)];
  const defaults = defaultParams(block.params(scene.block.props));

  scene.beats.forEach((beat, b) => {
    const where = `beat ${b + 1}, caption`;
    for (const name of new Set(placeholderNames(beat.caption))) {
      if (!valid.includes(name)) {
        errors.push(`${where}: unknown placeholder {${name}} on ${scene.block.type}; valid: ${validList}`);
      }
    }
    const handWritten = withoutPlaceholders(beat.caption);
    if (/[{}]/.test(handWritten)) {
      errors.push(`${where}: a { or } that is not a placeholder; placeholders look like {name}, valid: ${validList}`);
    }

    const values = [b, b + 1].flatMap((n) =>
      Object.entries(paramsAtBeatStart(scene.beats, defaults, n)).filter(([, v]) => typeof v === "number"),
    ) as [string, number][];
    const prose = formulas.reduce((text, f) => text.replaceAll(f, " "), handWritten);
    for (const n of new Set(literalNumbers(prose))) {
      if ([...given, ...values.map(([, v]) => v)].some((g) => Math.abs(g - n) < 1e-9 || (prose.includes(`${n}%`) && Math.abs(100 * g - n) < 1e-9))) continue;
      // The usual slip is writing out a value we compute: point at its placeholder.
      const same = Object.entries(readoutsAfterBeat(scene, b))
        .filter(([, v]) => {
          const shown = literalNumbers(v);
          return shown.length === 1 && Math.abs(shown[0] - n) < 1e-9;
        })
        .map(([name]) => `{${name}}`)
        .slice(0, 4);
      const hint = same.length ? `Here ${fmtNum(n)} is the value of ${same.join(" or ")}: write the one you mean instead. ` : "";
      const now = values.slice(values.length / 2).map(([id, v]) => `${id} = ${fmtNum(v)}`).join(", ");
      errors.push(
        `${where}: writes the number ${fmtNum(n)}, but a caption may only write out given numbers (from the props, or a param's value: now ${now}). ` +
          hint +
          `Use a placeholder for anything computed, or reword without the number; valid: ${validList}`,
      );
    }
  });

  const { question, options, ifRight, ifWrong } = scene.predict;
  for (const [field, text] of [["question", question], ["ifRight", ifRight], ["ifWrong", ifWrong], ...options.map((o, i) => [`option ${i + 1}`, o])]) {
    if (placeholderNames(text).length) {
      errors.push(`predict.${field}: placeholders only work in beat captions; write the value out here`);
    }
  }
  return errors;
}

/** Checks Zod cannot do alone: everything that depends on the chosen block. */
function semanticErrors(scene: Scene): string[] {
  const errors: string[] = [];
  const type = scene.block.type;
  const block = getBlock(type);
  if (!block) return [`block.type: unknown block '${type}'`];

  const params = block.params(scene.block.props);
  const targets = block.targets(scene.block.props);
  const paramIds = params.map((p) => p.id).join(", ");
  const targetIds = targets.map((t) => t.id).join(", ");

  const { options, correctIndex } = scene.predict;
  if (correctIndex >= options.length) {
    errors.push(
      `predict.correctIndex is ${correctIndex}, but there are only ${options.length} options (use 0 to ${options.length - 1})`,
    );
  }

  scene.beats.forEach((beat, b) => {
    beat.actions.forEach((action, a) => {
      const where = `beat ${b + 1}, action ${a + 1}`;
      if (action.kind === "highlight") {
        if (!targets.some((t) => t.id === action.target)) {
          errors.push(
            `${where}: highlight target '${action.target}' is not on this ${type}; valid: ${targetIds || "(none)"}`,
          );
        }
        return;
      }
      const meta = params.find((p) => p.id === action.param);
      if (!meta) {
        errors.push(`${where}: param '${action.param}' does not exist on ${type}; valid: ${paramIds}`);
        return;
      }
      if (meta.kind === "expression") {
        errors.push(`${where}: param '${meta.id}' is a typed expression; beats can't change it`);
        return;
      }
      if (meta.kind === "boolean") {
        if (typeof action.to !== "boolean") {
          errors.push(`${where}: param '${meta.id}' is true/false, got ${JSON.stringify(action.to)}`);
        }
        return;
      }
      if (typeof action.to !== "number") {
        errors.push(`${where}: param '${meta.id}' is a number, got ${JSON.stringify(action.to)}`);
        return;
      }
      if (action.to < meta.min || action.to > meta.max) {
        errors.push(
          `${where}: ${meta.id} = ${action.to} is out of range for ${type}; must be ${meta.min} to ${meta.max}`,
        );
        return;
      }
      const stepsFromMin = (action.to - meta.min) / meta.step;
      if (Math.abs(stepsFromMin - Math.round(stepsFromMin)) > 1e-9) {
        errors.push(`${where}: ${meta.id} = ${action.to} is not on its step of ${meta.step} (from ${meta.min})`);
      }
    });
  });

  errors.push(...captionErrors(scene));

  scene.freePlay.unlockedParams.forEach((id) => {
    const meta = params.find((p) => p.id === id);
    if (!meta) {
      errors.push(`freePlay.unlockedParams: param '${id}' does not exist on ${type}; valid: ${paramIds}`);
    } else if (meta.kind === "expression") {
      errors.push(
        `freePlay.unlockedParams: '${id}' is a typed expression; remove it and set freePlay.allowCustomExpression to true instead`,
      );
    }
  });

  if (scene.freePlay.allowCustomExpression && !params.some((p) => p.kind === "expression")) {
    errors.push(`freePlay.allowCustomExpression: ${type} has no expression to type; set it to false`);
  }

  errors.push(...lessonErrors(scene, params));
  return errors;
}

const sameText = (a: string) => a.toLowerCase().replace(/\s+/g, " ").trim();

/**
 * Lesson-shape rules: things that make a scene pointless even when every value is legal.
 * A beat that "moves" a param to the value it already has shows nothing (signaling);
 * a scene that never moves anything is a still picture; free play needs something to touch;
 * duplicate options make the guess meaningless.
 */
function lessonErrors(scene: Scene, params: ParamMeta[]): string[] {
  const errors: string[] = [];

  const seen = new Map<string, number>();
  scene.predict.options.forEach((o, i) => {
    const first = seen.get(sameText(o));
    if (first !== undefined) errors.push(`predict.options: option ${i + 1} repeats option ${first + 1} ('${o}')`);
    else seen.set(sameText(o), i);
  });

  const current = defaultParams(params);
  let moves = 0;
  scene.beats.forEach((beat, b) => {
    beat.actions.forEach((action, a) => {
      if (action.kind !== "setParam") return;
      const meta = params.find((p) => p.id === action.param);
      if (!meta || meta.kind === "expression") return; // already reported
      if (current[action.param] === action.to) {
        errors.push(
          `beat ${b + 1}, action ${a + 1}: ${action.param} is already ${String(action.to)} at this point, so nothing moves; set a different value or drop the action`,
        );
      } else {
        moves++;
      }
      current[action.param] = action.to;
    });
  });
  if (moves === 0) {
    errors.push("beats: no beat ever changes a param, so nothing moves; at least one beat needs a setParam");
  }

  if (scene.freePlay.unlockedParams.length === 0 && !scene.freePlay.allowCustomExpression) {
    errors.push("freePlay.unlockedParams: unlock at least one param so the student can try it themselves");
  }

  const challenge = scene.freePlay.challenge;
  if (challenge && /[{}]/.test(challenge)) {
    errors.push("freePlay.challenge: no {placeholders} here (values change in free play); write a task in words");
  }
  return errors;
}

/**
 * Validate a scene spec (object or JSON string). Errors are specific, plain sentences,
 * written to be fed back to the LLM on retry.
 */
export function validateScene(json: unknown): ValidationResult {
  let input = json;
  if (typeof json === "string") {
    try {
      input = JSON.parse(json);
    } catch (err) {
      return { ok: false, errors: [`scene is not valid JSON: ${(err as Error).message}`] };
    }
  }

  const parsed = sceneSchema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: parsed.error.issues.map(formatIssue) };

  const errors = semanticErrors(parsed.data);
  return errors.length ? { ok: false, errors } : { ok: true, scene: parsed.data };
}
