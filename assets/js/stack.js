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

  // The name in the header links to #top, the hero. A pinned hero is always "in view", so the
  // browser's own jump barely moves: scroll to the very top instead, and drop the #fragment.
  const brand = header.querySelector('.brand[href="#top"]');
  if (brand) {
    brand.addEventListener("click", (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    });
  }
})();
