import { z } from "zod";
import { blockSpecSchema } from "@/blocks/registry";

const caption = z.string().trim().min(1).max(200);

export const setParamActionSchema = z.object({
  kind: z.literal("setParam"),
  param: z.string().min(1),
  to: z.union([z.number(), z.boolean()]),
  /** Tween length. Ignored for booleans and under reduced motion. Default 1200. */
  durationMs: z.number().int().min(0).max(10_000).optional(),
});

export const highlightActionSchema = z.object({
  kind: z.literal("highlight"),
  /** An id from the block's targets(props). Lasts until the beat ends. */
  target: z.string().min(1),
});

export const actionSchema = z.discriminatedUnion("kind", [setParamActionSchema, highlightActionSchema]);

export const beatSchema = z.object({
  caption,
  actions: z.array(actionSchema).max(8),
});

export const predictSchema = z.object({
  question: z.string().trim().min(1).max(160),
  options: z.array(z.string().trim().min(1).max(60)).min(2).max(4),
  correctIndex: z.number().int().min(0),
  ifRight: caption,
  ifWrong: caption,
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
    unlockedParams: z.array(z.string().min(1)),
    allowCustomExpression: z.boolean().default(false),
  }),
});

export type Scene = z.infer<typeof sceneSchema>;
/** Scene as written (before Zod defaults are applied). */
export type SceneInput = z.input<typeof sceneSchema>;
export type Beat = z.infer<typeof beatSchema>;
export type Action = z.infer<typeof actionSchema>;
export type SetParamAction = z.infer<typeof setParamActionSchema>;
