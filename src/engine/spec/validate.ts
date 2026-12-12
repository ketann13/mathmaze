import type { z } from "zod";
import { getBlock } from "@/blocks/registry";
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
