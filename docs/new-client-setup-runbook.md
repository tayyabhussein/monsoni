# New client setup runbook (frontend)

A practical guide to turning a duplicate of this repo into a new client's
frontend. This is the **frontend** runbook. When you also stand up the client
backend, follow [`client-clone-playbook.md`](client-clone-playbook.md) alongside
it. For the fast version, see
[`new-client-in-60-minutes.md`](new-client-in-60-minutes.md).

Every exact value/path lives in
[`template-configuration-map.md`](template-configuration-map.md) — keep that open
while you work.

## Pre-start checklist

- [ ] Client brand name, and how it should appear in copy and the `<title>`.
- [ ] Final or staging domain (with `https://`, no trailing slash).
- [ ] Contact email for schema/internal use (not rendered as a public route).
- [ ] Logo files (light/dark or single transparent PNG) + favicon source.
- [ ] Brand colours / palette direction.
- [ ] Which services/pages this client needs (keep, edit, add, remove).
- [ ] Client backend status: will `monsoni-lead-engine` be cloned for them now,
      later, or is there an existing endpoint to point at?
- [ ] Legal: who supplies privacy policy / terms content.

## Copy / branding inputs needed

- Brand name and tagline.
- Hero copy and primary CTA wording.
- Per-service descriptions.
- About content.
- Any testimonials/case studies that are **real** (never invent these).
- Footer wording and which links appear.

## Files / data likely to change

| Area | File(s) |
| --- | --- |
| Brand, email, domain | `src/_data/client.js` |
| Lead config | `src/_data/leadSystem.js` |
| Home page | `src/index.html` |
| Public pages | `src/content/pages/*.html` |
| Shared header/footer/CTA | `src/_includes/sections/*.html` |
| Theme palette | `src/assets/sass/root.scss` (variables only) |
| Per-page styles | `src/assets/sass/*.scss` |
| Metadata defaults | `src/_includes/layouts/base.html` (uses `client.js`) |
| Robots/sitemap | `src/robots.html`, `src/sitemap.html` (driven by `client.domain`) |

## Logo / image replacement checklist

- [ ] Replace `src/assets/images/logo-black.png` (referenced by header, footer,
      and OG fallback in `base.html`). Keep the filename or update every reference.
- [ ] Confirm logo dimensions in `header.html` / `footer.html` match the new asset
      (width/height attributes).
- [ ] Replace favicons in `src/assets/favicons/` (use realfavicongenerator.net) and
      check `site.webmanifest` name/branding.
- [ ] Replace hero/section images in `src/assets/images/` (the home hero currently
      uses `cyber-city-01.webp` via `{% getUrl %}` — swap and re-check `srcset`).
- [ ] Compress SVGs in `src/assets/svgs/` if you add any.

## Metadata / SEO replacement checklist

- [ ] `src/_data/client.js`: `name`, `email`, `domain`.
- [ ] Per-page `title` and `description` front matter on every page in
      `src/content/pages/` and `src/index.html`.
- [ ] OG image fallback in `base.html` (`/assets/images/logo-black.png`) if you
      rename the logo.
- [ ] `theme-color` meta in `base.html` if the palette changes materially.
- [ ] Confirm `robots.html` and the generated `sitemap.xml` use the new domain
      (both read `client.domain`).

## Public section replacement / adaptation process

For each section, decide: keep & re-copy, edit, replace, rebuild, or remove.
Then follow
[`section-editing-and-replacement-guide.md`](section-editing-and-replacement-guide.md).
Key rules:

- One section = one `id` + one parent SCSS selector; keep media queries grouped.
- Mobile-first; reuse theme variables; add a `body.dark-mode` block for any new
  coloured surface.
- Don't touch shared layout/includes or the lead system just to change a section.

## Contact form configuration

The form itself (`src/content/pages/contact.html`) is reusable infrastructure —
**configure, don't redesign**:

- [ ] Adjust the surrounding copy ("Get in Touch", "What to include", "What
      happens next") for the client's tone.
- [ ] Leave the field set (`name`, `email`, `phone`, `find-us`, `message`) and the
      submit script unless the backend contract is changing too.
- [ ] Confirm the form still reads `window.LEAD_SYSTEM_CONFIG.endpoint`.

## Frontend API / config checks

- [ ] `src/_data/leadSystem.js` `endpoint` → the **client's** backend
      `/api/leads`, never `monsoni-lead-engine.onrender.com`.
- [ ] `tokenStorageKey` → a client-specific key (e.g. `clientNameAdminToken`).
- [ ] `csvFilenamePrefix` → a client-specific prefix (e.g. `client-name-leads`).

## Backend dependency notes

- The frontend cannot validate, store, or email leads on its own — it depends on
  `monsoni-lead-engine`. If the client backend is not ready, the form will fail
  on submit and the dashboard will not load. Mark these as blocked until the
  backend is up.
- Backend env vars, Supabase, Resend, admin token, and CORS are configured in the
  backend repo/host — see [`client-clone-playbook.md`](client-clone-playbook.md)
  and [`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md).
- Never copy backend secrets into this repo.

## Dashboard checks

- [ ] `/internal/leads/` loads and is still `noindex, nofollow` and excluded from
      collections/sitemap.
- [ ] Token field stores the admin token only in `sessionStorage` under the
      configured key.
- [ ] With a valid token: leads load, status updates, admin notes save, search/
      filter and CSV export work (requires the client backend to be live).

## Dark / light mode checks

- [ ] Toggle in the header switches `body.dark-mode`, persists across reloads,
      and respects system preference on first visit.
- [ ] New/edited sections look correct in both themes (no unreadable text, no
      snapping surfaces beyond the known gradient swap).
- [ ] Crossfade still works; reduced-motion still disables it.

## Mobile checks

- [ ] 360px and typical phone widths: nav toggle, hero, sections, form, footer.
- [ ] Tablet (~768–1023px).
- [ ] Desktop (≥1024px) including dropdown nav.

## Build / deploy checks

- [ ] `npm run build` is clean.
- [ ] Deploy to Netlify (publishes `public/`); confirm `netlify.toml` is intact.
- [ ] If using Decap CMS for the blog, configure `src/admin/config.yml` per the
      README's DecapBridge instructions; otherwise the blog can be removed.
- [ ] Confirm live domain, canonical URLs, sitemap, and robots resolve.

## Final handoff checklist

- [ ] Run the full [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md).
- [ ] Run the live lead smoke test (form → Supabase → emails → dashboard) per the
      clone playbook.
- [ ] Confirm no Monsoni values, fake data, or placeholder copy remain.
- [ ] Confirm secrets are backend-only.
- [ ] Record the client's endpoint, domain, and dashboard URL somewhere safe (not
      in this repo).
