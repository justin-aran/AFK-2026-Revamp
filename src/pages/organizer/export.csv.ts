import type { APIRoute } from "astro";
import { findEvent } from "../../data/events";
import { toCsv } from "../../lib/csv";
import { store } from "../../lib/store";

export const GET: APIRoute = ({ url }) => {
  const event = findEvent(url.searchParams.get("event") ?? "");
  const rows = store().list({ eventSlug: event?.slug, search: url.searchParams.get("q") ?? "" });
  return new Response(toCsv(rows, (slug) => findEvent(slug)?.title ?? slug), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="afk-${event?.slug ?? "all"}.csv"`,
    },
  });
};
