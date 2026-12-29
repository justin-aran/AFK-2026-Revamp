// Runs before first paint. Pages are laid out still by default; this class turns the motion layout on.
(() => {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let choice = null;
  try {
    choice = localStorage.getItem("afk-motion");
  } catch {}
  if (choice === "off" || (calm && choice !== "on")) return;
  root.classList.add("motion");
  // If the main script never arrives, fall back to the still layout so nothing stays hidden.
  setTimeout(() => root.dataset.motionReady || root.classList.remove("motion"), 6000);
})();
