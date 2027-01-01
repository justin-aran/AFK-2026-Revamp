// Scroll-driven motion for every page. Elements opt in with data attributes, and nothing is hidden
// in CSS: if this script does not run, the page is simply still.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const root = document.documentElement;
// Phones and tablets scroll apart from the script, so anything tied to the scroll position there trails
// the finger and stutters. They get one-off fades instead. The page styles use the opposite condition.
const compact = matchMedia("(max-width: 60rem), (pointer: coarse)").matches;

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-motion-toggle]")) {
  const on = root.classList.contains("motion");
  button.textContent = on ? "Turn motion off" : "Turn motion on";
  button.hidden = false;
  button.addEventListener("click", () => {
    try {
      localStorage.setItem("afk-motion", on ? "off" : "on");
    } catch {}
    location.reload();
  });
}

if (root.classList.contains("motion")) {
  root.dataset.motionReady = "true";
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  opening();
  scrolling();
  pointer();
}

function splitWords(element: Element): HTMLElement[] {
  const words = (element.textContent ?? "").trim().split(/\s+/);
  element.replaceChildren(
    ...words.flatMap((word, i) => {
      const mask = document.createElement("span");
      const inner = document.createElement("span");
      mask.className = "word";
      inner.textContent = word;
      mask.append(inner);
      return i ? [" ", mask] : [mask];
    }),
  );
  return [...element.querySelectorAll<HTMLElement>(".word > span")];
}

function opening() {
  const hero = document.querySelector<HTMLElement>(".hero");
  const host = document.getElementById("scene");
  if (!hero || !host) return;

  gsap.from(splitWords(hero.querySelector("[data-title]")!), { yPercent: 115, duration: 1, stagger: 0.09, ease: "power4.out" });
  gsap.from(hero.querySelectorAll("[data-intro]"), { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.1, delay: 0.45 });

  let progress = 0;
  let scene: import("./keyboard-scene").KeyboardScene | undefined;

  const theme = splitWords(hero.querySelector("[data-theme]")!);
  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
        onUpdate: (self) => scene?.setProgress((progress = self.progress)),
      },
    })
    .to(".night", { y: -140, autoAlpha: 0, duration: 0.24 }, 0.02)
    .fromTo(".dawn", { clipPath: "circle(0% at 50% 104%)" }, { clipPath: "circle(150% at 50% 104%)", duration: 0.36, ease: "power1.in" }, 0.12)
    .fromTo(".sun", { yPercent: 90, scale: 0.6 }, { yPercent: 0, scale: 1, duration: 0.5, ease: "power2.out" }, 0.2)
    .fromTo(".morning", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.42)
    .fromTo(theme, { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, stagger: 0.025, duration: 0.18, ease: "power3.out" }, 0.42)
    .fromTo("[data-dawn]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: 0.03, duration: 0.14 }, 0.55)
    .to({}, { duration: 0.1 });

  // The 3D part is large, so it loads after the page is readable and only where it can run.
  import("./keyboard-scene")
    .then(({ createKeyboardScene }) => createKeyboardScene(host, hero.querySelector<HTMLElement>("[data-theme]")!))
    .then((created) => {
      scene = created;
      scene.setProgress(progress);
      host.classList.add("ready");
      // Leaving the hero pauses the 3D scene.
      new IntersectionObserver(([entry]) => scene?.setActive(entry!.isIntersecting)).observe(hero);
    })
    .catch((error) => console.warn("3D scene unavailable, showing the still version", error));
}

function scrolling() {
  // Statement text lights up word by word as it is read.
  for (const element of document.querySelectorAll("[data-read]")) {
    gsap.fromTo(splitWords(element), { opacity: 0.14 }, {
      opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: element, start: "top 82%", end: "bottom 45%", scrub: true },
    });
  }

  for (const element of document.querySelectorAll("[data-words]")) {
    gsap.from(splitWords(element), {
      yPercent: 115, rotate: 5, duration: 0.9, stagger: 0.07, ease: "power4.out",
      scrollTrigger: { trigger: element, start: "top 86%" },
    });
  }

  for (const group of document.querySelectorAll("[data-rise]")) {
    gsap.from(group.children, {
      autoAlpha: 0, y: 56, duration: 0.9, stagger: 0.09, ease: "power3.out",
      scrollTrigger: { trigger: group, start: "top 88%" },
    });
  }

  for (const element of document.querySelectorAll<HTMLElement>("[data-drift]")) {
    gsap.fromTo(element, { yPercent: Number(element.dataset.drift) }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom bottom", scrub: true },
    });
  }

  for (const element of document.querySelectorAll("[data-spin]")) {
    gsap.fromTo(element, { rotate: -120 }, {
      rotate: 60, ease: "none",
      scrollTrigger: { trigger: element.parentElement, start: "top bottom", end: "bottom top", scrub: 0.6 },
    });
  }

  for (const bar of document.querySelectorAll("[data-bar]")) {
    gsap.from(bar, { scaleX: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: bar, start: "top 95%" } });
  }

  // Event cards stack where a whole card fits on screen (same condition as the page styles). Each photo opens from a logo triangle, and the card beneath sinks back.
  const stacked = matchMedia("(min-width: 60.01rem) and (min-height: 36rem) and (pointer: fine)");
  const cards = gsap.utils.toArray<HTMLElement>(".stack > li");
  cards.forEach((card, i) => {
    if (compact) {
      gsap.from(card.querySelector(".card"), {
        autoAlpha: 0, y: 32, duration: 0.5, ease: "power2.out", clearProps: "all",
        scrollTrigger: { trigger: card, start: "top 92%", once: true },
      });
      return;
    }
    gsap.fromTo(card.querySelector(".photo"),
      { clipPath: "polygon(50% 8%, 50% 8%, 92% 88%, 8% 88%)" },
      {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", ease: "none",
        scrollTrigger: { trigger: card, start: "top 75%", end: "top 12%", scrub: true },
      });
    gsap.fromTo(card.querySelector(".photo img"), { scale: 1.35 }, {
      scale: 1.02, ease: "none",
      scrollTrigger: { trigger: card, start: "top bottom", end: "top top", scrub: true },
    });
    const next = cards[i + 1];
    if (next && stacked.matches) {
      gsap.to(card.querySelector(".card"), {
        scale: 0.9, rotateX: -5, "--dim": 0.6, ease: "none",
        scrollTrigger: { trigger: next, start: "top 90%", end: "top 12%", scrub: true },
      });
    }
    // Tabbing to a card that is under the others brings it back into view.
    card.addEventListener("focusin", (event) => {
      if (!stacked.matches || !(event.target as Element).matches(":focus-visible")) return;
      const before = cards.slice(0, i).reduce((sum, other) => sum + other.offsetHeight, 0);
      scrollTo({ top: card.parentElement!.getBoundingClientRect().top + scrollY + before - 90 });
    });
  });

  // Photo rows slide against each other and lean with scroll speed.
  const rows = gsap.utils.toArray<HTMLElement>(".reel");
  rows.forEach((row, i) => {
    const travel = () => row.scrollWidth - row.parentElement!.clientWidth;
    gsap.fromTo(row, { x: () => (i % 2 ? -travel() : 0) }, {
      x: () => (i % 2 ? 0 : -travel()), ease: "none",
      scrollTrigger: { trigger: row.parentElement, start: "top bottom", end: "bottom top", scrub: 0.4, invalidateOnRefresh: true },
    });
  });
  // The lean redraws every photo on each scroll step, too heavy for a phone.
  if (rows.length && !compact) {
    const lean = gsap.quickTo(rows, "skewX", { duration: 0.5, ease: "power3" });
    ScrollTrigger.create({
      trigger: rows[0]!.parentElement,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => lean(gsap.utils.clamp(-7, 7, self.getVelocity() / -260)),
    });
    ScrollTrigger.addEventListener("scrollEnd", () => lean(0));
  }

  // Event page header photo.
  const cover = document.querySelector("[data-cover]");
  if (cover) {
    gsap.from(cover, { clipPath: "polygon(50% 10%, 50% 10%, 95% 90%, 5% 90%)", duration: 1.3, ease: "expo.inOut" });
    gsap.from(cover.querySelector("img"), { scale: 1.5, duration: 1.6, ease: "expo.out" });
    gsap.to(cover.querySelector("img"), { yPercent: 9, ease: "none", scrollTrigger: { trigger: cover, start: "top top", end: "bottom top", scrub: true } });
  }
}

function pointer() {
  if (!matchMedia("(hover: hover)").matches) return;
  // A soft light follows the pointer across cards.
  for (const card of document.querySelectorAll<HTMLElement>("[data-light]")) {
    card.addEventListener("pointermove", (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - box.left}px`);
      card.style.setProperty("--my", `${event.clientY - box.top}px`);
    });
  }
}
