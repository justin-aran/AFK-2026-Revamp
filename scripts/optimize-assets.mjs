// Turns the original artwork in legacy/ into web-sized files in src/assets/.
// Run with `npm run assets` after replacing any source image.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import wawoff2 from "wawoff2";

const PHOTOS = {
  "band-stage": "afk_prev1",
  "talk-host": "afk_prev2",
  "laro-ng-lahi": "afk_prev3",
  "table-games": "afk_prev4",
  audience: "afk_prev5",
  "battle-of-the-bands": "afk_prev6",
  puzzle: "afk_prev8",
  "field-run": "afk_prev9",
  drums: "afk_prev10",
  "digital-art": "digital_art",
  ideathon: "ideathon",
  esports: "esports",
};

const ART = [
  ["design/pylon.webp", "pylon", 1200],
  ["logos/afk.webp", "afk", 160],
  ["logos/ccis.webp", "ccis", 200],
  ["logos/flower afk.webp", "flower", 640],
];

const jobs = [];

for (const [name, source] of Object.entries(PHOTOS)) {
  for (const [suffix, width] of [["sm", 720], ["lg", 1400]]) {
    jobs.push(
      sharp(`legacy/design/${source}.jpg`)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(`src/assets/photos/${name}-${suffix}.webp`),
    );
  }
}

for (const [source, name, width] of ART) {
  jobs.push(
    sharp(`legacy/${source}`)
      .trim()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(`src/assets/art/${name}.webp`),
  );
}

const icon = (size, file, background) =>
  sharp("legacy/logos/afk.webp")
    .trim()
    .resize(size, size, { fit: "contain", background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } })
    .flatten(background ? { background } : false)
    .png()
    .toFile(`public/${file}`);
jobs.push(icon(64, "favicon.png"), icon(180, "apple-touch-icon.png", "#fff4dc"));

await Promise.all(jobs);

// One at a time: the encoder reuses its WASM memory, so copy each result out
// before the next call can detach it.
for (const [source, name] of [["Magic Retro", "magic-retro"], ["Gilroy-Bold", "gilroy-bold"]]) {
  const woff2 = Buffer.from(await wawoff2.compress(await readFile(`legacy/fonts/${source}.ttf`)));
  await writeFile(`src/assets/fonts/${name}.woff2`, woff2);
}
