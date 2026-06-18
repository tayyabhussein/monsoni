# Pre-launch QA checklist

Run this before a client site (a clone of this starter) goes live. It assumes the
companion `monsoni-lead-engine` backend is deployed and configured — lead-flow
items need a live backend to pass. For the live Monsoni maintenance smoke test
see [`lead-system-operational-handoff.md`](lead-system-operational-handoff.md).

## Build & console

- [ ] `npm run build` completes with no errors.
- [ ] No JavaScript console errors on: home, a service page, `/about/`,
      `/contact/`, and `/internal/leads/`.
- [ ] No broken internal links (nav, footer, CTAs, breadcrumbs).
- [ ] No 404s for images, CSS, JS, fonts, favicons.

## Content integrity

- [ ] No lorem ipsum or placeholder copy.
- [ ] No fake testimonials, results, social proof, clients, phone numbers, or
      addresses.
- [ ] No leftover "Monsoni" references (logo alt text, footer credit/tagline,
      titles/descriptions, copy, manifest, favicons).
- [ ] No public pricing or package tiers (unless explicitly requested).
- [ ] No public email/`mailto:` or phone route reintroduced (unless explicitly
      requested) — contact stays form-only.
- [ ] Legal pages (privacy, terms) reviewed for the client.

## Contact form

- [ ] `/contact/` renders with all fields (name, email, phone, how-did-you-find-
      us, message).
- [ ] Submitting structurally works: button disables, request fires to the
      configured endpoint, success/error message displays.
- [ ] `src/_data/leadSystem.js` `endpoint` points at the **client's** backend, not
      `monsoni-lead-engine.onrender.com`.
- [ ] `tokenStorageKey` and `csvFilenamePrefix` are client-specific.

## Internal dashboard (`/internal/leads/`)

- [ ] Page loads.
- [ ] Token handling: pasting a token stores it in `sessionStorage` only;
      "Clear token" removes it.
- [ ] With a valid token, leads load (`{ ok, leads }`).
- [ ] Lead status update works (`new` / `contacted` / `closed`) and persists.
- [ ] Admin notes save works and persists.
- [ ] Search and status filter work.
- [ ] CSV export downloads the visible leads with the client filename prefix.
- [ ] Page is still `noindex, nofollow`, excluded from collections/sitemap, and
      absent from public nav.
- [ ] Confirm an invalid/empty token is rejected (`401` → "Unauthorized").

## Responsive

- [ ] Mobile ~360px: nav toggle, hero, sections, form, footer, dashboard cards.
- [ ] Tablet ~768–1023px.
- [ ] Desktop ≥1024px: dropdown nav, dashboard table.
- [ ] Hero / theme transition behaves on resize.

## Theme

- [ ] Dark/light toggle switches `body.dark-mode` and persists across reloads.
- [ ] First-visit theme respects `prefers-color-scheme`.
- [ ] All sections readable in both themes (no invisible text / clashing surfaces
      beyond the known instant gradient swap).
- [ ] Theme crossfade works; reduced-motion disables it.

## Forms & accessibility

- [ ] Visible focus states on links, buttons, inputs, selects, textareas.
- [ ] Skip-to-content link works.
- [ ] 200% browser zoom quick check: no critical overlap or clipping.
- [ ] Form fields have associated labels; required fields are marked.

## Metadata & SEO

- [ ] Per-page `title` and `description` are client-correct.
- [ ] Canonical and OG URLs use the client domain (from `client.js`).
- [ ] OG image resolves.
- [ ] `sitemap.xml` generates with the client domain and the right pages.
- [ ] `robots.txt` disallows `/admin/` and points at the client sitemap.

## Deployment / live

- [ ] Netlify build succeeds; `public/` is published.
- [ ] Live domain, canonical URLs, sitemap, and robots resolve on the real host.
- [ ] HTTPS is active.
- [ ] If using Decap CMS: `/admin/` loads and DecapBridge auth works; otherwise
      the blog/CMS is intentionally removed.

## Backend integration

- [ ] Backend `/health` is healthy (checked in the backend host).
- [ ] Frontend `endpoint` matches the deployed backend `/api/leads` URL.
- [ ] Backend `CORS_ALLOWED_ORIGINS` includes the deployed frontend origin(s).
- [ ] Live lead smoke test passes: submit form → lead in Supabase → business email
      → customer email → appears in dashboard. (See the clone playbook.)
- [ ] Admin token exists only in the backend environment.

## Final

- [ ] `git diff --name-only` matches the intended scope.
- [ ] No secrets committed anywhere.
- [ ] Client endpoint, domain, and dashboard URL recorded safely (outside the repo).
