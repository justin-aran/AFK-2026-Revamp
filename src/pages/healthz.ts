import type { APIRoute } from "astro";
import { store } from "../lib/store";

/** For uptime checks: 200 when the database answers, 503 when it does not. */
export const GET: APIRoute = () => {
  try {
    store().ping();
    return new Response("ok");
  } catch (error) {
    console.error("health check failed", error);
    return new Response("database unavailable", { status: 503 });
  }
};
