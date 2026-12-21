// Writing pages (posts, /writing/, topic pages). All of it is an extra: without this script the pages
// work as plain HTML.
//   - a "#" link on each section heading of a post, to share a link to that section
//   - "On this page": marks the section being read (aria-current)
//   - the search box on /writing/, which filters the list as you type
(() => {
  /* ---------- Section links ---------- */

  const body = document.querySelector(".post-body");
  if (body) {
    for (const heading of body.querySelectorAll("h2[id], h3[id]")) {
      const link = document.createElement("a");
      link.className = "heading-link";
      link.href = `#${heading.id}`;
      link.setAttribute("aria-label", "Link to this section");
      link.textContent = "#";
      heading.append(" ", link);
    }
  }

  /* ---------- On this page ---------- */

  const toc = document.querySelector(".toc");
  if (toc) {
    const links = [...toc.querySelectorAll('a[href^="#"]')];
    const targets = links
      .map((link) => ({ link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
      .filter((item) => item.heading);

    // The current section is the last heading above a line 30% down the screen.
    const update = () => {
      const line = window.innerHeight * 0.3;
      let current = null;
      for (const item of targets) {
        if (item.heading.getBoundingClientRect().top <= line) current = item;
        else break;
      }
      for (const item of targets) {
        if (item === current) item.link.setAttribute("aria-current", "true");
        else item.link.removeAttribute("aria-current");
      }
    };

    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  }

  /* ---------- Search ---------- */

  // Each post in the list carries data-search: its title, summary, topic and tags, lowercase.
  // A post shows when it contains every word typed. Years with no matching post hide too.
  const search = document.querySelector("[data-writing-search]");
  if (search) {
    const field = search.querySelector("input");
    const empty = search.querySelector("[data-search-empty]");
    const items = [...document.querySelectorAll(".writing-list [data-search]")];
    const years = [...document.querySelectorAll(".writing-list .post-year")];

    search.hidden = false;
    field.addEventListener("input", () => {
      const words = field.value.toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const item of items) {
        const match = words.every((word) => item.dataset.search.includes(word));
        item.hidden = !match;
        if (match) shown += 1;
      }
      for (const year of years) year.hidden = !year.querySelector("[data-search]:not([hidden])");
      empty.hidden = shown > 0;
    });
  }
})();
