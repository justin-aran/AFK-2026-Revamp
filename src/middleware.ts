import { defineMiddleware } from "astro:middleware";
import { isSameOrigin } from "./lib/same-origin";
import { isValidSession, SESSION_COOKIE } from "./lib/session";

const CSP = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const onRequest = defineMiddleware(async (context, next) => {
  if (!isSameOrigin(context.request)) return new Response("Cross-site form posts are not allowed.", { status: 403 });

  const { pathname } = context.url;
  const isOrganizer = pathname === "/organizer" || pathname.startsWith("/organizer/");

  // Every organizer route is closed by default; only the sign-in page is exempt.
  if (isOrganizer && !/^\/organizer\/login\/?$/.test(pathname)) {
    if (!isValidSession(context.cookies.get(SESSION_COOKIE)?.value)) return context.redirect("/organizer/login");
  }

  const response = await next();
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // Pages change with the date and with live slots, and some hold student data.
  response.headers.set("Cache-Control", isOrganizer || pathname.startsWith("/registered") ? "no-store" : "no-cache");
  if (import.meta.env.PROD) response.headers.set("Content-Security-Policy", CSP);
  return response;
});
