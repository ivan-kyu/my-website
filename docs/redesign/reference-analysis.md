# Reference analysis: krisdimitrov.com (captured 2026-12-17)

Inspiration only. Nothing here gets copied (copy, diagrams, layout specifics, brand).

## What it is
Single page, Vite build, ~10k px tall on desktop. Sections: header, hero, services (4), selected work (carousel), clients (logo row), experience (timeline), about, contact, footer. GA4 + GTM loaded.

## Design system (measured)
- **Type:** system-ui only (no web fonts, fast). Fluid sizes via `clamp()`:
  display `clamp(3rem, 1.6rem + 5.6vw, 7.5rem)`, h2 `clamp(2.25rem, …, 4.75rem)`, lead ~19-24px, body 17px.
  Tight tracking on big type (-0.025em display, -0.021em h2), line-height 1.0 on display.
- **Color:** near-white `#fbfbfd` bg, two tinted alt surfaces (`#f3f4f7`, `#e9ebf0`), white cards, ink `#14161c`, two greys for secondary text, one blue accent (eyebrows, links), one green for CTAs only. Full dark-mode token set via `prefers-color-scheme`.
- **Eyebrow pattern:** small blue semibold label above every big heading ("Services", "Selected work").
- **Shape:** large radius cards, pill buttons, soft two-layer shadows, hairline dividers at 10% ink.
- **Tokens:** everything is CSS custom properties with light/dark pairs. Clean.

## Motion (all subtle, all respect `prefers-reduced-motion`)
- Hero lines start grey and "light up" to ink as you scroll (opacity of an overlay span, scroll-linked).
- Hero is sticky; the next section slides over it as a sheet with rounded top corners and an upward shadow.
- Services: sticky left panel with a simple line diagram that swaps per service + numbered index with a progress rail; right column scrolls.
- Work: coverflow-style carousel, side cards blurred.
- Section backgrounds cross-fade between tones (0.4s) as you enter "deep" sections.
- Buttons: `.pressable` scale-down on press (0.1s). Standard easings, no bounce.

## Content patterns worth borrowing
- Hero = 3 short declarative lines + 1 plain paragraph + 1 primary + 1 text link + tiny byline with photo.
- Each service block: problem headline, "When it fits:", "How I'd approach it" (3 bullets), one real example line, "Ways to engage", CTA.
- Contact = two cards for two audiences (client vs role/project). Maps directly to Ivan's two directions.
- Experience: big year range left, role narrative right. Few metrics, written as prose.

## What not to borrow for Ivan
- "Book a free intro call" funnel wording (brief forbids discovery-call funnels).
- Client logo row (brief forbids logos / "trusted by").
- 10k px of scroll; Ivan's brief wants concise. Aim for roughly half.
- The specific line-diagram style and the green/blue palette as-is.

## Screenshots
Local only, in `.playwright-mcp/` (gitignored): `kris-01-hero.png` … `kris-07-mobile-hero.png`.
