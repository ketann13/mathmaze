import { createHash, randomBytes } from "node:crypto";
import { DAILY_GENERATION_CAP, PER_IP_HOURLY_CAP } from "@/config";
import type { RateLimiter } from "./types";

/** Per-process salt: hashes can't be matched to IPs, nor across restarts. */
const SALT = randomBytes(16).toString("hex");

/** The only form an IP is ever kept in. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`${SALT}:${ip}`).digest("hex").slice(0, 32);
}

const HOUR = 3_600_000;

/**
 * In-memory limits: PER_IP_HOURLY_CAP per IP in any rolling hour, DAILY_GENERATION_CAP for
 * everyone per UTC day. Resets on restart and isn't shared between server instances: fine
 * for now, replace with Redis before public launch.
 */
export class MemoryRateLimiter implements RateLimiter {
  private perIp = new Map<string, number[]>();
  private day = "";
  private dayCount = 0;

  constructor(
    private ipCap = PER_IP_HOURLY_CAP,
    private dailyCap = DAILY_GENERATION_CAP,
    private now: () => number = Date.now,
  ) {}

  async check(ipHash: string): Promise<{ allowed: boolean; reason?: "ip" | "daily" }> {
    const t = this.now();
    const today = new Date(t).toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.dayCount = 0;
    }
    if (this.dayCount >= this.dailyCap) return { allowed: false, reason: "daily" };

    const recent = (this.perIp.get(ipHash) ?? []).filter((at) => t - at < HOUR);
    if (recent.length >= this.ipCap) {
      this.perIp.set(ipHash, recent);
      return { allowed: false, reason: "ip" };
    }
    recent.push(t);
    this.perIp.set(ipHash, recent);
    this.dayCount++;
    // Keep the map from growing forever.
    if (this.perIp.size > 10_000) {
      for (const [k, v] of this.perIp) if (!v.some((at) => t - at < HOUR)) this.perIp.delete(k);
    }
    return { allowed: true };
  }
}
