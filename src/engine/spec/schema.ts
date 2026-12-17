import { z } from "zod";
import { blockSpecSchema } from "@/blocks/registry";

const caption = z.string().trim().min(1).max(200);

/*
 * Descriptions below travel in the JSON Schema the LLM sees (Gemini's docs: "Use the
 * description field to guide the model"). Keep them short and true to the validator.
 */

export const setParamActionSchema = z.object({
  kind: z.literal("setParam"),
  param: z.string().min(1).describe("a param id of the chosen block"),
  to: z.union([z.number(), z.boolean()]).describe("target value: inside the param's range and on its step, or true/false"),
  /** Tween length. Ignored for booleans and under reduced motion. Default 1200. */
  durationMs: z.number().int().min(0).max(10_000).optional().describe("tween length; 1000–2000 reads well"),
});

export const highlightActionSchema = z.object({
  kind: z.literal("highlight"),
  /** An id from the block's targets(props). Lasts until the beat ends. */
  target: z.string().min(1).describe("a highlight target of the chosen block"),
});

export const actionSchema = z.discriminatedUnion("kind", [setParamActionSchema, highlightActionSchema]);

export const beatSchema = z.object({
  caption: caption.describe(
    "one idea, plain words, what to look at. Computed numbers ONLY as {readout} placeholders; given numbers (a param value, a number in the props) may be written out",
  ),
  actions: z
    .array(actionSchema)
    .min(1, "a beat needs at least one action: move a param or highlight what the caption talks about")
    .max(8)
    .describe("run in order; every beat moves or points at something"),
});

export const predictSchema = z.object({
  question: z.string().trim().min(1).max(160).describe("asked before anything moves; the beats must show the answer"),
  options: z
    .array(z.string().trim().min(1).max(80))
    .min(2)
    .max(4)
    .describe("2–4 short options; one is the tempting wrong answer most students would pick"),
  correctIndex: z.number().int().min(0).describe("index of the right option, from 0"),
  ifRight: caption.describe("1–2 short sentences after a right guess"),
  ifWrong: caption.describe("1–2 short sentences after a wrong guess; name the trap kindly, don't give the whole answer away"),
});

export const sceneSchema = z.object({
  version: z.literal(1),
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "id must be a kebab-case slug like 'linear-vs-exponential'"),
  title: z.string().trim().min(1).max(80),
  level: z.enum(["school", "highschool", "college"]),
  block: blockSpecSchema,
  predict: predictSchema,
  beats: z.array(beatSchema).min(2).max(6),
  freePlay: z.object({
    unlockedParams: z.array(z.string().min(1)).describe("param ids the student controls afterwards"),
    allowCustomExpression: z.boolean().default(false).describe("true only for a block with a typed formula"),
    /**
     * A small task for free play, so the student uses the idea instead of just watching
     * (the "explain" step after predict → observe). Shown above the controls.
     */
    challenge: z
      .string()
      .trim()
      .min(1)
      .max(140)
      .optional()
      .describe("a small task with the unlocked controls, e.g. 'Drag x₀ until the tangent is flat. Where is it?'"),
  }),
});

export type Scene = z.infer<typeof sceneSchema>;
/** Scene as written (before Zod defaults are applied). */
export type SceneInput = z.input<typeof sceneSchema>;
export type Beat = z.infer<typeof beatSchema>;
export type Action = z.infer<typeof actionSchema>;
export type SetParamAction = z.infer<typeof setParamActionSchema>;
