import { assert, test } from "vitest";
import { safeCompile, safeEvaluate } from "./safe";

test("evaluates normal maths with implicit multiplication", () => {
  assert.strictEqual(safeEvaluate("x^2 + 3x", { x: 2 }), 10);
  assert.strictEqual(safeCompile("x^2 + 3x").evaluate({ x: -1 }), -2);
});

test("blocks import() inside expressions", () => {
  assert.throws(() => safeEvaluate('import({ evil: 1 }, { override: true })'), /import is disabled/);
});

test("blocks the other dangerous functions inside expressions", () => {
  for (const expr of [
    'createUnit("foo")',
    'evaluate("1+1")',
    'parse("1+1")',
    'compile("1+1")',
    'simplify("x+x")',
    'derivative("x^2", "x")',
  ]) {
    assert.throws(() => safeEvaluate(expr), /is disabled/, expr);
  }
});

test("rejects over-long expressions", () => {
  assert.throws(() => safeEvaluate("1+".repeat(200) + "1"), /too long/);
});
