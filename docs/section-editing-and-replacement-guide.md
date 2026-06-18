# Section editing and replacement guide

How to safely target, edit, replace, rebuild, or remove a public website section
in this starter. Public sections are **flexible presentation pieces** — they are
not locked to CodeStitch, and you can mix approaches per client.

This guide is about the public marketing sections only. It does **not** apply to
the contact form, the internal leads dashboard, the theme system, or shared
layout/includes — those are protected infrastructure (see [`../CLAUDE.md`](../CLAUDE.md)).

## The section pattern in this repo

Every section follows the same convention, which is what makes them swappable:

- **One top-level wrapper with one `id`**, e.g. `<section id="sbsr-1217">`,
  `<section id="services-1267">`, `<div id="cta-697">`.
- **One matching parent selector** in a SCSS file, e.g. `#sbsr-1217 { … }`.
- **Mobile-first**, with the section's larger-breakpoint and dark-mode blocks
  grouped under that same `id`.

Pages live in `src/index.html` and `src/content/pages/*.html`. Styles live in
`src/assets/sass/` — typically one SCSS file per page (`local.scss` is the home
page's below-the-fold styles, `critical.scss` the home above-the-fold), plus the
sitewide `root.scss`.

## 1. Identify a section in HTML

1. Open the page in `src/index.html` or `src/content/pages/`.
2. Find the commented banner (e.g. `<!-- Hero Section -->`) and the wrapping
   element with an `id`.
3. Note that `id` — it is the key to both the markup and the styles.

The home page sections, for reference, are: `#sbsr-1217` (hero), `#steps-1171`,
`#RPsbs-313`, `#RPsbsr-313`, `#services-1267`, `#services-1191`, `#meet-team-547`,
`#reviews-67`.

## 2. Locate its SCSS

- Find which stylesheet the page loads (in the page's `{% block head %}`), then
  search that file for the section `id`.
- For the home page, look in `src/assets/sass/local.scss` (and `critical.scss`
  for the first/hero section).
- Sitewide chrome (nav, footer, buttons, banner, CTA) lives in `root.scss`.

A quick search for `#the-section-id` across `src/assets/sass/` will land you on
the right block.

## 3. Keep one parent selector per section

- All of a section's rules should sit under its single `#id` parent selector.
- Don't scatter a section's styles across multiple unrelated blocks.
- Don't introduce global element selectors from inside a section (they leak).

## 4. Keep mobile-first structure

- Base styles go in `@media only screen and (min-width: 0…)`.
- Larger breakpoints (`min-width: 64rem` / `1024px`, etc.) layer on top and live
  **under the same section**, not in a separate "all desktop" dumping ground.
- Don't convert a section to desktop-first max-width queries.

## 5. Replace a section with custom HTML/SCSS

1. Remove the old section's markup (the whole `id` wrapper) from the page.
2. Add your new wrapper with a fresh, unique `id`.
3. Add a new parent-selector block in the page's SCSS, mobile-first.
4. Reuse theme variables (`var(--headerColor)`, `var(--bodyTextColor)`,
   `var(--primary)`, etc.) instead of literal hex.
5. Add a `body.dark-mode { #your-id { … } }` block for any surface that paints
   its own background/border/colour.
6. Remove the old section's now-unused SCSS block.

## 6. Replace a section with a CodeStitch section (optional)

CodeStitch is supported but **not required**. If you choose it:

1. Paste the stitch's HTML where the old section was, keeping its `id`.
2. Paste the stitch's SCSS into the page's stylesheet.
3. Re-check colours against this site's theme variables and add a dark-mode block
   if the stitch doesn't already match.
4. If the stitch is a navigation, preserve the existing `cs-ul-wrapper` /
   `eleventyNavigation` wiring (see the README's navigation notes) so active
   states keep working.

## 7. Rewrite/redesign one section with AI

- Give the AI **only** that section's markup + its SCSS block, and the theme
  variables from `root.scss` it should use.
- Tell it: keep the same (or a new unique) `id`, mobile-first, one parent
  selector, British English, no fake data, support dark mode via a
  `body.dark-mode` block.
- Tell it explicitly **not** to touch shared layout/includes, the lead system, or
  the theme system.
- Review the output for theme support and responsiveness before building.

## 8. Avoid breaking shared layout / includes

These are shared across all pages — changing them for one section is almost
always a mistake:

- `src/_includes/layouts/base.html` — `<head>`, meta, sitewide scripts.
- `src/_includes/sections/header.html` — nav (with `eleventyNavigation` wiring).
- `src/_includes/sections/footer.html`.
- `src/_includes/sections/cta.html` — the shared CTA (`#cta-697`).

If a section change *seems* to need a layout edit, stop and confirm it's really
sitewide.

## 9. Preserve dark mode

- Use theme CSS variables; don't hardcode colours that ignore the theme.
- Provide a `body.dark-mode` override for any new coloured surface.
- Test the section with the toggle in both states.
- Note the known behaviour: gradient (`background-image`) layers swap instantly
  rather than crossfading — that's by design (documented in `root.scss`).

## 10. Preserve theme transitions

- The crossfade comes from transition rules in `root.scss` applied to common
  themed elements (`main section`, headings, text, form controls, etc.). New
  standard elements inherit it automatically.
- Don't add `transition: none` or override those rules at the section level
  unless you're deliberately matching the reduced-motion behaviour.

## 11. Test section changes

- `npm start` and view the page; toggle dark mode.
- Check mobile (360px), tablet, desktop, including any dropdown/interaction.
- Confirm no console errors.
- `npm run build` to confirm SCSS compiles.
- Then the relevant parts of
  [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md).

## What not to touch when only changing a public section

- The contact form markup/script (`src/content/pages/contact.html`).
- `/internal/leads/` and `internal-leads.js` / `internal-leads.scss`.
- `src/_data/leadSystem.js` and the `window.LEAD_SYSTEM_CONFIG` wiring.
- `src/assets/js/dark.js` and the theme/transition rules in `root.scss`.
- Shared layouts/includes (unless the change is genuinely sitewide).
- `.eleventy.js`, `netlify.toml`, `robots.html`, `sitemap.html`.
