---
# Post template. Not published: docs/ is excluded from the site (_config.yml).
#
# To publish: copy this file to _posts/YYYY-MM-DD-SLUG.md, fill it in, delete these comments and the
# fields you don't need, then push to main. GitHub Pages builds it in about a minute.
#   - SLUG: short, lowercase, hyphens, with the words people search for: claude-code-rollout-kpis.
#     It becomes the URL, /writing/SLUG/. Don't change it after publishing.
#   - YYYY-MM-DD: the publish date. A future date is not published until a build after that day.
#   - Drafts: put the file in _drafts/ (no date in the name) and preview with --drafts (README, "Edit").
#
# Everything else is automatic: the /writing/ list, the topic page, the home and service pages
# ("Latest writing"), sitemap.xml, feed.xml, llms.txt, structured data and link previews.

# Required
title: "How to measure a Claude Code rollout"
#   The h1 and the browser tab. About 60 characters or fewer; put the main search phrase near the start.
description: "One or two sentences: what this post answers, for whom. About 155 characters or fewer."
#   Search result snippet, link previews, the lead under the title, and the summary in lists and llms.txt.
topic: agentic-coding
#   One key from _data/topics.yml: ai-enablement, agentic-coding, ai-agents, forward-deployed-engineering.
#   Sets the topic page, "Work with me" under the post, and related posts.

# Optional
tags: [claude-code, telemetry, ai-kpis]
#   3 to 6, lowercase, hyphens. Reuse the list in README ("Writing", "Tags") before inventing one. Used for
#   related posts, the feed and article:tag. There are no tag pages.
#   Before writing: README, "Writing", "How to publish a post" (the reader, the question, SEO and reach).
# seo_title: "A longer or different title for the browser tab and search results"
# og_title: "Title for link previews. Defaults to title."
# title_suffix: false
#   Skip the " | Ivan Kyuchukov" suffix on the browser tab when the title is already long.
# last_modified_at: 2027-02-01
#   When you change the post in a way that matters. Shows "Updated", and goes to the sitemap and feed.
# featured: true
#   Pins the post in "Start here" on /writing/ (once there are 4 posts).
# image: /assets/img/og/writing/SLUG.png
# image_alt: "Writing: How to measure a Claude Code rollout. Ivan Kyuchukov."
#   Link preview, 1200x630. Make one with docs/redesign/og-template.html?page=post&... (see its top
#   comment). Without it, the site's default preview is used.
# cta: company
#   Which contact paths end the post: company, role or both (the default).
# toc: false
#   Hides "On this page", which otherwise shows once the post has 3 or more ## headings.
# canonical_url: https://business.ivankyu.com/p/SUBSTACK-SLUG
#   Only for a post first published somewhere else: search engines credit the original, the post shows
#   "First published at ...", and it stays out of sitemap.xml. Better: publish here first.
# noindex: true
#   Keeps the post out of search results and sitemap.xml, but it is still listed on the site.

takeaways:
#   3 to 5 short points, shown in a box above the text. Readers skim them first, and search and AI
#   assistants quote them. Markdown works: **bold**, [links](/ai-enablement/).
  - Set up usage telemetry before the pilot starts, not after it.
  - Agree on one AI KPI with leadership, for example time to merge.
  - Write down the rules for AI-written code.

faq:
#   Optional. Questions people actually ask, answered in 1 to 3 sentences. Shown under the post and
#   sent to search engines as FAQ structured data, with the same text.
  - q: What should you measure first in a Claude Code rollout?
    a: Usage. Without it, every other number is a guess.
---

Open with the answer: who this is for and what they will know by the end. Two or three sentences.
Search engines and AI assistants quote the first paragraph more than any other.

## A heading that is a question or a clear claim

Each `##` section answers one thing, and becomes an entry in "On this page". Use `###` inside a
section if needed. Don't use `#`: the title is the page's only h1.

Use real numbers only, the way the rest of the site does. Link to the page that sells the work where it
fits naturally, like [AI enablement](/ai-enablement/) or the [health-tech case study](/work/health-tech-ai-enablement/).

## Formatting that works

- Lists like this one
- **Bold** for the words a skimmer should catch
- `inline code`, and fenced code blocks with a language for highlighting:

```python
def time_to_merge(pr):
    return (pr.merged_at - pr.opened_at).days
```

| Tables | scroll sideways on phones |
|---|---|
| Before | After |

> A quote, for something someone said.

Images go in assets/img/writing/SLUG/. Always write the alt text, and give the size so the page doesn't
jump while it loads:

![What the image shows, for someone who can't see it](/assets/img/writing/SLUG/diagram.png){: width="1200" height="800" loading="lazy" }

## End with the next step

What should the reader do now? The "Work with me" box for the topic and the contact section follow
automatically.
