# Frontend starter overview

How to use the `monsoni` repo as a reusable smart-website **frontend starter /
control centre** for future client projects.

## What this repo is

- The **frontend / static-site** half of a two-repo smart-website product, built
  with Eleventy (11ty) + Nunjucks + SASS, deployed on Netlify.
- A **reusable starter**: you duplicate it for a new client, re-brand it, swap or
  rebuild the public sections, point the lead system at the client's backend, QA,
  and deploy.
- The **control centre** for the smart-website business layer that ships with
  every client site: a public contact form, a frontend lead-system config, an
  internal leads dashboard, a dark/light theme system, and a build/deploy flow.

## What this repo is not

- **Not** the backend. The lead API, Supabase, email, admin auth, and CORS live
  in the separate `monsoni-lead-engine` repo. This repo only holds *public*
  frontend config and the assumptions it depends on.
- **Not** a CodeStitch-only template. Sections happen to start from the CodeStitch
  Intermediate kit, but each section can be edited, replaced, rebuilt by hand or
  with AI, or removed. CodeStitch is one option, not a requirement.
- **Not** a website builder, CMS platform, or multi-tenant SaaS. It is a
  solo-founder starter you clone per client. Keep it that lightweight.
- **Not** a place for secrets. No admin tokens, Supabase/Resend keys, or `.env`
  values belong in this repo or its docs.

## How to duplicate it for a client

1. Duplicate the `monsoni` frontend repo and rename it for the client.
2. `npm install`, then `npm start` to confirm it runs locally.
3. Re-brand: `src/_data/client.js` (name, email, domain), logo/favicons/images,
   metadata/front matter, legal pages, copy.
4. Edit, replace, rebuild, or remove public sections to fit the client.
5. Configure the lead system: update `src/_data/leadSystem.js` to point at the
   client's backend (endpoint, token storage key, CSV prefix).
6. Stand up the companion backend from `monsoni-lead-engine` and align URLs/CORS.
7. QA with [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md), then deploy.

Full step-by-step: [`new-client-setup-runbook.md`](new-client-setup-runbook.md).
Fast version: [`new-client-in-60-minutes.md`](new-client-in-60-minutes.md).
Two-repo workflow: [`client-clone-playbook.md`](client-clone-playbook.md).

## Treat public sections as flexible / swappable

Each public section is a self-contained presentation piece: one top-level `id` in
the HTML, one matching parent selector in SCSS, mobile-first with its own media
queries grouped underneath. Because of that, a section can be:

- edited in place,
- replaced with custom HTML/SCSS,
- replaced with a CodeStitch stitch,
- rebuilt manually or with AI,
- adapted for a client's niche,
- or removed entirely.

What stays stable underneath the sections is the shared layout (`base.html`,
`header.html`, `footer.html`), the theme system, and the lead system. See
[`section-editing-and-replacement-guide.md`](section-editing-and-replacement-guide.md).

## The reusable frontend infrastructure

This is the business layer to protect and reuse on every client:

- **Public contact form** — `src/content/pages/contact.html`, posts to the
  configured lead endpoint.
- **Frontend lead-system config** — `src/_data/leadSystem.js`, injected as
  `window.LEAD_SYSTEM_CONFIG`.
- **Internal leads dashboard** — `src/internal/leads.html` +
  `src/assets/js/internal-leads.js` + `src/assets/sass/internal-leads.scss`:
  load leads, search/filter, status control, admin notes, CSV export.
- **Dark/light theme system** — `src/assets/js/dark.js` + CSS variables and
  crossfade rules in `src/assets/sass/root.scss`.
- **Build/deploy flow** — `.eleventy.js`, `netlify.toml`, the SASS/JS processors,
  sitemap/robots generation.

Map of the frontend lead system:
[`frontend-lead-system-map.md`](frontend-lead-system-map.md).

## How the backend companion repo fits in

`monsoni-lead-engine` (separate repo, on Render for the live Monsoni site) owns
lead validation, Supabase storage, business + customer emails, admin
authorisation, and CORS. The frontend depends on it through one configured base
endpoint and a Bearer-token admin contract. Anything that cannot be confirmed
from this repo is marked `to confirm in monsoni-lead-engine`. See
[`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md).

## What must be checked before deployment

- `src/_data/leadSystem.js` `endpoint` points at the **client's** backend, not
  Monsoni's.
- `src/_data/client.js` brand, email, and domain are the client's.
- No fake data, no lorem, no public pricing (unless requested), no public
  email/phone route (unless requested).
- `/internal/leads/` is still noindex and token-gated.
- Dark/light mode and the theme crossfade work; mobile/tablet/desktop hold.
- `npm run build` is clean.

Full list: [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md).

## Productisation analysis

### Reusable now

- Eleventy static-site structure and build/deploy flow.
- Shared layout/includes (`base.html`, `header.html`, `footer.html`).
- Section-based HTML/SCSS pattern (one `id`, one parent selector, mobile-first).
- Dark/light theme system and crossfade.
- Public contact form frontend.
- Internal leads dashboard UI + JS/SCSS (status, notes, search/filter, CSV).
- Lead-system config injection (`leadSystem.js` → `window.LEAD_SYSTEM_CONFIG`).
- QA workflow and these docs.

### Client-specific (changes every clone)

- Brand name, logo, colours, fonts.
- Copy, images, services, portfolio, testimonials/case studies.
- Metadata/SEO, domain, legal details, contact wording.
- Public sections and which pages exist.
- Lead `endpoint`, `tokenStorageKey`, `csvFilenamePrefix`, and the backend it
  points at; backend env/Supabase/Resend/CORS (in the backend repo).

### Needs abstraction later (only if clone volume justifies it)

- Hardcoded brand/domain strings that still live in markup (logo `alt` text, page
  copy) rather than reading from `client.js`.
- A single client-data map so re-brand values live in one obvious place.
- Centralised theme-colour tokens (the `root.scss` palette still has literal hex
  in gradients/section backgrounds).
- A shared, versioned frontend↔backend API contract doc kept in sync across both
  repos.
- A documented template/env bootstrap for new clones.

### Should stay manual for now (do not overengineer)

- Public section replacement and niche-specific copy.
- Visual direction and client-specific layout decisions.
- Legal content review.
- Final QA and live smoke testing.
- Proposal/scope decisions.

The goal is a practical solo-founder starter, not an enterprise platform. Prefer
manual + good docs over premature automation.
