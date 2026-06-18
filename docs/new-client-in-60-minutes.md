# New client in 60 minutes

The compressed, operational checklist for turning this starter into a new client
site. For detail on any step, jump to
[`new-client-setup-runbook.md`](new-client-setup-runbook.md); for exact
values/paths use [`template-configuration-map.md`](template-configuration-map.md).

Assumes the companion `monsoni-lead-engine` backend will be cloned/configured in
parallel ([`client-clone-playbook.md`](client-clone-playbook.md)).

## 1. Duplicate the repo (5 min)
- [ ] Duplicate `monsoni`, rename for the client.
- [ ] `git status` clean; work on a branch.

## 2. Install & run (5 min)
- [ ] `npm install`
- [ ] `npm start` → confirm `http://localhost:8080` loads.

## 3. Replace brand values (5 min)
- [ ] `src/_data/client.js`: `name`, `email`, `domain` (https, no trailing slash).
- [ ] Leave `phone*`, `address`, `socials` empty unless the client has real values.

## 4. Replace metadata (5 min)
- [ ] Home `title`/`description` in `src/index.html`.
- [ ] Per-page `title`/`description` in `src/content/pages/*.html`.

## 5. Replace logo & assets (10 min)
- [ ] Swap `src/assets/images/logo-black.png` (or update all references).
- [ ] Update logo `alt` text in `header.html` / `footer.html`.
- [ ] Replace favicons (`src/assets/favicons/`) + `site.webmanifest` name.
- [ ] Swap hero/section images as needed.

## 6. Target public sections (15 min)
- [ ] Keep / edit / replace / rebuild / remove each section per client.
- [ ] Follow [`section-editing-and-replacement-guide.md`](section-editing-and-replacement-guide.md):
      one `id`, one parent SCSS selector, mobile-first, theme variables + dark-mode.
- [ ] Update footer tagline/credit and service names/links.

## 7. Configure frontend lead values (3 min)
- [ ] `src/_data/leadSystem.js`:
  - `endpoint` → **client backend** `/api/leads` (not Monsoni's).
  - `tokenStorageKey` → client-specific.
  - `csvFilenamePrefix` → client-specific.
- [ ] Adjust contact-page copy; leave the form fields/script as-is.

## 8. Connect the backend (manual / parallel)
- [ ] Clone & deploy `monsoni-lead-engine`; set env vars, Supabase, Resend.
- [ ] Align URLs both ways (endpoint ↔ CORS origins).
- [ ] Generate the client `ADMIN_API_TOKEN` (backend env only).

## 9. Test the form (3 min)
- [ ] Submit `/contact/` → expect success and a stored lead (needs live backend).

## 10. Test the dashboard (3 min)
- [ ] `/internal/leads/` → paste token → load → status → note → search → CSV.
- [ ] Confirm still noindex/hidden.

## 11. Deploy (5 min)
- [ ] `npm run build` clean.
- [ ] Deploy to Netlify (publishes `public/`).
- [ ] Confirm live domain, sitemap, robots.

## 12. Final review (3 min)
- [ ] No Monsoni values, fake data, lorem, or public email route left.
- [ ] Secrets backend-only.
- [ ] Run the relevant parts of [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md).

> Realistically, 60 minutes covers the mechanical clone-and-configure. Bespoke
> copy, visual direction, niche sections, and legal review are deliberately
> manual and take longer — that's expected, not a gap.
