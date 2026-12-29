<div align="center">

<img src="docs/opening.webp" width="100%" alt="A glowing 3D keyboard breaks apart as the page scrolls. The A, F and K keys lift off and the sun rises on the words A New Beginning with CCIS." />

# <kbd>A</kbd> <kbd>F</kbd> <kbd>K</kbd> &nbsp;2026

**Away From Keyboard: a website that wants you to leave it.**

The home and registration desk of AFK 2026, five days of games, music and making things<br />
by the **PUP CCIS Student Council**.

[Events](#-the-six-keys) · [Run it](#-start-typing) · [Make it yours](#-remap-the-keys) · [Put it online](#-ship-it)

</div>

---

## 🌅 The idea

You land at night, in front of a keyboard. You scroll, and the keys fly apart. Three of them, **A**, **F** and **K**,
lift off, and the sun comes up on *A New Beginning with CCIS*.

The page acts out its own name. Then it hands you a sign-up form and sends you outside.

> [!TIP]
> Go on, press <kbd>A</kbd> <kbd>F</kbd> <kbd>K</kbd> on your real keyboard while the opening is on screen. The site presses them too.

<table>
  <tr>
    <td width="50%"><img src="docs/events.webp" alt="Event cards stacking over each other in bright gradients" /></td>
    <td width="50%"><img src="docs/moments.webp" alt="Two rows of photos from past AFKs sliding in opposite directions" /></td>
  </tr>
  <tr>
    <td><img src="docs/event.webp" alt="The Battle of the Bands page" /></td>
    <td><img src="docs/register.webp" alt="The ESports registration form" /></td>
  </tr>
</table>

## 🎮 The six keys

One event for every triangle in the AFK logo.

| | Event | Who plays |
| :-: | --- | --- |
| 🟩 | **Laro Ng Lahi** | Teams of 5, traditional Filipino games |
| 🩷 | **Digital Art Competition** | Solo |
| 🟦 | **Ideathon: Advancing ICT for the People** | Teams of 8 |
| 🟥 | **ESports Tournament** | Teams of 5, plus a sub |
| 🟫 | **Battle of the Bands** | Bands |
| 🟧 | **Table Games** | Solo: chess, sudoku, Rubik's Cube |

## ⌨️ What's under the keycaps

- **It knows what day it is.** Registration opens, closes, goes live and wraps up by itself.
- **It runs the sign-up desk.** Teams register on the site, slot limits hold even when everyone clicks at once, and nobody can enter the same contest twice.
- **It has a back room.** Organizers sign in at `/organizer` to search entries, remove them, or take the list away as CSV.
- **It respects your eyes.** If a device asks for less motion, visitors get a calm, complete version. There's a switch in the footer too.

```mermaid
flowchart LR
  A([Registration open]) -- "deadline passes" --> B([Closed])
  B -- "day one" --> C([Live])
  C -- "last day ends" --> D([That's a wrap])
```

**Built with** [Astro](https://astro.build), [three.js](https://threejs.org) for the keyboard,
[GSAP](https://gsap.com) for the scroll effects, and the SQLite that comes inside Node.

## 🚀 Start typing

You need [Node 24](https://nodejs.org) or newer.

```sh
git clone https://github.com/justin-aran/AFK-2026-Revamp.git
cd AFK-2026-Revamp
npm install
npm run dev
```

Then open <http://localhost:4321>.

**Time travel.** AFK 2026 is over, so the site says so. To see it with registration open, copy `.env.example`
to `.env` and set:

```sh
AFK_NOW=2026-05-01T12:00:00+08:00
```

## 🔧 Remap the keys

| To change | Press |
| --- | --- |
| Dates, venue, links, email | [`src/config/site.ts`](src/config/site.ts) |
| Events, mechanics, team sizes, slot limits | [`src/data/events.ts`](src/data/events.ts) |
| Colors, fonts, buttons | [`src/styles/global.css`](src/styles/global.css) |
| The 3D keyboard | [`src/scripts/keyboard-scene.ts`](src/scripts/keyboard-scene.ts) |
| Scroll effects | [`src/scripts/motion.ts`](src/scripts/motion.ts) |
| The "About" text | [`src/pages/index.astro`](src/pages/index.astro) |
| Photos and logos | Add the source to [`scripts/optimize-assets.mjs`](scripts/optimize-assets.mjs), then `npm run assets` |

**Planning the next AFK?** Type the new dates once, in `site.ts`. Every page rewords itself. The logo artwork has
"2026" drawn on it, so that needs a new drawing.

Before you push, run the checks:

```sh
npm test
npm run check
```

## 🌍 Ship it

```sh
npm run build
npm start
```

Settings live in `.env`. [`.env.example`](.env.example) explains each one.

<details>
<summary><b>Read this before real students sign up</b></summary>

<br />

- **Set `ORGANIZER_PASSWORD`** (12 characters or more). Without it, `/organizer` stays off.
- **Keep the disk.** Use a host that runs Node with persistent storage and point `DATA_DIR` at it. On serverless hosts,
  or ones that wipe the disk on each deploy, registrations would be lost.
- **Use HTTPS.** The organizer sign-in only works over HTTPS.
- **Behind a reverse proxy,** set `TRUST_PROXY=true` so rate limits count real visitors.
- **Let the host reach it:** set `HOST=0.0.0.0`, and `PORT` if your host needs one.
- **Run one server process.** Rate limits live in memory.
- **Health check:** `GET /healthz` returns 200 while the database is reachable.
- **Back up** with `sqlite3 data/afk.sqlite ".backup backup.sqlite"`. The file holds student data, so delete it when
  the council no longer needs it.

</details>

## 🕰️ Where it started

This began as one big HTML file. It's still here, untouched, in [`legacy/`](legacy/), along with the full-size artwork.

---

<div align="center">

### Dare to be Bold. Dare to Fight. Dare to Serve.

[Facebook](https://www.facebook.com/share/1DSPrYbqst/) · [Instagram](https://www.instagram.com/pupccisafk) · [Email](mailto:thepupccisafk@gmail.com)

Now close this tab and go outside. <kbd>Esc</kbd>

</div>
