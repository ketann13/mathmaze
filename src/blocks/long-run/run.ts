/** Pure maths for long-run: repeatable random tries (a seeded generator, so captions stay true). */
function mulberry32(seed: number): () => number {
  let a = (seed * 0x9e3779b1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** counts[i] = successes in the first i tries. counts[0] = 0. */
export function runningCounts(seed: number, p: number, n: number): number[] {
  const next = mulberry32(seed);
  const counts = [0];
  for (let i = 1; i <= n; i++) counts.push(counts[i - 1] + (next() < p ? 1 : 0));
  return counts;
}
