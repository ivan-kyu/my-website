# ivankyu.com

Personal site. Plain HTML and CSS, no build step. One small optional script for the card-stack scroll effect. GitHub Pages serves the repo root.

## Structure

```
index.html              all page content
assets/css/tokens.css   design tokens: colors (light + dark), type scale, spacing, radius, motion
assets/css/site.css     layout and components, in page order
assets/js/stack.js      pins the hero so the page slides over it (site works without it)
assets/diagrams/        line diagrams (SVG, own light/dark colors), one per offer, step and case
assets/fonts/           Schibsted Grotesk (self-hosted, SIL OFL, see OFL.txt)
assets/img/             portrait (192 avatar, 960), favicon, apple-touch-icon, og-image (link preview)
docs/redesign/          notes and the og-image source (excluded from the live site by _config.yml)
404.html                page for old or broken links (noindex)
favicon.ico             48px icon at the root, where crawlers look first
robots.txt, sitemap.xml crawl rules (everything allowed) and the one URL
llms.txt                plain-language summary for AI assistants (llmstxt.org proposal)
```

## Discovery and SEO

- `index.html` head: title, description, canonical, robots directives, Open Graph and Twitter tags,
  `rel="me"` identity links, and JSON-LD (`WebSite`, `ProfilePage`, `Person`).
- When the content changes, update `dateModified` in the JSON-LD and `lastmod` in `sitemap.xml`.
- Outside the repo (needs your accounts): Cloudflare "Always Use HTTPS", Google Search Console and
  Bing Webmaster Tools with the sitemap submitted, and ivankyu.com as the website on LinkedIn and GitHub.

## Edit

- Copy: `index.html`. Each section is marked with a comment.
- Look: `assets/css/tokens.css` only, unless the layout itself changes.
- Preview locally: `python3 -m http.server 8765 --bind 127.0.0.1`, then open http://127.0.0.1:8765

## Things that go stale

- January 2027 is mentioned in the role card (Two ways to work with me) and in Contact.
- The Auditdata line in Experience says "May 2026 – Present". From January 2027, change it to "May 2026 – Dec 2026".
- `sitemap.xml` lastmod and the JSON-LD `dateModified`.

## Revert to the old site

The previous version is tagged `v1-before-redesign`.

```
git checkout v1-before-redesign -- .
```

Old images (photos, icons) are only in that tag, for example:
`git show v1-before-redesign:public/ivan-blue.png > ivan-blue.png`
