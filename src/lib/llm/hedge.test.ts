import { expect, test, vi } from "vitest";
import { hedged } from "./hedge";

const never = () => new Promise<string>(() => {});
const opts = { afterMs: 20, maxCalls: 3 };

test("a quick answer needs one call", async () => {
  const call = vi.fn(async () => "a");
  expect(await hedged(call, opts)).toBe("a");
  expect(call).toHaveBeenCalledTimes(1);
});

test("a silent call gets a backup; the first answer wins and the rest are cancelled", async () => {
  const signals: AbortSignal[] = [];
  const call = vi.fn((signal: AbortSignal) => {
    signals.push(signal);
    return signals.length === 1 ? never() : Promise.resolve("backup");
  });
  expect(await hedged(call, opts)).toBe("backup");
  expect(call).toHaveBeenCalledTimes(2);
  expect(signals[0].aborted).toBe(true);
});

test("a dropped connection is replaced at once, up to maxCalls", async () => {
  const call = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
  await expect(hedged(call, { ...opts, afterMs: 10_000 })).rejects.toThrow("fetch failed");
  expect(call).toHaveBeenCalledTimes(3);
});

test("our own mistakes are not retried", async () => {
  const call = vi.fn().mockRejectedValue(Object.assign(new Error("bad request"), { status: 400 }));
  await expect(hedged(call, opts)).rejects.toThrow("bad request");
  expect(call).toHaveBeenCalledTimes(1);
});

test("the overall budget ends it", async () => {
  await expect(hedged(never, { ...opts, signal: AbortSignal.timeout(30) })).rejects.toThrow("timed out");
});
