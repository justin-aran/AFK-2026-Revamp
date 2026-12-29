import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { events } from "../src/data/events.ts";

test("the six events match the six triangles of the logo", () => {
  assert.equal(events.length, 6);
  assert.equal(new Set(events.map((e) => e.slug)).size, 6);
  assert.equal(new Set(events.map((e) => e.accent)).size, 6, "each event needs its own color");
});

test("every event has its photos and icon", () => {
  const icons = readFileSync("src/components/Icon.astro", "utf8");
  for (const { slug, photo } of events) {
    for (const size of ["sm", "lg"]) assert.ok(existsSync(`src/assets/photos/${photo}-${size}.webp`), `${photo}-${size}`);
    assert.match(icons, new RegExp(`^  "?${slug}"?:`, "m"), `icon for ${slug}`);
  }
});

test("judging criteria add up to 100%", () => {
  for (const event of events)
    for (const section of event.sections)
      if ("criteria" in section)
        assert.equal(section.criteria.reduce((sum, [, percent]) => sum + percent, 0), 100, `${event.slug}: ${section.label}`);
});

test("team sizes and slot limits are possible", () => {
  for (const { slug, team, capacity } of events) {
    assert.ok(team.min >= 1 && team.max >= team.min, slug);
    assert.ok(capacity === undefined || capacity > 0, slug);
  }
});

test("pages take dates from the config instead of repeating them", () => {
  const pages = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".astro"));
  const month = "January|February|March|April|May|June|July|August|September|October|November|December";
  for (const page of pages) {
    // The flower artwork itself has 2026 drawn on it, so its description may say so.
    const text = readFileSync(join("src", page), "utf8").replace("AFK 2026 logo on a sunflower", "");
    assert.doesNotMatch(text, new RegExp(`\\b20\\d\\d\\b(?!-12345)|\\b(${month}) \\d`), page);
  }
});

test("the page and the motion script agree on when event cards stack", () => {
  const script = readFileSync("src/scripts/motion.ts", "utf8");
  const query = script.match(/const stacked = matchMedia\("([^"]+)"\)/)?.[1];
  assert.ok(query);
  assert.ok(readFileSync("src/pages/index.astro", "utf8").includes(`@media ${query}`));
});
