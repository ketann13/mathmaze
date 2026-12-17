/**
 * Backup requests. Most answers come back in about 5 s, but now and then a call stalls with
 * no reply or the connection drops, and one student waits out the whole budget. So a quiet
 * call gets a second one beside it, a dropped call is replaced at once, and the first answer
 * wins (the others are cancelled).
 */
export type HedgeOptions = {
  /** Start another call when none has answered for this long. */
  afterMs: number;
  /** Most calls in total, the first one included. */
  maxCalls: number;
  /** The overall budget: cancels everything. */
  signal?: AbortSignal;
};

/** Worth another go: the network, a rate limit or the server. Our own mistakes (400, no key) are not. */
export function isTransient(err: unknown): boolean {
  const status = (err as { status?: unknown } | null)?.status;
  if (typeof status === "number") return status === 429 || status >= 500;
  return /fetch failed|network|socket|ECONN|ETIMEDOUT|terminated/i.test(err instanceof Error ? err.message : String(err));
}

export function hedged<T>(call: (signal: AbortSignal) => Promise<T>, { afterMs, maxCalls, signal }: HedgeOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    const cancel = new AbortController();
    let started = 0;
    let running = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (settle: () => void) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      settle();
      cancel.abort();
    };
    const onAbort = () => finish(() => reject(new Error("timed out")));

    const start = () => {
      clearTimeout(timer);
      started++;
      running++;
      call(cancel.signal).then(
        (value) => finish(() => resolve(value)),
        (err) => {
          running--;
          if (cancel.signal.aborted) return;
          if (!isTransient(err)) finish(() => reject(err));
          else if (started < maxCalls) start();
          else if (running === 0) finish(() => reject(err));
        },
      );
      if (started < maxCalls) timer = setTimeout(start, afterMs);
    };

    if (signal?.aborted) return onAbort();
    signal?.addEventListener("abort", onAbort, { once: true });
    start();
  });
}
