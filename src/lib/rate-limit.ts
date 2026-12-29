/** Counts hits per key in a fixed window. In memory: fine for one server, resets on restart. */
export class RateLimit {
  #hits = new Map<string, { count: number; resets: number }>();
  #limit: number;
  #windowMs: number;

  constructor(limit: number, windowMs: number) {
    this.#limit = limit;
    this.#windowMs = windowMs;
  }

  allow(key: string, at = Date.now()): boolean {
    for (const [k, hit] of this.#hits) if (hit.resets <= at) this.#hits.delete(k);
    const hit = this.#hits.get(key) ?? { count: 0, resets: at + this.#windowMs };
    hit.count++;
    this.#hits.set(key, hit);
    return hit.count <= this.#limit;
  }
}

const MINUTE = 60_000;
// Generous on purpose: a whole campus can share one address on school Wi-Fi.
export const registrationLimit = new RateLimit(60, 10 * MINUTE);
export const loginLimit = new RateLimit(10, 15 * MINUTE);

export function clientKey(request: Request, address: string): string {
  if (process.env.TRUST_PROXY !== "true") return address;
  // The last entry is the one our own proxy added; earlier ones can be forged.
  return request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || address;
}
