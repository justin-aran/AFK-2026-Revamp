import assert from "node:assert/strict";
import { test } from "node:test";
import { isSameOrigin } from "../src/lib/same-origin.ts";

// Request drops forbidden headers such as Host, so pass the two fields the check reads.
const check = (method: string, headers: Record<string, string>) =>
  isSameOrigin({ method, headers: new Headers(headers) } as Request);

test("accepts our own forms, with or without Sec-Fetch-Site", () => {
  assert.ok(check("GET", { "sec-fetch-site": "cross-site" }));
  assert.ok(check("POST", { "sec-fetch-site": "same-origin" }));
  assert.ok(check("POST", { origin: "https://afk.example", host: "afk.example" }));
});

test("refuses forms from anywhere else", () => {
  assert.equal(check("POST", { "sec-fetch-site": "cross-site" }), false);
  assert.equal(check("POST", { "sec-fetch-site": "same-site" }), false);
  assert.equal(check("POST", { origin: "https://evil.example", host: "afk.example" }), false);
  assert.equal(check("POST", { origin: "null", host: "afk.example" }), false);
  assert.equal(check("POST", { host: "afk.example" }), false);
});
