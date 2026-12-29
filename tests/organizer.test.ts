import assert from "node:assert/strict";
import { test } from "node:test";
import { cell, toCsv } from "../src/lib/csv.ts";
import { RateLimit } from "../src/lib/rate-limit.ts";
import { checkPassword, createSession, isOrganizerEnabled, isValidSession, SESSION_SECONDS } from "../src/lib/session.ts";

test("the organizer page stays off without a strong enough password", () => {
  process.env.ORGANIZER_PASSWORD = "short";
  assert.equal(isOrganizerEnabled(), false);
  assert.equal(checkPassword("short"), false);
  assert.equal(isValidSession("9999999999999."), false);
});

test("sessions expire, cannot be edited, and end when the password changes", () => {
  process.env.ORGANIZER_PASSWORD = "test-only-password-1";
  assert.ok(checkPassword("test-only-password-1"));
  assert.equal(checkPassword("test-only-password-2"), false);
  const token = createSession(0);
  assert.ok(isValidSession(token, 1000));
  assert.equal(isValidSession(token, SESSION_SECONDS * 1000 + 1), false);
  assert.equal(isValidSession("9" + token, 1000), false);
  process.env.ORGANIZER_PASSWORD = "test-only-password-2";
  assert.equal(isValidSession(token, 1000), false);
});

test("rate limits per key and recovers after the window", () => {
  const limit = new RateLimit(2, 1000);
  assert.deepEqual([limit.allow("a", 0), limit.allow("a", 0), limit.allow("a", 0)], [true, true, false]);
  assert.ok(limit.allow("b", 0));
  assert.ok(limit.allow("a", 1000));
});

test("CSV cells are quoted and cannot run as formulas", () => {
  assert.equal(cell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.equal(cell("Cruz, Ana"), '"Cruz, Ana"');
  assert.equal(cell("Niño"), "Niño");
});

test("CSV has one line per person", () => {
  const csv = toCsv([{
    id: 1, ref: "AFK-22222222", eventSlug: "x", division: "", teamName: "T", email: "e", phone: "09", section: "s",
    createdAt: "2026-05-01T00:00:00.000Z",
    participants: [{ name: "A", studentNo: "1" }, { name: "B", studentNo: "2" }],
  }], () => "Event");
  const lines = csv.trim().split("\r\n");
  assert.equal(lines.length, 3);
  assert.match(lines[1]!, /Captain,A/);
  assert.match(lines[2]!, /Member,B/);
});
