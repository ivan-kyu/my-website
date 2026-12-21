// Menu: on phones the page links are a popover (the popover attribute on .site-nav, opened by the
// menu button in the header). The browser opens and closes it, Esc and a tap outside included, with
// or without this file. This file closes it in the three cases the browser leaves open:
//   - a link in it is tapped (the home page's links stay on the same page)
//   - the page comes back from the back/forward cache with the menu still open
//   - the window grows past the phone layout, where the links sit in the header
(() => {
  const menu = document.getElementById("site-menu");
  if (!menu || typeof menu.hidePopover !== "function") return;

  const close = () => {
    if (menu.matches(":popover-open")) menu.hidePopover();
  };

  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) close();
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) close();
  });

  matchMedia("(min-width: 48rem)").addEventListener("change", (event) => {
    if (event.matches) close();
  });
})();
