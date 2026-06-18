# CLAUDE.md — Monsoni frontend

Project-level instructions for Claude Code working in this repository. Read this
before making any change. For the longer "why", see [`docs/index.md`](docs/index.md).

## What this repo is

`monsoni` is the **frontend / static-site** half of a two-repo smart-website
product. It is an Eleventy (11ty) static site that doubles as a **reusable
client starter**: duplicate it, re-brand it, swap the public sections, point the
lead system at a client backend, and deploy.

The backend lives in a **separate repo**, `monsoni-lead-engine`, and is **not**
present here. Treat it as an external companion dependency. See
[`docs/backend-boundary-and-api-assumptions.md`](docs/backend-boundary-and-api-assumptions.md).

The reusable business layer to protect is the **smart-website infrastructure**:
the public contact form, the frontend lead-system config, the internal leads
dashboard, the dark/light theme system, and the build/deploy flow. The public
marketing sections are flexible presentation pieces and may be edited, replaced,
rebuilt, or removed per client.

## Stack overview

- **Generator:** Eleventy 3.x (`.eleventy.js`), Nunjucks (`njk`) HTML templates.
- **Styling:** SASS in `src/assets/sass/` → compiled to `public/assets/css/`
  via the processor in `src/config/processors/sass.js` (PostCSS: autoprefixer +
  cssnano). **Never edit `public/` or `assets/css/` by hand.**
- **JavaScript:** plain JS in `src/assets/js/`, bundled/minified by esbuild via
  `src/config/processors/javascript.js`.
- **Images:** `@codestitchofficial/eleventy-plugin-sharp-images` (`{% getUrl %}`).
- **Blog CMS:** Decap CMS under `src/admin/` (optional per client).
- **Deploy:** Netlify (`netlify.toml`), publishes `public/`. Lighthouse + cache plugins.
- **Section markup:** based on the CodeStitch Intermediate kit, but CodeStitch is
  **not mandatory** — sections can be custom HTML/SCSS. See
  [`docs/section-editing-and-replacement-guide.md`](docs/section-editing-and-replacement-guide.md).

## Key commands

```bash
npm install            # install dependencies
npm start              # dev: Eleventy --serve (DEV) + Decap server, http://localhost:8080
npm run build          # production build to public/ (ELEVENTY_ENV=PROD, minified)
npm run preview        # production build, served locally
```

There is no separate lint or unit-test command. "Tests" for this repo are the
production build plus the manual QA checklist in
[`docs/pre-launch-qa-checklist.md`](docs/pre-launch-qa-checklist.md).

## Repo structure (essentials)

```
src/
  _data/
    client.js            # brand name, email, domain, phone/address/socials (mostly empty by design)
    leadSystem.js        # PUBLIC lead config: endpoint, tokenStorageKey, csvFilenamePrefix
  _includes/
    layouts/base.html    # <head>, header/footer includes, theme + nav scripts
    layouts/post.html    # blog post layout
    sections/            # header.html, footer.html, cta.html (shared, sitewide)
    components/          # schema + featured-posts partials
  internal/leads.html    # internal leads dashboard (noindex, excluded from collections)
  content/pages/         # public pages (services, about, contact, legal, portfolio…)
  content/blog/          # Decap-managed markdown posts
  assets/js/             # dark.js, nav.js, internal-leads.js
  assets/sass/           # root.scss (theme + globals), critical.scss, local.scss, per-page + internal-leads.scss
  admin/                 # Decap CMS config
  config/                # Eleventy plugins, processors, filters
  index.html, robots.html, sitemap.html, _redirects
.eleventy.js, netlify.toml
```

## Guardrails — public site

- **Do not redesign the live site or rewrite the stack.** This is a duplicate-and-
  re-brand starter, not a rebuild target.
- **No public pricing or package tiers** unless the user explicitly asks.
- **No fake testimonials, results, social proof, clients, phone numbers, or
  addresses.** Where a client value is unknown, leave it empty rather than
  inventing a placeholder — `client.js` deliberately uses empty/`null` so the
  schema components render nothing.
- **Contact-form-only contact route.** The public email is intentionally *not*
  rendered as a `mailto:` route; visitors go through `/contact/`. Do not restore
  a public email/phone route unless explicitly asked.
- **British English** in copy and docs.

## Section-editing rules

- One section = one top-level `id` (e.g. `#sbsr-1217`, `#cta-697`) with one
  matching parent selector block in SCSS. Keep it that way.
- **Mobile-first:** base styles in `@media (min-width: 0…)`, layer larger
  breakpoints on top. Keep a section's media queries grouped under that section.
- Avoid deep nesting and repeated long selector prefixes; prefer one parent
  selector per section.
- Editing one public section should not require touching shared layouts/includes
  (`base.html`, `header.html`, `footer.html`), `root.scss`, or the lead system.
- Full process: [`docs/section-editing-and-replacement-guide.md`](docs/section-editing-and-replacement-guide.md).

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

## Internal leads dashboard — protection rules

- `src/internal/leads.html` is **noindex, nofollow**, excluded from collections
  and the sitemap, and hidden from public nav. Keep it that way.
- The dashboard URL being hidden is **not** the security boundary — the backend
  Bearer-token check is. Never weaken either.
- `src/assets/js/internal-leads.js` stores the admin token only in
  `sessionStorage`. **Never hardcode the admin token** anywhere in this repo.
- Do not edit the dashboard, its JS, or its SCSS in a documentation/re-brand pass.

## Lead-system frontend — protection rules

- `src/_data/leadSystem.js` holds **public** config only: `endpoint`,
  `tokenStorageKey`, `csvFilenamePrefix`. No secrets.
- For a new client, **change `endpoint`** to that client's backend, plus the
  `tokenStorageKey` and `csvFilenamePrefix`. A cloned site left pointing at
  `monsoni-lead-engine.onrender.com` will send the new client's leads to Monsoni.
- The public form (`src/content/pages/contact.html`) and the dashboard both read
  `window.LEAD_SYSTEM_CONFIG`, injected from `leadSystem.js`. Do not change the
  field contract (`name`, `email`, `phone`, `findUs`, `message`) without also
  updating the backend boundary doc. See
  [`docs/frontend-lead-system-map.md`](docs/frontend-lead-system-map.md).

## Backend boundary warning

- `monsoni-lead-engine` is external and not in this repo. Do not invent backend
  internals. If an endpoint, env var, or behaviour cannot be confirmed from this
  repo, mark it `to confirm in monsoni-lead-engine`.
- The canonical lead API wire format is the backend contract
  `monsoni-lead-engine/contracts/lead-api.v1.json` (readable at
  `../monsoni-lead-engine/contracts/lead-api.v1.json` when both repos are
  siblings). Frontend docs reference it; do **not** copy, symlink, submodule, or
  redefine it here. Any frontend change to lead request keys, response handling,
  admin auth, status values, or dashboard field expectations must be checked
  against that contract; backend API changes update the contract first, then this
  repo follows.
- Never document or commit real secrets (`ADMIN_API_TOKEN`, Supabase keys, Resend
  keys, `.env` values). Use placeholders such as
  `ADMIN_TOKEN=<set in deployment environment>`.
- For how this frontend and `monsoni-lead-engine` are deployed together as one
  client system — setup order, cross-repo values that must match, and
  lead-misrouting prevention — see
  [`docs/full-client-smart-website-deployment.md`](docs/full-client-smart-website-deployment.md)
  and the quick
  [`docs/frontend-backend-integration-checklist.md`](docs/frontend-backend-integration-checklist.md).
  Start a new client clone from the ordered operator runbook
  [`docs/new-client-cross-repo-provisioning-checklist.md`](docs/new-client-cross-repo-provisioning-checklist.md),
  which threads those docs into one tick-box sequence.

## Files / routes not to break

- `/contact/` (public form) and its inline submit script.
- `/internal/leads/` and `internal-leads.js` / `internal-leads.scss`.
- `src/_data/client.js`, `src/_data/leadSystem.js`.
- `src/_includes/layouts/base.html`, `sections/header.html`, `sections/footer.html`.
- `src/assets/sass/root.scss`, `src/assets/js/dark.js`.
- `robots.html`, `sitemap.html`, `.eleventy.js`, `netlify.toml`.

## QA before committing

1. `npm run build` passes.
2. No console errors on key pages (home, a service page, `/contact/`, `/internal/leads/`).
3. No lorem/placeholder/fake data introduced.
4. No public email/phone route reintroduced unintentionally.
5. Dark/light toggle and theme crossfade still work.
6. Contact form still posts to the configured endpoint; dashboard still loads.
7. Mobile / tablet / desktop widths still hold.
8. Full list: [`docs/pre-launch-qa-checklist.md`](docs/pre-launch-qa-checklist.md).

## Git / branch / commit rules

- Run `git status` first. Work on a small, clearly named branch — never commit
  straight to `main` without being asked.
- **Do not push** unless explicitly asked.
- Keep commits scoped; report files changed and commands run.
- Before committing, confirm `git diff --name-only` matches the intended scope.

## When to ask before acting

Ask first when a request would: redesign the site, change the stack, add
dependencies, restore a public email/phone route, add pricing, touch the lead
system / dashboard / theme system, or change the frontend↔backend field contract.

## What not to change without explicit permission

The contact form, `/internal/leads/`, the dashboard JS/SCSS, the dark-mode
system, theme transitions, the API field contract, and `leadSystem.js`'s shape.
These are the reusable business infrastructure.
