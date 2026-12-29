import { schedule } from "../config/site.ts";

/** open: taking entries · closed: waiting for day one · live: event days · finished: over */
export type Phase = "open" | "closed" | "live" | "finished";

export function now(): Date {
  const override = process.env.AFK_NOW;
  if (!override) return new Date();
  const date = new Date(override);
  if (Number.isNaN(date.getTime())) throw new Error(`AFK_NOW is not a valid date: ${override}`);
  return date;
}

export function getPhase(at: Date = now()): Phase {
  if (at <= schedule.registrationCloses) return "open";
  if (at < schedule.eventStarts) return "closed";
  if (at <= schedule.eventEnds) return "live";
  return "finished";
}
