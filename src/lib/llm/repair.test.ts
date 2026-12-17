import { expect, test } from "vitest";
import dot from "@/scenes/dot-product.json";
import { validateScene } from "@/engine/spec";
import { repairScene } from "./repair";

test("a move to the value a param already has is dropped when the beat does something else", () => {
  const s = structuredClone(dot) as { beats: { actions: object[] }[] };
  s.beats[1].actions.push({ kind: "setParam", param: "showShadow", to: true });
  expect(validateScene(s).ok).toBe(false);
  expect(repairScene(s)).toEqual(dot);
});

test("a beat left with nothing, a valid scene and junk are all returned as they were", () => {
  const s = structuredClone(dot) as { beats: { actions: object[] }[] };
  s.beats[1].actions = [{ kind: "setParam", param: "showShadow", to: true }];
  expect(repairScene(s)).toEqual(s);
  expect(repairScene(dot)).toEqual(dot);
  for (const junk of [null, 5, {}, { block: { type: "nope" }, beats: [] }]) expect(repairScene(junk)).toEqual(junk);
});
