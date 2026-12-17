// Card stack: the hero stays pinned while the rest of the page slides over it.
// If the hero is taller than the screen, it pins only once its bottom is in view,
// so nothing in it gets covered before it has been seen.
// Without this script the hero simply scrolls away (see .can-stack in site.css).
(() => {
  const hero = document.querySelector(".hero");
  const header = document.querySelector(".site-header");
  if (!hero || !header) return;

  const update = () => {
    const top = Math.min(header.offsetHeight, window.innerHeight - hero.offsetHeight);
    hero.style.setProperty("--stick-top", `${top}px`);
  };

  update();
  document.documentElement.classList.add("can-stack");
  window.addEventListener("resize", update, { passive: true });
  new ResizeObserver(update).observe(hero);
})();
