import assert from "node:assert/strict";
import { test } from "node:test";
import { getPhase } from "../src/lib/phase.ts";

test("the site moves through its phases in Manila time", () => {
  const at = (iso: string) => getPhase(new Date(iso));
  assert.equal(at("2026-05-01T00:00:00+08:00"), "open");
  assert.equal(at("2026-05-09T23:59:59+08:00"), "open");
  assert.equal(at("2026-05-10T00:00:00+08:00"), "closed");
  assert.equal(at("2026-05-13T00:00:00+08:00"), "live");
  assert.equal(at("2026-05-19T23:00:00+08:00"), "live");
  assert.equal(at("2026-05-20T00:00:00+08:00"), "finished");
});
