# CLAUDE.md — Monsoni

Project instructions for Claude Code. Read before making any change. The README
covers commands, structure and the contact form setup.

## What this repo is

The live website for Monsoni (monsoni.net), the owner's own business. It is not a
client template; client sites start from a separate template repo. Eleventy
(11ty) with Nunjucks templates and SASS, deployed on Netlify. The contact form
uses **Netlify Forms**; there is no backend, database, or API key.

## Key commands

```bash
npm install            # install dependencies
npm start              # dev: Eleventy --serve (DEV) + Decap server, http://localhost:8080
npm run build          # production build to public/ (ELEVENTY_ENV=PROD, minified)
npm run preview        # production build, served locally
```

There is no lint or unit-test command. Verification is a clean `npm run build`
plus checking the affected pages in the browser.

## Stack notes

- SASS in `src/assets/sass/` compiles to `public/assets/css/` via
  `src/config/processors/sass.js`. **Never edit `public/` by hand.**
- JS in `src/assets/js/` is bundled by esbuild via `src/config/processors/javascript.js`.
- Images go through `@codestitchofficial/eleventy-plugin-sharp-images` (`{% getUrl %}`).
- Class and ID names use the `mon-` prefix (e.g. `.mon-container`, `.mon-title`,
  `#mon-navigation`). New sections and components follow the same prefix.

## Guardrails — public site

- **Do not redesign the site or rewrite the stack** unless asked.
- **No public pricing or package tiers** unless the user explicitly asks.
- **No fake testimonials, results, social proof, clients, phone numbers, or
  addresses.** Where a value is unknown, leave it empty — `client.js` deliberately
  uses empty/`null` so the schema components render nothing.
- **Contact-form-only contact route.** The email is intentionally *not* rendered
  as a `mailto:` link; visitors go through `/contact/`. Do not restore a public
  email/phone route unless explicitly asked.
- **British English** in copy and docs.

## Section-editing rules

- One section = one top-level `id` (e.g. `#hero`, `#cta`) with one
  matching parent selector block in SCSS. IDs are descriptive, with no
  catalogue numbers. The shared image/text layout is `#split` /
  `#split-reverse`, with `-2`, `-3` suffixes for repeats on the same page.
- **Mobile-first:** base styles in `@media (min-width: 0…)`, larger breakpoints
  layered on top, grouped under that section.
- Avoid deep nesting and repeated long selector prefixes.
- Editing one section should not require touching `base.html`, `header.html`,
  `footer.html`, `root.scss`, or the contact form.

## Dark/light mode + theme transitions

- Theme is a `body.dark-mode` class toggled by `src/assets/js/dark.js`, persisted
  in `localStorage` under `theme`, defaulting to `prefers-color-scheme`.
- Colours come from CSS variables in `src/assets/sass/root.scss` (`:root` for
  light, `body.dark-mode` for overrides). New sections should use these variables
  and provide a `body.dark-mode` block, not hardcoded hex that ignores theme.
- A crossfade transition is applied to themed surfaces/text in `root.scss`;
  gradient (`background-image`) layers swap instantly by design. Reduced-motion
  is respected. **Do not edit the theme toggle, transition rules, or `dark.js`**
  unless the task is specifically about the theme system.

## Contact form (Netlify Forms)

- `src/content/pages/contact.html` keeps `data-netlify="true"`,
  `netlify-honeypot="bot-field"`, the hidden honeypot field, and the hidden
  `form-name` input whose value matches the form's `name` (`contact`).
- The inline script posts the form URL-encoded to `/` and shows the result in
  `#form-status`. Fields and copy can change; keep that mechanism.
- Submissions are viewed in the Netlify dashboard under Forms → contact. Email
  notifications need a paid Netlify plan and are not set up.
  Never add API keys, tokens, or `.env` values to this repo.

## Files / routes not to break

- `/contact/`, its Netlify attributes, and its inline submit script.
- `src/_data/client.js`.
- `src/_includes/layouts/base.html`, `sections/header.html`, `sections/footer.html`.
- `src/assets/sass/root.scss`, `src/assets/js/dark.js`.
- `robots.html`, `sitemap.html`, `.eleventy.js`, `netlify.toml`.

## QA before committing

1. `npm run build` passes.
2. No console errors on key pages (home, a service page, `/contact/`).
3. No lorem/placeholder/fake data introduced.
4. No public email/phone route reintroduced unintentionally.
5. Dark/light toggle and theme crossfade still work.
6. Built `/contact/` form still has `data-netlify="true"` and the hidden `form-name` input.
7. Mobile / tablet / desktop widths still hold.

## Git / branch / commit rules

- Run `git status` first. Work on a small, clearly named branch — never commit
  straight to `main` without being asked.
- **Do not push** unless explicitly asked.
- Keep commits scoped; report files changed and commands run.
- Before committing, confirm `git diff --name-only` matches the intended scope.

## When to ask before acting

Ask first when a request would: redesign the site, change the stack, add
dependencies, restore a public email/phone route, add pricing, or touch the
contact form's Netlify wiring or the theme system.
