import { expect, test } from "vitest";
import { hashIp, MemoryRateLimiter } from "./rateLimit";

test("per-IP hourly cap, then the daily cap", async () => {
  let now = Date.UTC(2026, 11, 12, 10);
  const limiter = new MemoryRateLimiter(2, 3, () => now);
  const a = hashIp("1.2.3.4");
  const b = hashIp("5.6.7.8");
  expect(a).not.toContain("1.2.3.4");
  expect(await limiter.check(a)).toEqual({ allowed: true });
  expect(await limiter.check(a)).toEqual({ allowed: true });
  expect(await limiter.check(a)).toEqual({ allowed: false, reason: "ip" });
  expect(await limiter.check(b)).toEqual({ allowed: true });
  expect(await limiter.check(b)).toEqual({ allowed: false, reason: "daily" });
  now += 3_600_001; // an hour later, same day: the day is still used up
  expect(await limiter.check(a)).toEqual({ allowed: false, reason: "daily" });
  now = Date.UTC(2026, 11, 13, 0, 1); // next day
  expect(await limiter.check(a)).toEqual({ allowed: true });
});
