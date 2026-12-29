import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRegistration } from "../src/lib/registration.ts";
import { event, form } from "./helpers.ts";

const errorsOf = (slug: string, data: FormData) => {
  const result = parseRegistration(event(slug), data);
  return result.ok ? {} : result.errors;
};

test("accepts a full team and normalizes contact details", () => {
  const result = parseRegistration(
    event("laro-ng-lahi"),
    form(5, { phone: "+63 917-123-4567", email: "Juan@Example.com", "studentNo-0": "2023-00001-mn-0" }),
  );
  assert.ok(result.ok);
  assert.equal(result.data.phone, "09171234567");
  assert.equal(result.data.email, "juan@example.com");
  assert.equal(result.data.participants[0]?.studentNo, "2023-00001-MN-0");
  assert.equal(result.data.participants.length, 5);
});

test("rejects a short team, pointing at the missing member", () => {
  const errors = errorsOf("laro-ng-lahi", form(4));
  assert.deepEqual(Object.keys(errors).sort(), ["name-4", "studentNo-4"]);
});

test("the esports substitute is optional but must be complete", () => {
  const game = { division: "Valorant" };
  assert.ok(parseRegistration(event("esports"), form(5, game)).ok);
  assert.ok(parseRegistration(event("esports"), form(6, game)).ok);
  assert.deepEqual(Object.keys(errorsOf("esports", form(5, { ...game, "name-5": "Sub" }))), ["studentNo-5"]);
});

test("rejects unknown games, repeated members and missing consent", () => {
  assert.ok(errorsOf("esports", form(5, { division: "Dota 2" })).division);
  assert.ok(errorsOf("laro-ng-lahi", form(5, { "studentNo-1": "2023-00001-MN-0" }))["studentNo-1"]);
  assert.ok(errorsOf("digital-art", form(1, { consent: "" })).consent);
});

test("rejects malformed and oversized input", () => {
  const errors = errorsOf("digital-art", form(1, {
    email: "nope", phone: "12345", "studentNo-0": "1", "name-0": "x".repeat(101),
  }));
  assert.deepEqual(Object.keys(errors).sort(), ["email", "name-0", "phone", "studentNo-0"]);
});

test("solo events ignore extra members", () => {
  const result = parseRegistration(event("digital-art"), form(3));
  assert.ok(result.ok);
  assert.equal(result.data.participants.length, 1);
  assert.equal(result.data.teamName, "");
});
