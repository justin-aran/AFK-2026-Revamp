/**
 * Blocks forms posted from other websites. Replaces Astro's checkOrigin, whose fallback for
 * browsers without Sec-Fetch-Site compares against "localhost" unless the domain is known at build time.
 */
export function isSameOrigin(request: Request): boolean {
  if (request.method === "GET" || request.method === "HEAD") return true;

  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin";

  // Scripts on another page can change neither of these headers.
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin)) return false;
  return new URL(origin).host === request.headers.get("host");
}
