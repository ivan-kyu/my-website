# ivankyu.com

Personal site. Plain HTML and CSS, no build step. Three small scripts: the card-stack scroll effect on the home page,
the light/dark switch, and analytics (cookie consent, click tracking, the "Copy email" button). GitHub Pages serves
the repo root.

## Structure

```
index.html                        home page
ai-enablement/index.html          service page, also the Google Ads landing page
ai-readiness-audit/index.html     service page: audit and 90-day roadmap
forward-deployed-engineer/        hiring page for FDE / AI Engineer roles
work/auditdata/index.html         case study (work/index.html only redirects to /#work)
writing/index.html                post list (noindex until the first post, see "Writing")
privacy/index.html                privacy policy: GA4, consent, cookies, rights
404.html                          page for old or broken links (noindex)
assets/css/tokens.css             design tokens: colors (light by default + dark), type scale, spacing, radius, motion
assets/css/site.css               layout and components: home sections, then subpages, footer, consent banner
assets/js/stack.js                pins the hero so the page slides over it, and makes the header name scroll to the top
assets/js/theme.js                the light/dark switch in the header (light is the default; see "Theme")
assets/js/analytics.js            cookie banner, generate_lead and outbound_click events, Copy email, attribution
assets/diagrams/                  line diagrams (SVG, own light/dark colors: dark when the src ends in #dark), one per offer, step and case
assets/fonts/                     Schibsted Grotesk (self-hosted, SIL OFL, see OFL.txt)
assets/img/                       portrait (192 avatar, 960), favicon, apple-touch-icon, og-image (link preview)
assets/img/og/                    link previews for the service pages and the case study
docs/redesign/                    notes, and og-template.html: the source of every link preview
docs/templates/writing-post.html  template for a post (docs/ is excluded from the live site by _config.yml)
favicon.ico                       48px icon at the root, where crawlers look first
robots.txt, sitemap.xml           crawl rules (everything allowed, AI crawlers named) and every indexable URL
llms.txt                          summary and page directory for AI assistants (llmstxt.org proposal)
```

## Blocks every page shares

There is no templating, so these are copied into each page. Change them everywhere at once:

- **Google tag**, at the top of `<head>` (the comment starts with `Google tag (GA4)`). It sets Consent Mode v2
  defaults to denied, re-applies a stored "granted" choice, then loads gtag.js for `G-0CM47J2MBZ`.
- **Theme** block in `<head>`, right after the `color-scheme` and `theme-color` meta tags (see "Theme").
- `<script src="/assets/js/theme.js" defer>` and `<script src="/assets/js/analytics.js" defer>` in `<head>`.
- **Header** on subpages (four page links; mark the current one with `aria-current="page"`), then the theme
  switch and "Get in touch" inside `.header-actions`.
- **Footer**: page links, profile links, Privacy, and the `Cookie settings` button (`data-consent-open`).

For a new page, copy the closest existing one: it already has all of the above, plus canonical, Open Graph,
Twitter and JSON-LD to adapt.

## Theme

- Light by default, whatever the visitor's operating system prefers. Dark only when they pick it with the switch in the
  header; the choice is kept in `localStorage` (`ik-theme`, listed on `/privacy/`).
- The inline **Theme** block in `<head>` sets `data-theme` on `<html>` before the CSS loads, so a dark page never flashes
  light. Without JavaScript there is no `data-theme`, the page stays light and the switch is hidden.
- Colors: `assets/css/tokens.css`, `:root` for light and `[data-theme="dark"]` for dark.
- Diagrams are SVG images, which page CSS cannot reach, and Safari ignores the page's `color-scheme` inside them. So
  `theme.js` adds `#dark` to each diagram's src, and the `:where(:target)` rules in the SVG switch its colors. A new
  diagram needs `id="dark"` on its `<svg>` and the same rules.

## Analytics and consent

- Consent Mode v2, advanced mode: gtag.js loads on every page with all four consent types denied. Until the visitor
  accepts, Google gets cookieless pings only. Accept grants all four; Decline denies them, deletes `_ga`/`_gcl`
  cookies and drops stored campaign tags. The choice is kept in `localStorage` (`ik-consent`).
- **Leads:** every email link carries `data-track="lead-email"`, plus `data-lead` (`company` or `role`) and
  `data-cta` (where on the site it is). A click sends `generate_lead` with `method`, `lead_type`, `cta_location`,
  `page_path` and the campaign tags. Cloudflare email obfuscation rewrites `mailto:` hrefs at the edge, so the
  attribute is what counts; add it to any new email link. `data-track="none"` opts a link out.
- **Copy email:** for visitors without a mail app. A `<button class="copy-btn" data-copy-email hidden>` with the same
  `data-lead` and `data-cta` as an email link; the script shows it, copies the address and sends `generate_lead` with
  `method: "copy_email"`. The address itself is in `analytics.js` (Cloudflare obfuscates it in the HTML).
- **Outbound:** any link to another host sends `outbound_click` with `link_label` (`linkedin`, `github`, `substack`,
  or the hostname), `link_url`, `link_domain`, `cta_location`, `page_path`.
- **Attribution:** `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` and `gclid` from the landing
  URL are kept in `sessionStorage` (`ik-attribution`) for the tab and added to `generate_lead`. `gclid` is only
  sent once ads consent is granted.
- If any of this changes, update `/privacy/` to match.

## Discovery and SEO

- Each page: unique title and description, canonical, Open Graph and Twitter tags, JSON-LD.
- JSON-LD: the home page defines `WebSite` and the full `Person` (`https://ivankyu.com/#person`); other pages refer
  to that `@id` and repeat a short Person node so the reference resolves. Service pages add `Service` and are typed
  `["WebPage", "FAQPage"]`; their FAQ text must match the visible FAQ word for word. Every subpage has a
  `BreadcrumbList`.
- When content changes: `dateModified` in the page's JSON-LD and `lastmod` in `sitemap.xml`.
- New indexable page: add it to `sitemap.xml`, `llms.txt` and the footer.
- Link previews: each service page and the case study has its own image in `assets/img/og/`; the rest use
  `assets/img/og-image.png`. Text for every image is in `docs/redesign/og-template.html` (open it with
  `?page=NAME` at 1200x630 and screenshot the viewport). After changing one, LinkedIn's Post Inspector refreshes
  its cached preview.

## Writing

1. Copy `docs/templates/writing-post.html` to `writing/SLUG/index.html` and follow the steps in its top comment.
2. First post: switch `writing/index.html` from `noindex` to indexable and add `/writing/` to `sitemap.xml` and
   `llms.txt`.
3. Republishing from Substack: the canonical goes to the original. Better: publish here first and point the
   Substack copy's canonical here.

## Edit

- Copy: the page's `index.html`. Each section is marked with a comment.
- Look: `assets/css/tokens.css` only, unless the layout itself changes.
- Preview locally: `python3 -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765

## Things that go stale

- January 2027 availability: home (role card, Contact), `forward-deployed-engineer/` (hero note, In short, facts,
  FAQ), `llms.txt`.
- "Since May 2026" / "May 2026 – Present" for Auditdata: home Experience, `ai-enablement/`, `work/auditdata/`,
  `forward-deployed-engineer/`, `llms.txt`. When it ends, change all of them.
- `sitemap.xml` lastmod, JSON-LD `dateModified`, and the "Last updated" date on `/privacy/`.

## Revert to the old site

The previous version is tagged `v1-before-redesign`.

```
git checkout v1-before-redesign -- .
```

Old images (photos, icons) are only in that tag, for example:
`git show v1-before-redesign:public/ivan-blue.png > ivan-blue.png`
