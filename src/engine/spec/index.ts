/**
 * Scene spec: the Zod schema for the JSON an LLM produces, plus the validator.
 * The spec picks a block, its params, captions and the prediction question.
 * It never contains computed maths or rendering code.
 */
export * from "./schema";
export { validateScene, type ValidationResult } from "./validate";
export {
  fillPlaceholders,
  filledCaptions,
  literalNumbers,
  placeholderNames,
  readoutsAfterBeat,
} from "./placeholders";
