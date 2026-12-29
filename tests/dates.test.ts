import assert from "node:assert/strict";
import { test } from "node:test";
import { eventDays, schedule, site } from "../src/config/site.ts";
import { deadlineLabel, describeDays, rangeLabel } from "../src/lib/dates.ts";

test("words the AFK 2026 dates the way the council published them", () => {
  const days = ["2026-05-13", "2026-05-14", "2026-05-15", "2026-05-18", "2026-05-19"];
  assert.equal(rangeLabel(days), "May 13-15 & 18-19, 2026");
  assert.equal(deadlineLabel(new Date("2026-05-09T23:59:59+08:00")), "May 9, 2026 @ 11:59 PM");
  assert.deepEqual(describeDays(days).map((d) => d.weekday), ["Wed", "Thu", "Fri", "Mon", "Tue"]);
  assert.deepEqual(describeDays(days).map((d) => d.afterBreak), [false, false, false, true, false]);
});

test("handles other shapes of event", () => {
  assert.equal(rangeLabel(["2027-03-05"]), "March 5, 2027");
  assert.equal(rangeLabel(["2027-05-30", "2027-05-31", "2027-06-01"]), "May 30-31 & June 1, 2027");
});

test("the configured dates are in a sensible order", () => {
  assert.deepEqual([...eventDays], [...eventDays].sort());
  assert.ok(schedule.registrationCloses < schedule.eventStarts, "registration must close before day one");
  assert.ok(schedule.eventStarts < schedule.eventEnds);
  assert.ok(site.name.endsWith(site.year));
});
