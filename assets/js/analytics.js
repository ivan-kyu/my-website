// Analytics and contact: cookie consent banner, lead, outbound-click, share and reading events, the
// "Copy email" and "Copy link" buttons, campaign attribution.
//
// The Google tag itself, and its Consent Mode v2 defaults (everything denied), are inline
// at the top of every page's <head>, so they run before gtag.js loads. That inline block
// also re-applies a stored "granted" choice. This file only adds behaviour on top.
//
// Storage (all first-party, see /privacy/):
//   localStorage   ik-consent      "granted" or "denied", the visitor's cookie choice
//   sessionStorage ik-attribution  utm_* and gclid from the landing URL, cleared when the tab closes;
//                                  not kept for visitors who decline
(() => {
  const CONSENT_KEY = "ik-consent";
  const ATTRIBUTION_KEY = "ik-attribution";
  const CAMPAIGN_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"];
  const CONSENT_TYPES = ["ad_storage", "ad_user_data", "ad_personalization", "analytics_storage"];

  // Readable names for outbound destinations; anything else is labelled by hostname.
  const OUTBOUND_LABELS = {
    "linkedin.com": "linkedin",
    "github.com": "github",
    "business.ivankyu.com": "substack",
  };

  const gtag =
    window.gtag ||
    function () {
      (window.dataLayer = window.dataLayer || []).push(arguments);
    };

  const storage = (name) => {
    try {
      return window[name];
    } catch {
      return null; // storage blocked (privacy mode, embedded frame): run without it
    }
  };
  const local = storage("localStorage");
  const session = storage("sessionStorage");

  const read = (store, key) => {
    try {
      return store ? store.getItem(key) : null;
    } catch {
      return null;
    }
  };
  const write = (store, key, value) => {
    try {
      if (store) store.setItem(key, value);
    } catch {
      /* quota or blocked: nothing to do */
    }
  };

  /* ---------- Campaign attribution ---------- */

  // Keep the latest campaign tags for this tab, so a lead on a later page still knows where
  // the visit came from. GA4 attributes sessions on its own; this is for the lead event.
  // Not kept once a visitor has declined cookies.
  const query = new URLSearchParams(location.search);
  const landing = {};
  for (const key of CAMPAIGN_PARAMS) {
    const value = query.get(key);
    if (value) landing[key] = value.slice(0, 100); // GA4 caps parameter values at 100 characters
  }
  if (Object.keys(landing).length && read(local, CONSENT_KEY) !== "denied") {
    landing.landing_page = location.pathname;
    write(session, ATTRIBUTION_KEY, JSON.stringify(landing));
  }

  const attribution = () => {
    let stored = {};
    try {
      stored = JSON.parse(read(session, ATTRIBUTION_KEY) || "{}");
    } catch {
      return {};
    }
    // The ad click ID identifies a click, so it is only sent once ads cookies are accepted.
    if (read(local, CONSENT_KEY) !== "granted") delete stored.gclid;
    return stored;
  };

  /* ---------- Click tracking ---------- */

  // Email links are marked data-track="lead-email" in the HTML. Cloudflare rewrites mailto:
  // hrefs at the edge (email obfuscation), so the attribute is what we rely on. The href
  // checks are only a fallback for an email link someone forgets to mark.
  // data-track="none" opts a link out (the privacy contact is not a lead).
  const isEmailLink = (link) => {
    if (link.dataset.track === "lead-email") return true;
    const href = link.getAttribute("href") || "";
    return /^mailto:/i.test(href) || href.includes("/cdn-cgi/l/email-protection");
  };

  const outboundLabel = (url) => {
    const host = url.hostname.replace(/^www\./, "");
    return OUTBOUND_LABELS[host] || host;
  };

  const onLinkClick = (event) => {
    if (event.type === "auxclick" && event.button !== 1) return; // middle click only
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link) return;

    // Share links under a post (data-share is the method): a share, not a lead or an outbound click,
    // even when the link is a mailto: or goes to LinkedIn.
    if (link.dataset.share) {
      gtag("event", "share", { method: link.dataset.share, content_type: "article", item_id: location.pathname });
      return;
    }
    if (link.dataset.track === "none") return;

    const page_path = location.pathname;
    const cta_location = link.dataset.cta || "unspecified";

    if (isEmailLink(link)) {
      gtag("event", "generate_lead", {
        method: "email",
        lead_type: link.dataset.lead || "general",
        cta_location,
        page_path,
        ...attribution(),
      });
      return;
    }

    let url;
    try {
      url = new URL(link.href, location.href);
    } catch {
      return;
    }
    if (!/^https?:$/.test(url.protocol) || url.hostname === location.hostname) return;

    gtag("event", "outbound_click", {
      link_label: link.dataset.label || outboundLabel(url),
      link_url: url.href.slice(0, 100),
      link_domain: url.hostname,
      cta_location,
      page_path,
    });
  };

  document.addEventListener("click", onLinkClick);
  document.addEventListener("auxclick", onLinkClick);

  /* ---------- Copy email ---------- */

  // For visitors without a mail app, where an email link does nothing: copy the address instead.
  // Buttons are marked data-copy-email (plus data-lead and data-cta, as on email links) and start
  // hidden, so they only show when this script runs. The address lives here, not in the page,
  // because Cloudflare obfuscates addresses in the HTML.
  const EMAIL = "ivan.kyuchuko@gmail.com";
  const buttonText = new WeakMap();
  let status = null;

  const announce = (text) => {
    if (!status) {
      status = document.createElement("p");
      status.className = "visually-hidden";
      status.setAttribute("role", "status");
      document.body.append(status);
    }
    status.textContent = "";
    requestAnimationFrame(() => {
      status.textContent = text; // a fresh change, so a second copy is announced too
    });
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Older browsers, or no clipboard permission: copy from a hidden text field.
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.cssText = "position: fixed; top: 0; opacity: 0;";
      document.body.append(field);
      field.select();
      let copied = false;
      try {
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      }
      field.remove();
      return copied;
    }
  };

  for (const button of document.querySelectorAll("[data-copy-email]")) button.hidden = false;

  document.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-copy-email]") : null;
    if (!button) return;
    if (!buttonText.has(button)) buttonText.set(button, button.textContent);

    const copied = await copyText(EMAIL);
    button.textContent = copied ? "Copied" : "Copy failed";
    announce(copied ? `Email address copied: ${EMAIL}` : `Couldn't copy. The address is ${EMAIL}`);
    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(() => {
      button.textContent = buttonText.get(button);
    }, 2500);

    if (copied) {
      gtag("event", "generate_lead", {
        method: "copy_email",
        lead_type: button.dataset.lead || "general",
        cta_location: button.dataset.cta || "unspecified",
        page_path: location.pathname,
        ...attribution(),
      });
    }
  });

  /* ---------- Copy link ---------- */

  // "Copy link" under a post: copies the post's canonical URL (data-copy-link), so the copy has no
  // campaign tags or #fragment. Starts hidden, like "Copy email".
  for (const button of document.querySelectorAll("[data-copy-link]")) button.hidden = false;

  document.addEventListener("click", async (event) => {
    const button = event.target instanceof Element ? event.target.closest("[data-copy-link]") : null;
    if (!button) return;
    if (!buttonText.has(button)) buttonText.set(button, button.textContent);

    const url = button.dataset.copyLink || `${location.origin}${location.pathname}`;
    const copied = await copyText(url);
    button.textContent = copied ? "Copied" : "Copy failed";
    announce(copied ? "Link copied" : `Couldn't copy. The link is ${url}`);
    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(() => {
      button.textContent = buttonText.get(button);
    }, 2500);

    if (copied) {
      gtag("event", "share", { method: "copy_link", content_type: "article", item_id: location.pathname });
    }
  });

  /* ---------- Reading ---------- */

  // The end of a post's text is marked data-read-end. When it scrolls into view, the post was read
  // through: article_read, once per page view. Page views alone can't tell a read from a bounce.
  const readEnd = document.querySelector("[data-read-end]");
  if (readEnd && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      gtag("event", "article_read", {
        page_path: location.pathname,
        topic: readEnd.dataset.topic || "none",
      });
    });
    observer.observe(readEnd);
  }

  /* ---------- Consent banner ---------- */

  const consentState = (value) => Object.fromEntries(CONSENT_TYPES.map((type) => [type, value]));

  // Removing consent should also remove what was stored while it was given.
  const clearGoogleCookies = () => {
    const names = document.cookie
      .split(";")
      .map((part) => part.split("=")[0].trim())
      .filter((name) => /^(_ga|_gid|_gat|_gcl_)/.test(name));
    const parts = location.hostname.split(".");
    const domains = ["", location.hostname, `.${location.hostname}`];
    if (parts.length > 2) domains.push(`.${parts.slice(-2).join(".")}`);
    for (const name of names) {
      for (const domain of domains) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
      }
    }
  };

  let banner = null;
  let returnFocusTo = null;

  const closeBanner = () => {
    if (!banner) return;
    banner.hidden = true;
    if (returnFocusTo && document.contains(returnFocusTo)) returnFocusTo.focus();
    returnFocusTo = null;
  };

  const choose = (value) => {
    const previous = read(local, CONSENT_KEY);
    write(local, CONSENT_KEY, value);
    gtag("consent", "update", consentState(value));
    if (value === "denied") {
      try {
        if (session) session.removeItem(ATTRIBUTION_KEY);
      } catch {
        /* blocked: nothing stored either */
      }
      if (previous === "granted") clearGoogleCookies();
    }
    closeBanner();
  };

  const buildBanner = () => {
    const el = document.createElement("section");
    el.className = "consent";
    el.setAttribute("aria-label", "Cookie choice");
    el.innerHTML = `
      <p>
        Can I use Google Analytics and Google Ads cookies to see which pages help and to measure ads?
        They are only set if you accept. <a href="/privacy/">Privacy policy</a>
      </p>
      <div class="consent-actions">
        <button type="button" class="btn btn-ink btn-sm" data-consent-choice="granted">Accept</button>
        <button type="button" class="btn btn-ink btn-sm" data-consent-choice="denied">Decline</button>
      </div>`;
    el.addEventListener("click", (event) => {
      const button = event.target instanceof Element ? event.target.closest("[data-consent-choice]") : null;
      if (button) choose(button.dataset.consentChoice);
    });
    el.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && returnFocusTo) closeBanner();
    });
    document.body.append(el);
    return el;
  };

  const openBanner = (opener) => {
    banner = banner || buildBanner();
    banner.hidden = false;
    if (opener) {
      // Opened on purpose from "Cookie settings": move focus in, and back out afterwards.
      returnFocusTo = opener;
      banner.querySelector("button").focus();
    }
  };

  document.addEventListener("click", (event) => {
    const opener = event.target instanceof Element ? event.target.closest("[data-consent-open]") : null;
    if (opener) openBanner(opener);
  });

  const stored = read(local, CONSENT_KEY);
  if (stored !== "granted" && stored !== "denied") openBanner(null);
})();
