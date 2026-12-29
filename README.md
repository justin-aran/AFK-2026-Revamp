# AFK 2026

Website and registration for Away From Keyboard 2026, by the PUP CCIS Student Council.
Built with Astro. Registrations are stored in SQLite, which comes with Node.

## Run it

Needs Node 24 or newer.

```
npm install
npm run dev        # http://localhost:4321
```

The site follows the calendar: registration open, closed, live, finished. To preview another
state, copy `.env.example` to `.env` and set `AFK_NOW=2026-05-01T12:00:00+08:00`.

## Change things

| What | Where |
| --- | --- |
| Dates, venue, links, email | `src/config/site.ts` |
| Events, mechanics, team sizes, slot limits | `src/data/events.ts` |
| Colors, fonts, buttons | `src/styles/global.css` |
| Photos and logos | add the source to `scripts/optimize-assets.mjs`, then `npm run assets` |

Dates are typed once, in `site.ts`; the pages word them from there. The logo artwork has "2026" drawn on it,
so replace it too for a new edition. The "About" text is in `src/pages/index.astro`.

## Registrations

Organizers sign in at `/organizer` to search, export to CSV and remove entries.
Set `ORGANIZER_PASSWORD` (12 characters or more) in `.env`; without it the page stays off.

A student number can enter each event (or each game within an event) once.

## Put it online

```
npm run build
npm start          # reads .env; set HOST=0.0.0.0 and PORT if your host needs them
```

- Use a host that runs Node with a **persistent disk**, and point `DATA_DIR` at it. On hosts that
  wipe the disk on each deploy, or serverless ones, registrations would be lost.
- Serve it over HTTPS. The organizer sign-in cookie is only sent over HTTPS.
- Behind a reverse proxy, set `TRUST_PROXY=true` so rate limits count real visitors.
- Run one server process: rate limits live in memory.
- `GET /healthz` returns 200 while the database is reachable.
- Back up with `sqlite3 data/afk.sqlite ".backup backup.sqlite"`. The file holds student data, so
  delete it when the council no longer needs it.

## Check changes

```
npm test
npm run check
```

`legacy/` holds the original single-file site and the full-size artwork the images are made from.

## Motion

- `src/scripts/keyboard-scene.ts` draws the 3D keyboard (three.js). It loads after the page is readable and pauses off screen.
- `src/scripts/motion.ts` runs every scroll effect (GSAP ScrollTrigger). Elements opt in with `data-` attributes.
- `public/motion-boot.js` decides whether motion is on. Visitors whose device asks for reduced motion get a still
  version of the same page, and the footer has a switch.
