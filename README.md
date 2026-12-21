# ivankyu.com

Personal site. Plain HTML and CSS, plus a blog (Writing) written in Markdown. GitHub Pages builds the repo with Jekyll on
every push to main: pages without front matter are copied as they are, and the Writing pages are generated from
`_posts/`. Nothing to install to publish. Four small scripts: the card-stack scroll effect on the home page, the
light/dark switch, analytics (cookie consent, click tracking, "Copy email" and "Copy link"), and the Writing extras
(section links, "On this page", search).

## Structure

```
index.html                        home page
ai-enablement/index.html          service page, also the Google Ads landing page
ai-readiness-audit/index.html     service page: audit and 90-day roadmap
forward-deployed-engineer/        hiring page for FDE / AI Engineer roles
work/auditdata/index.html         case study (work/index.html only redirects to /#work)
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
assets/js/analytics.js            cookie banner, generate_lead, outbound_click, share and article_read, Copy email and Copy link, attribution
assets/js/writing.js              Writing pages: section links in posts, "On this page" highlighting, search on /writing/
assets/diagrams/                  line diagrams (SVG, own light/dark colors: dark when the src ends in #dark), one per offer, step and case
assets/fonts/                     Schibsted Grotesk (self-hosted, SIL OFL, see OFL.txt)
assets/img/                       portrait (192 avatar, 960), favicon, apple-touch-icon, og-image (link preview)
assets/img/og/                    link previews for the service pages and the case study (posts: og/writing/)
docs/redesign/                    notes, and og-template.html: the source of every link preview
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
  defaults to denied, re-applies a stored "granted" choice, then loads gtag.js for `G-0CM47J2MBZ`.
- **Theme** block in `<head>`, right after the `color-scheme` and `theme-color` meta tags (see "Theme").
- `<script src="/assets/js/theme.js" defer>` and `<script src="/assets/js/analytics.js" defer>` in `<head>`.
- **Header** on subpages (five page links, the last one Blog; mark the current one with `aria-current="page"`), then
  the theme switch and "Get in touch" inside `.header-actions`. The home page has its own section links, then Blog.
- **Footer**: page links, profile links, Privacy, and the `Cookie settings` button (`data-consent-open`).

For a new page, copy the closest existing one: it already has all of the above, plus canonical, Open Graph,
Twitter and JSON-LD to adapt.

Pages that list posts (home, the three service pages, the case study) start with an empty front matter block (`---`
twice) and contain `{% include latest-posts.html ... %}`. That is all Jekyll touches on them. They must not contain
`{{` or `{%` anywhere else.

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
- When content changes: `dateModified` in the page's JSON-LD and `lastmod` in `sitemap.xml`.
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
(posts with front matter, authors and categories as data), adapted to Jekyll.

**Publish a post**

1. Copy `docs/templates/post.md` to `_posts/YYYY-MM-DD-SLUG.md`. The template explains every field.
2. Fill in `title`, `description` and `topic`; add `takeaways`, `faq` and `tags` if they help.
3. Optional: a link preview image (`image:`) from `docs/redesign/og-template.html?page=post&...`.
4. Preview it (see "Edit"), then push to main. It is live in about a minute.

Everything else updates itself. After the first post: submit `https://ivankyu.com/sitemap.xml` in Google Search Console
and Bing Webmaster Tools (Bing's index also serves Copilot and some AI search), and refresh the link with LinkedIn's Post
Inspector before sharing.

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
  FAQ), `llms.txt`.
- "Since May 2026" / "May 2026 – Present" for Auditdata: home Experience, `ai-enablement/`, `work/auditdata/`,
  `forward-deployed-engineer/`, `llms.txt`, the author bio in `_data/authors.yml`. When it ends, change all of them.
- `sitemap.xml` lastmod for the static pages, JSON-LD `dateModified`, and the "Last updated" date on `/privacy/`.
  Posts: `last_modified_at` when one changes; their sitemap and feed dates follow.

## Revert to the old site

The previous version is tagged `v1-before-redesign`.

```
git checkout v1-before-redesign -- .
```

Old images (photos, icons) are only in that tag, for example:
`git show v1-before-redesign:public/ivan-blue.png > ivan-blue.png`
