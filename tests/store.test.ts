import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRegistration } from "../src/lib/registration.ts";
import { Store } from "../src/lib/store.ts";
import { event, form, studentNo } from "./helpers.ts";

function register(store: Store, slug: string, people: number, firstNo: number, extra = {}) {
  const parsed = parseRegistration(event(slug), form(people, extra, firstNo));
  assert.ok(parsed.ok);
  return store.create(event(slug), parsed.data);
}

test("saves an entry and finds it again", () => {
  const store = new Store(":memory:");
  const result = register(store, "laro-ng-lahi", 5, 1);
  assert.ok(result.ok);
  assert.match(result.ref, /^AFK-[2-9A-Z]{8}$/);
  const saved = store.findByRef(result.ref);
  assert.equal(saved?.teamName, "Team Kanto");
  assert.deepEqual(saved?.participants.map((p) => p.studentNo), [1, 2, 3, 4, 5].map(studentNo));
});

test("a student cannot enter the same event twice, and nothing is half-saved", () => {
  const store = new Store(":memory:");
  register(store, "laro-ng-lahi", 5, 1);
  assert.deepEqual(register(store, "laro-ng-lahi", 5, 4), { ok: false, reason: "duplicate", participantIndex: 0 });
  assert.equal(store.list().length, 1);
});

test("a student can enter different games and different events", () => {
  const store = new Store(":memory:");
  assert.ok(register(store, "table-games", 1, 1, { division: "Chess" }).ok);
  assert.ok(register(store, "table-games", 1, 1, { division: "Sudoku" }).ok);
  assert.ok(register(store, "digital-art", 1, 1).ok);
  assert.equal(register(store, "table-games", 1, 1, { division: "Chess" }).ok, false);
});

test("closes at capacity and reopens when an entry is removed", () => {
  const store = new Store(":memory:");
  for (let i = 0; i < 8; i++) assert.ok(register(store, "laro-ng-lahi", 5, 100 + i * 5).ok);
  assert.deepEqual(register(store, "laro-ng-lahi", 5, 900), { ok: false, reason: "full" });
  assert.ok(store.remove(store.list()[0]!.id));
  assert.ok(register(store, "laro-ng-lahi", 5, 900).ok);
});

test("removing an entry frees its students", () => {
  const store = new Store(":memory:");
  register(store, "digital-art", 1, 1);
  store.remove(store.list()[0]!.id);
  assert.ok(register(store, "digital-art", 1, 1).ok);
});

test("search covers members and treats wildcards as plain text", () => {
  const store = new Store(":memory:");
  register(store, "laro-ng-lahi", 5, 1);
  register(store, "digital-art", 1, 50, { "name-0": "100% Real" });
  assert.equal(store.list({ search: "player 3" }).length, 1);
  assert.equal(store.list({ search: studentNo(50) }).length, 1);
  assert.equal(store.list({ search: "%" }).length, 1);
  assert.equal(store.list({ search: "' OR 1=1 --" }).length, 0);
  assert.equal(store.list({ eventSlug: "digital-art" }).length, 1);
});
