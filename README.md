# ivankyu.com

Personal site. Plain HTML and CSS, plus a blog (Writing) written in Markdown. GitHub Pages builds the repo with Jekyll on
every push to main: pages without front matter are copied as they are, and the Writing pages are generated from
`_posts/`. Nothing to install to publish. Five small scripts: the card-stack scroll effect on the home page, the
light/dark switch, the phone menu, analytics (cookie consent, click tracking, "Copy email" and "Copy link"), and the
Writing extras (section links, "On this page", search).

## What the site sells

Every page, and every post, serves one of two ways to work with me. Each post should make it obvious which one it is for.

1. **AI enablement consulting, for organizations.** Pages: `/ai-enablement/`, `/ai-readiness-audit/`, and the proof,
   `/work/` and `/work/health-tech-ai-enablement/`.
   - Readers: CTOs and engineering leads rolling out Claude Code and agentic coding; heads of support, sales and
     operations who want agents in their tools; leadership in regulated, GDPR-bound companies. In Norway, the Nordics
     and the EU, including organizations without engineers.
   - Offer: an AI-readiness audit, then a 30-day or 90-day implementation and enablement program, then an optional
     retainer.
   - Lead: "Email me about your company" (`data-lead="company"`). Topics: `ai-enablement`, `agentic-coding`, `ai-agents`.
2. **Forward Deployed Engineer and AI Engineer roles: hire me.** Page: `/forward-deployed-engineer/`.
   - Readers: founders, hiring managers and recruiters at AI companies, and at companies building AI teams. Full-time or
     contract, in Oslo, the Nordics, the EU or remote. Available from January 2027.
   - Lead: "Email me about a role" (`data-lead="role"`). Topic: `forward-deployed-engineering`; posts on
     `ai-agents` double as proof of building.

What makes the writing worth finding: first-hand work with real numbers, in a regulated company. Claude Code telemetry
from none to 24 developers in 22 hours, time to merge from 5 to 3 days, 4 support agents from discovery to live rollout. Generic AI
explainers are everywhere; what a buyer or a hiring manager can't find elsewhere is what happened when someone did the
work.

Phrases to aim for over time, in titles, descriptions and headings where they fit naturally:

- Consulting: AI enablement consultant (Norway, Oslo, Nordics), AI-readiness audit, AI roadmap, Claude Code rollout,
  AI KPIs for engineering teams, governance for AI-written code, AI support agents in HubSpot, AI agents for sales.
- Roles: Forward Deployed Engineer, what a Forward Deployed Engineer does, forward deployed AI engineer (Oslo,
  Europe), AI engineer contract.

## Structure

```
index.html                        home page
ai-enablement/index.html          service page, also the Google Ads landing page
ai-readiness-audit/index.html     service page: audit and 90-day roadmap
forward-deployed-engineer/        hiring page for FDE / AI Engineer roles
work/                             case study index
work/health-tech-ai-enablement/   AI enablement case study
work/collector-concierge-agent/   collector concierge agent
work/brand-audit-platform/        brand-audit and lead-gen platform
work/voice-chat-crm-agents/       voice and chat CRM agents
work/peppercoin/                  PepperCoin token sale and platform
writing/index.html                /writing/: its text; the list is built from _posts/ (noindex until the first post)
writing/topics/                   one small stub per topic page, /writing/topics/KEY/
_posts/                           the posts, in Markdown: YYYY-MM-DD-SLUG.md (see "Writing")
_data/topics.yml                  topics: name, description, and the service each one leads to
_data/authors.yml                 authors: bio box under posts, structured data, feed
_layouts/                         base (the whole <head>), post, writing (/writing/), topic
_includes/                        header, footer, Google tag, theme block (copies, see below), lists, contact, schema-*
_config.yml                       Jekyll settings, plus writing settings (thresholds, the email subscribe link)
Gemfile                           local preview only: the same Jekyll and plugins GitHub Pages runs
privacy/index.html                privacy policy: GA4, consent, cookies, rights
404.html                          page for old or broken links (noindex)
assets/css/tokens.css             design tokens: colors (light by default + dark), type scale, spacing, radius, motion
assets/css/site.css               layout and components: home sections, then subpages, footer, consent banner
assets/js/stack.js                pins the hero so the page slides over it, and makes the header name scroll to the top
assets/js/theme.js                the light/dark switch in the header (light is the default; see "Theme")
assets/js/menu.js                 closes the phone menu after a tap on a link (the menu itself is a popover, no script needed)
assets/js/analytics.js            cookie banner, generate_lead, outbound_click, share and article_read, Copy email and Copy link, attribution
assets/js/writing.js              Writing pages: section links in posts, "On this page" highlighting, search on /writing/
assets/diagrams/                  line diagrams (SVG, own light/dark colors: dark when the src ends in #dark), one per offer, step and case
assets/fonts/                     Schibsted Grotesk for everything (OFL.txt) and Familjen Grotesk for the hero headline (OFL-familjen-grotesk.txt), self-hosted, SIL OFL
assets/img/                       portrait (192 avatar, 960), favicon, apple-touch-icon, og-image (link preview)
assets/img/og/                    link previews for the service pages and the case study (posts: og/writing/)
docs/redesign/                    notes, og-template.html (the source of every link preview), hero-fonts.html (headline font test)
docs/templates/post.md            template for a post, with every front matter field explained (docs/ is not published)
favicon.ico                       48px icon at the root, where crawlers look first
robots.txt                        crawl rules (everything allowed, AI crawlers named)
sitemap.xml                       every indexable URL: static pages by hand, Writing pages added by Jekyll
feed.xml                          not in the repo: jekyll-feed builds it from _posts/ (Atom, the latest 20 posts)
llms.txt                          summary and page directory for AI assistants (llmstxt.org proposal); Jekyll adds the posts
```

## Blocks every page shares

The static pages don't use templates, so these are copied into each page. The Writing pages get the same blocks from
`_includes/` (google-tag.html, theme-init.html, header.html, footer.html). Change them everywhere at once:

- **Google tag**, at the top of `<head>` (the comment starts with `Google tag (GA4)`). It sets Consent Mode v2
  defaults to denied, re-applies a stored "granted" choice, then loads gtag.js for `G-0CM47J2MBZ` only when
  `window.location.hostname` is `ivankyu.com` or `www.ivankyu.com`.
- **Theme** block in `<head>`, right after the `color-scheme` and `theme-color` meta tags (see "Theme").
- The stylesheets and scripts in `<head>` (`theme.js`, `menu.js`, `analytics.js`), each with
  `?v={{ site.time | date: '%Y%m%d%H%M' }}` after the file name (see "Asset versions").
- **Header**: the menu button (`.menu-toggle`, phones only), the IK logo (`.brand`, an inline SVG: the letters are
  Young Serif, SIL OFL, turned into outlines, so no font file is loaded for it), the page links (`.site-nav`, with
  `id="site-menu" popover`), then the theme switch and "Get in touch" inside `.header-actions`. On subpages the links
  are Home, then the four service and case pages, then Blog; mark the current one with `aria-current="page"`. The home
  page has its own section links, then Blog. On phones the links open as a full-screen menu below the header: the
  browser's popover does the opening, closing, Esc and tap-outside; `menu.js` only closes it after a link is tapped.
  The 404 page has no links, so no menu button either.
- **Footer**: page links, profile links, Privacy, and the `Cookie settings` button (`data-consent-open`).

For a new page, copy the closest existing one: it already has all of the above, plus canonical, Open Graph,
Twitter and JSON-LD to adapt.

Pages that list posts (home, the three service pages, the case study) start with an empty front matter block (`---`
twice) and contain `{% include latest-posts.html ... %}`. Privacy and 404 have front matter too, for the asset
versions (404 also sets `permalink: /404.html`, or Jekyll would move it to `/404/`). The asset versions and the posts
list are all Jekyll touches on these pages. They must not contain `{{` or `{%` anywhere else.

### Asset versions

Every link to the CSS and JS ends in `?v=` plus the build time, so each push gives browsers (and Cloudflare, which
keeps them for 4 hours) a new URL. Without it, phones kept the old `site.css` for hours after a release and showed
new pages unstyled. A new page needs the same `?v=` on its stylesheet and script links, and front matter.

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

- Consent Mode v2, advanced mode: gtag.js loads on every production page (`ivankyu.com` and `www.ivankyu.com`) with
  all four consent types denied. Local, preview, and other hostnames skip the tag. Until the visitor accepts, Google
  gets cookieless pings only. Accept grants all four; Decline denies them, deletes `_ga`/`_gcl` cookies and drops
  stored campaign tags. The choice is kept in `localStorage` (`ik-consent`).
- **Leads:** every email link carries `data-track="lead-email"`, plus `data-lead` (`company` or `role`) and
  `data-cta` (where on the site it is). A click sends `generate_lead` with `method`, `lead_type`, `cta_location`,
  `page_path` and the campaign tags. Cloudflare email obfuscation rewrites `mailto:` hrefs at the edge, so the
  attribute is what counts; add it to any new email link. `data-track="none"` opts a link out.
- **Copy email:** for visitors without a mail app. A `<button class="copy-btn" data-copy-email hidden>` with the same
  `data-lead` and `data-cta` as an email link; the script shows it, copies the address and sends `generate_lead` with
  `method: "copy_email"`. The address itself is in `analytics.js` (Cloudflare obfuscates it in the HTML).
- **Outbound:** any link to another host sends `outbound_click` with `link_label` (`linkedin`, `github`, `substack`,
  or the hostname), `link_url`, `link_domain`, `cta_location`, `page_path`.
- **Writing:** share links under a post carry `data-share` (`linkedin`, `x`, `email`); a click sends `share` with
  `method`, never a lead or an outbound click. "Copy link" (`data-copy-link`) sends `share` with `method: "copy_link"`.
  When the end of a post's text (`data-read-end`) scrolls into view, `article_read` is sent once, with the topic.
  Leads from a post have `data-cta` `post-SLUG-company`, `post-SLUG-role` and so on, so GA4 shows which post they
  came from.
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
- When content changes: `dateModified` in the page's JSON-LD and `lastmod` in `sitemap.xml`. On the home page
  (`ProfilePage`) and the case study (`Article`), write JSON-LD dates with time and timezone
  (`2026-12-21T12:00:00+01:00`): Search Console flags a bare date as an invalid datetime.
- New indexable page: add it to `sitemap.xml`, `llms.txt` and the footer.
- Writing is automatic: each post gets its title, description, canonical, Open Graph and Twitter tags (with Slack's
  "Reading time" label), `BlogPosting` JSON-LD with breadcrumbs (and `FAQPage` when it has `faq:`), and is added to
  `/writing/`, its topic page, the home and service pages, `sitemap.xml`, `feed.xml` and `llms.txt`.
- Thin pages stay out of search: `/writing/` is noindex until the first post, and a topic page until it has
  `writing.topic_min_posts` posts (2). There are no tag, author or year pages on purpose: with a few posts each,
  they would be near-empty pages competing with the posts.
- Link previews: each service page and the case study has its own image in `assets/img/og/`; the rest use
  `assets/img/og-image.png`. Text for every image is in `docs/redesign/og-template.html` (open it with
  `?page=NAME` at 1200x630 and screenshot the viewport). After changing one, LinkedIn's Post Inspector refreshes
  its cached preview.

## Writing

Posts are Markdown files in `_posts/`, built by GitHub Pages. The structure follows the old augmentica-web blog
(posts with front matter, authors and categories as data), adapted to Jekyll. The menu calls it Blog; the pages and
URLs call it Writing (`/writing/`).

### How to publish a post

1. **Pick the reader and the question.** Which path is it for, company or role (see "What the site sells")? What
   would that person type into Google or ask ChatGPT? That question is the post's main phrase. Check the existing
   posts first: one post per question. Two posts after the same question compete with each other in search; update
   the older one instead.
2. **Create the file.** Copy `docs/templates/post.md` to `_posts/YYYY-MM-DD-SLUG.md`. The template explains every
   field. SLUG: 3 to 6 words with the main phrase, lowercase, hyphens, like `claude-code-rollout-kpis`. It becomes the
   URL, so never change it after publishing.
3. **Fill in the front matter.**
   - `title`: the main phrase near the start, about 60 characters or fewer, and what the reader gets.
   - `description`: about 140 to 155 characters, the answer in short and who it is for. It is the snippet in Google
     and the text under LinkedIn and Slack previews.
   - `topic`: one, picked by the reader you want rather than the subject. It decides the "Work with me" box.
   - `tags`: 3 to 6 (see "Tags").
   - `takeaways`: 3 to 5 lines that each make sense alone.
   - `faq`: 2 to 4 questions people actually ask (from calls, comments, Search Console), 1 to 3 sentences each.
   - `cta`: `company` or `role` when the post is clearly for one reader; leave it out to show both.
   - `featured: true` on the 2 or 3 posts that best show the work.
4. **Write it.** The template's body shows the formatting.
   - The first 2 or 3 sentences answer the question. Search snippets and AI assistants quote the opening most.
   - `##` headings phrased as questions or clear claims. Short paragraphs; lists and tables for steps and comparisons.
   - What you did, the numbers you measured, the tools by name (Claude Code, HubSpot, MCP), what you would do
     differently. That first-hand detail is what search engines reward and what convinces buyers.
   - 2 to 4 links to the site with descriptive text (the service page, the case study, related posts), and links to
     primary sources (docs, studies) for any claim you didn't measure yourself.
   - As long as a complete answer needs, without padding.
   - Images in `assets/img/writing/SLUG/`, compressed (under about 200 KB), with alt text and width and height.
5. **Make the link preview.** Open `docs/redesign/og-template.html?page=post&...` (see its top comment) at 1200x630,
   save the screenshot as `assets/img/og/writing/SLUG.png`, and set `image` and `image_alt`.
6. **Preview** (see "Edit"): the title, "On this page", every link, the preview image, and a phone-width window.
7. **Publish:** commit and push to main. It is live in about a minute, and `/writing/`, its topic page, the home and
   service pages, `sitemap.xml`, `feed.xml` and `llms.txt` update themselves.
8. **Right after publishing:**
   - Google Search Console: URL Inspection, then "Request indexing". Bing Webmaster Tools: URL Submission. (The first
     time only: submit `https://ivankyu.com/sitemap.xml` in both. Bing's index also serves Copilot and some AI search.)
   - LinkedIn: run the URL through the Post Inspector, then share it with the main idea and a number or two written in
     the post itself, not just the link.
   - Substack: post a short version that links to the full post here, rather than a full copy, which would compete
     with this page in search.
   - Link to the new post from 1 or 2 related older posts.
9. **After 2 to 4 weeks:** look at Search Console (queries, impressions, clicks, position) and GA4 (`article_read`,
   `share`, and `generate_lead` with `cta_location` starting `post-SLUG`).
   - Seen in search but rarely clicked: rewrite the title and description.
   - Read but no leads: make the topic's "Work with me" more specific, or link the service page earlier in the text.
   - Getting old: update the facts and set `last_modified_at`.

### Tags

3 to 6 per post, lowercase, with hyphens. Reuse an existing tag before inventing one, and prefer specific over
generic: `claude-code`, not `ai`. Tags don't get pages; they pick related posts, and go to the feed and
`article:tag`, so consistency matters more than number. The vocabulary so far (add to it when needed):

- Rollout and measurement: `ai-adoption`, `ai-readiness-audit`, `ai-roadmap`, `ai-kpis`, `telemetry`, `workshops`
- Engineering: `claude-code`, `agentic-coding`, `code-review`, `mcp`, `developer-productivity`
- Agents: `support-agents`, `voice-agents`, `sales-agents`, `hubspot`, `crm`, `rag`, `evals`, `llm-costs`
- Governance: `ai-governance`, `gdpr`, `regulated-industries`, `health-tech`
- Roles: `fde`, `ai-engineer`, `hiring`, `careers`

### SEO and reach, in short

- One question per post, and one post per question. Answer first.
- The main phrase in the title, slug, description, first paragraph and one `##` heading, written naturally. No
  repeating keywords for their own sake.
- First-hand experience and real numbers. No generic explainers and no unedited AI drafts: they don't rank, and they
  don't sell.
- Link posts to each other by hand. Posts and service pages already link to each other automatically.
- Never change a published slug. Update a post instead of writing a near-copy.
- A steady pace beats bursts: for example, 2 posts a month.
- Keep the name and roles the same everywhere (site, LinkedIn, Substack), so search engines and AI assistants
  connect the posts to the person and the services.
- The technical side (titles, canonical, structured data, sitemap, feed, `llms.txt`) is automatic: see "Discovery
  and SEO".

### Post ideas from work already on the site

- Company path: how to roll out Claude Code to an engineering team (`agentic-coding`); Claude Code usage telemetry,
  from none to 24 developers in 22 hours (`agentic-coding`); time to merge as a first AI KPI (`agentic-coding`);
  rules for AI-written code in a GDPR-bound company (`agentic-coding`); what an AI-readiness audit covers and what
  you get (`ai-enablement`); 4 HubSpot support agents in production (`ai-agents`); modelling what agents will cost
  before building them (`ai-agents`).
- Role path: what a Forward Deployed Engineer does (`forward-deployed-engineering`); a concierge agent with an evals
  harness, from spec to delivery (`forward-deployed-engineering`); from backend engineer to Forward Deployed Engineer
  (`forward-deployed-engineering`).

### How the Writing section works

**What a post page has:** topic, title, summary, author, dates and reading time; key takeaways; "On this page" (3 or more
`##` headings); the text; questions; share links; the author box; the topic's service ("Work with me"); 3 more posts
(same topic, then shared tags, then newest); the contact section.

**/writing/:** posts by year. From 4 posts: "Start here" (`featured: true`) and topic links. From 6 (`search_min_posts`):
a search box. "Get new posts" links the feed, LinkedIn and email (`writing.subscribe_url`).

**Topics** are in `_data/topics.yml`. Each has a page, `/writing/topics/KEY/`, from a stub in `writing/topics/`. To
add one: add it to the data file, copy a stub, and list it in the `topics` comment in `docs/templates/post.md`. Each
topic names the service page its readers should see, which is how every post links to the work it sells.

**Drafts:** put the file in `_drafts/` without a date and preview with `--drafts`. A post with a future date is not
published until a build after that date, and GitHub Pages only builds on a push.

**Republishing from Substack:** set `canonical_url` to the original. The post then credits it, and stays out of the
sitemap. Better: publish here first.

## Edit

- Copy: the page's `index.html`. Each section is marked with a comment.
- Look: `assets/css/tokens.css` only, unless the layout itself changes.
- **Preview locally.** The repo is the source, not the site: Jekyll builds the site into `_site/` (gitignored). Serving
  the repo folder itself with `python3 -m http.server` shows raw template code on the pages that list posts, and no
  feed or topic pages. Serve `_site/` instead.
  - Once: `brew install ruby@3.3`, then in the repo `export PATH="/opt/homebrew/opt/ruby@3.3/bin:$PATH"`,
    `bundle config set --local path vendor/bundle` and `bundle install`.
  - Each time (with that PATH set):
    `bundle exec jekyll build && python3 -m http.server 8765 --bind 127.0.0.1 --directory _site`,
    then open http://127.0.0.1:8765. Rebuild after each change.
  - Or let Jekyll rebuild on every save and reload the browser: `bundle exec jekyll serve --livereload --port 8765`.
    Add `--drafts` to see drafts.

## Things that go stale

- January 2027 availability: home (role card, Contact), `forward-deployed-engineer/` (hero note, In short, facts,
  FAQ), `llms.txt`, and "What the site sells" in this README.
- "May 2026 – Dec 2026" for the health-tech SaaS engagement: home Experience, `ai-enablement/`,
  `work/health-tech-ai-enablement/`, `forward-deployed-engineer/`, `llms.txt`, the author bio in `_data/authors.yml`.
  The parent self-employed block stays "Sep 2025 – Present" while Ivan is available for new engagements.
- `sitemap.xml` lastmod for the static pages, JSON-LD `dateModified`, and the "Last updated" date on `/privacy/`.
  Posts: `last_modified_at` when one changes; their sitemap and feed dates follow.

## Revert to the old site

The previous version is tagged `v1-before-redesign`.
```
git checkout v1-before-redesign -- .
```

Old images (photos, icons) are only in that tag, for example:
`git show v1-before-redesign:public/ivan-blue.png > ivan-blue.png`
