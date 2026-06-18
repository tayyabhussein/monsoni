# AGENTS.md — Monsoni frontend

Tool-neutral instructions for any AI coding agent (Claude Code, Codex, Cursor,
or similar) working in this repository. If you are Claude Code, also read
[`CLAUDE.md`](CLAUDE.md). For the full documentation map, see
[`docs/index.md`](docs/index.md).

## Purpose of the repo

`monsoni` is the **frontend / static site** of a two-repo smart-website product,
built to be **duplicated and re-branded** for each new client. It is an Eleventy
(11ty) site. The backend lead API is a **separate repo**, `monsoni-lead-engine`,
not present here.

The reusable business layer to protect: public contact form, frontend
lead-system config, internal leads dashboard, dark/light theme system, and the
build/deploy flow. The public marketing sections are flexible and may be edited,
swapped, rebuilt, or removed per client.

## Safe edit boundaries

Safe to change per client (re-brand work):
- `src/_data/client.js` (brand, email, domain).
- `src/_data/leadSystem.js` values (endpoint, token storage key, CSV prefix).
- Public page content in `src/content/pages/` and `src/index.html`.
- Public section markup and its matching per-page SCSS in `src/assets/sass/`.
- Images/logos/favicons in `src/assets/`, metadata/front matter, legal pages.

Do **not** change without an explicit, specific request:
- The public contact form markup or submit script (`src/content/pages/contact.html`).
- `src/internal/leads.html`, `src/assets/js/internal-leads.js`,
  `src/assets/sass/internal-leads.scss`.
- The dark-mode system (`src/assets/js/dark.js`) and theme transition rules in
  `src/assets/sass/root.scss`.
- The frontend↔backend field contract (`name`, `email`, `phone`, `findUs`,
  `message`; admin `lead_status`, `admin_notes`).
- Shared layouts/includes (`base.html`, `header.html`, `footer.html`),
  `.eleventy.js`, `netlify.toml`.

## Build / test commands

```bash
npm install
npm start        # dev server at http://localhost:8080 (+ Decap CMS server)
npm run build    # production build to public/
npm run preview  # production build served locally
```

No lint or unit-test suite exists. Verification = a clean `npm run build` plus the
manual checklist in [`docs/pre-launch-qa-checklist.md`](docs/pre-launch-qa-checklist.md).

## Frontend starter concept

Duplicate the repo → re-brand → swap/edit public sections → point the lead system
at the client backend → QA → deploy. Full runbook:
[`docs/new-client-setup-runbook.md`](docs/new-client-setup-runbook.md). The
two-repo (frontend + backend) workflow is in
[`docs/client-clone-playbook.md`](docs/client-clone-playbook.md).

## Section flexibility rules

A public section is not locked to CodeStitch. It may be edited in place, replaced
with a custom HTML/SCSS block, replaced with a CodeStitch stitch, rebuilt by hand
or with AI, or removed. Process and guardrails:
[`docs/section-editing-and-replacement-guide.md`](docs/section-editing-and-replacement-guide.md).

## SCSS style rules

- **Mobile-first.** Base styles at `min-width: 0`, larger breakpoints layered on.
- **One parent selector per section**, keyed to the section's `id`.
- Keep a section's media queries grouped under that section.
- Avoid repeated long selector prefixes and unnecessary nesting.
- Use theme CSS variables from `root.scss`; provide a `body.dark-mode` block for
  any new section that paints its own colours.
- Edit SCSS in `src/assets/sass/` only — never the generated `public/`/`css/`.

## Public-site constraints

- British English.
- No public pricing/tiers unless explicitly requested.
- No fake testimonials, results, social proof, clients, phones, or addresses.
  Leave unknown client values empty rather than inventing them.
- Contact-form-only contact route; do not restore public email/phone routes
  unless explicitly asked.
- Do not redesign the site or rewrite the stack in a re-brand/documentation pass.

## Contact form constraints

The public form posts JSON (`name`, `email`, `phone`, `findUs`, `message`) to
`window.LEAD_SYSTEM_CONFIG.endpoint`. Do not alter field names or the submit flow
without updating the backend boundary doc. Configure, do not redesign.

## Internal dashboard constraints

`/internal/leads/` is noindex/nofollow, excluded from collections/sitemap, and
hidden from nav. The admin token lives only in `sessionStorage` and must never be
hardcoded. The real security boundary is the backend Bearer-token check, not the
hidden URL.

## Backend boundary

`monsoni-lead-engine` is external. Do not invent its internals. If something
cannot be confirmed from this repo, mark it `to confirm in monsoni-lead-engine`.
Never write real secrets into code or docs — use placeholders like
`ADMIN_TOKEN=<set in deployment environment>`. See
[`docs/backend-boundary-and-api-assumptions.md`](docs/backend-boundary-and-api-assumptions.md).

The canonical lead API wire format is the backend contract
`monsoni-lead-engine/contracts/lead-api.v1.json` (readable at
`../monsoni-lead-engine/contracts/lead-api.v1.json` when both repos are siblings).
Reference it; do not copy, symlink, submodule, or redefine it in this repo. Check
any frontend change to lead request keys, response handling, admin auth, status
values, or dashboard field expectations against that contract.

For deploying this frontend and the backend together as one client system (setup
order, cross-repo values that must match, lead-misrouting prevention), see
[`docs/full-client-smart-website-deployment.md`](docs/full-client-smart-website-deployment.md)
and [`docs/frontend-backend-integration-checklist.md`](docs/frontend-backend-integration-checklist.md).
Start a new client clone from the ordered operator runbook
[`docs/new-client-cross-repo-provisioning-checklist.md`](docs/new-client-cross-repo-provisioning-checklist.md).

## Documentation expectations

- Keep docs in `docs/`, plus root `CLAUDE.md` / `AGENTS.md`.
- Update existing docs rather than duplicating; cross-link instead of repeating.
- British English. Practical and concise — this is a solo-founder operating
  system, not enterprise documentation.
- If you notice a code issue, record it as a recommended follow-up; do not fix it
  inside a documentation pass.

## Commit expectations

- Run `git status` first; work on a small named branch; **do not push** unless asked.
- Keep the diff scoped; confirm `git diff --name-only` before committing.
- Report files changed, commands run, and anything you did **not** verify.
- Run `npm run build` before final handoff.
