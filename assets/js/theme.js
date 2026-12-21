// Theme: the site is light by default, whatever the operating system prefers. The switch in the
// header ([data-theme-toggle]) turns dark on and off, and the choice is kept in localStorage
// (ik-theme, listed on /privacy/).
//
// A small inline script at the top of every page's <head> applies the stored choice before the
// CSS loads, so a dark page never flashes light. This file does the rest:
//   - the switch's pressed state, and the browser bar color (meta theme-color)
//   - the diagrams: SVG images can't see the page's CSS, so in dark mode their src ends in
//     "#dark", which turns on the dark colors inside each SVG (the :target rules in
//     assets/diagrams/*.svg)
(() => {
  const KEY = "ik-theme";
  const BAR_COLORS = { light: "#f6f8fa", dark: "#0b1a24" };
  const root = document.documentElement;

  const apply = (theme) => {
    const dark = theme === "dark";
    root.dataset.theme = theme;

    const bar = document.querySelector('meta[name="theme-color"]');
    if (bar) bar.content = BAR_COLORS[theme];

    for (const button of document.querySelectorAll("[data-theme-toggle]")) {
      button.setAttribute("aria-pressed", String(dark));
    }

    for (const img of document.querySelectorAll('img[src*="/assets/diagrams/"]')) {
      const src = img.getAttribute("src").split("#")[0];
      const next = dark ? `${src}#dark` : src;
      if (img.getAttribute("src") !== next) img.setAttribute("src", next);
    }
  };

  const save = (theme) => {
    try {
      if (theme === "dark") localStorage.setItem(KEY, "dark");
      else localStorage.removeItem(KEY); // light is the default, nothing to remember
    } catch {
      /* storage blocked: the choice lasts until the page is left */
    }
  };

  apply(root.dataset.theme === "dark" ? "dark" : "light");

  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-theme-toggle]") : null;
    if (!button) return;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    apply(theme);
    save(theme);
  });
})();
