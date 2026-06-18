# New client cross-repo provisioning checklist

A single, ordered, **tick-box operator runbook** for taking the Monsoni
smart-website system from the **Monsoni baseline** to a **live new-client smart
website**, across both repos:

- **`monsoni`** — frontend / static site (this repo).
- **`monsoni-lead-engine`** — backend lead API (separate repo, not present here).

This is the *operator* layer. It does **not** re-explain the system — it
sequences the work and points to the deeper docs at each step. For the narrative,
the cross-repo value table, and the failure-mode reference, use
[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md);
for the value-matching pass before every deploy, use
[`frontend-backend-integration-checklist.md`](frontend-backend-integration-checklist.md).
Print this page, tick the boxes, follow the links when you need detail.

> British English throughout. Solo-founder operating guide, not enterprise
> documentation. **Documentation only** — it changes no code. Live steps that
> write to Supabase, send email, or deploy are flagged 🔴 and must never be run
> automatically or without explicit permission.

## How this fits the existing docs

This checklist **threads together** docs that already exist; it does not repeat
them. Use the deeper doc whenever a step needs the "why" or the full detail.

| Layer | Doc | Use it for |
| --- | --- | --- |
| Operator runbook (this page) | `new-client-cross-repo-provisioning-checklist.md` | The ordered tick-box sequence, both repos |
| Cross-repo narrative + contract | [`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md) | Setup-order rationale, values-that-must-match table, failure modes |
| Pre-deploy value match | [`frontend-backend-integration-checklist.md`](frontend-backend-integration-checklist.md) | The matching/stop-condition gate before every deploy |
| Two-repo clone prose | [`client-clone-playbook.md`](client-clone-playbook.md) | The original clone-and-configure walkthrough |
| Frontend-only (full / fast) | [`new-client-setup-runbook.md`](new-client-setup-runbook.md) · [`new-client-in-60-minutes.md`](new-client-in-60-minutes.md) | Branding, metadata, images, sections |
| Value map | [`template-configuration-map.md`](template-configuration-map.md) | Every per-client value and where it lives |
| Backend-only | `monsoni-lead-engine/docs/new-client-backend-setup-runbook.md` | The backend's own 14-step runbook |

The canonical wire format is the backend's versioned contract
`monsoni-lead-engine/contracts/lead-api.v1.json` (sibling-checkout path
`../monsoni-lead-engine/contracts/lead-api.v1.json`). This checklist references it
and never redefines it.

---

## 1. Purpose and scope

- [ ] Confirm the goal: **one new client** gets their **own** frontend +
      backend + Supabase + email, fully decoupled from Monsoni.
- [ ] Confirm this is a **clone-and-configure** job, not a redesign or a stack
      change.
- [ ] Confirm you have the deeper docs to hand (table above) for any step that
      needs detail.

In scope: duplicate both repos, set per-client values, stand up Supabase + email
+ CORS, deploy backend-then-frontend, QA, hand off. Out of scope: redesigning the
public site, changing the field contract, or editing the lead/dashboard/theme
systems (see [`../CLAUDE.md`](../CLAUDE.md) / [`../AGENTS.md`](../AGENTS.md)).

## 2. Required repos and baseline files

- [ ] Frontend repo `monsoni` available (this repo).
- [ ] Backend repo `monsoni-lead-engine` available as a sibling checkout
      (`../monsoni-lead-engine`) or otherwise accessible.
- [ ] Backend baseline files located (read-only reference, do **not** copy them
      into this repo):
  - [ ] `monsoni-lead-engine/.env.example` — env template (never a real `.env`).
  - [ ] `monsoni-lead-engine/contracts/lead-api.v1.json` — wire-format contract.
  - [ ] `monsoni-lead-engine/supabase/migrations/001_create_leads_table.sql` —
        baseline `leads` schema (review-only).
  - [ ] `monsoni-lead-engine/docs/new-client-backend-setup-runbook.md` — backend
        runbook.
- [ ] Frontend lead config located: [`src/_data/leadSystem.js`](../src/_data/leadSystem.js).

## 3. What must be unique per client

Every value here must be **new for the client** — none may stay on the Monsoni
baseline. Full map: [`template-configuration-map.md`](template-configuration-map.md).

Frontend (`monsoni`):
- [ ] `endpoint` → the client's deployed backend, ending `/api/leads`.
- [ ] `tokenStorageKey` → e.g. `<client>AdminToken` (not `monsoniAdminToken`).
- [ ] `csvFilenamePrefix` → e.g. `<client>-leads` (not `monsoni-leads`).
- [ ] Brand/domain/contact values in [`src/_data/client.js`](../src/_data/client.js).
- [ ] Public copy, images, logo, favicons, metadata.

Backend (`monsoni-lead-engine`, set on the host — see
`monsoni-lead-engine/docs/environment-variables.md`):
- [ ] `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` → the client's Supabase project.
- [ ] `RESEND_API_KEY`, `FROM_EMAIL`, `BUSINESS_EMAIL` → the client's email.
- [ ] `ADMIN_API_TOKEN` → a fresh long random token.
- [ ] `CORS_ALLOWED_ORIGINS` → the client's live frontend origin(s).
- [ ] `SERVICE_NAME`, `CUSTOMER_EMAIL_BUSINESS_NAME`, `CUSTOMER_EMAIL_SUBJECT` →
      client branding (the customer-email name otherwise defaults to `Monsoni`).

## 4. What must never be reused from Monsoni

The headline risk is a cloned client frontend still pointing at the **live
Monsoni backend** — the client's leads would land in Monsoni's Supabase and
inbox. Do **not** carry over:

- [ ] Monsoni's frontend `endpoint`
      (`https://monsoni-lead-engine.onrender.com/api/leads`).
- [ ] Monsoni's `tokenStorageKey` (`monsoniAdminToken`) or `csvFilenamePrefix`
      (`monsoni-leads`).
- [ ] Monsoni's `ADMIN_API_TOKEN`.
- [ ] Monsoni's Supabase project, URL, or service-role key.
- [ ] Monsoni's Resend API key — unless you are deliberately operating the client
      from the same controlled Resend account, with the client's own verified
      sending domain and `FROM_EMAIL`/`BUSINESS_EMAIL`.
- [ ] Any real `.env` from either repo (only `.env.example` travels).

Misrouting search (run in the cloned frontend; both should return nothing
meaningful):

```bash
grep -rn "monsoni-lead-engine.onrender.com" src/
grep -rn "monsoni" src/_data/leadSystem.js
```

Or run the bundled static guard, which wraps these checks over the
production-facing lead files and fails if any Monsoni baseline value remains:

```bash
npm run check:client-misrouting
```

Run it **after** setting the client `endpoint`, `tokenStorageKey`, and
`csvFilenamePrefix` (§3). It is static and local only — no network, no `.env`,
no leads, no email — so it flags obvious leftover Monsoni routing/config values
but does **not** prove the backend works or replace live QA (§11). It is
manual-only and is not wired into build/deploy. In the original Monsoni baseline
repo it fails by design; verify it there with
`node scripts/check-client-misrouting.mjs --allow-monsoni-baseline`.

See the lead-misrouting section of
[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md)
for the full prevention pass.

## 5. Frontend setup checklist

Detail: [`new-client-setup-runbook.md`](new-client-setup-runbook.md) (full) or
[`new-client-in-60-minutes.md`](new-client-in-60-minutes.md) (fast).

- [ ] Duplicate / fork `monsoni` for the client; rename the project/repo.
- [ ] `npm install`, then `npm start` to confirm the baseline runs locally.
- [ ] Re-brand: [`src/_data/client.js`](../src/_data/client.js), public copy,
      images, logo, favicons, metadata.
- [ ] Edit/replace public sections as needed
      ([`section-editing-and-replacement-guide.md`](section-editing-and-replacement-guide.md)).
- [ ] In [`src/_data/leadSystem.js`](../src/_data/leadSystem.js) set
      `endpoint`, `tokenStorageKey`, `csvFilenamePrefix` to the client values
      (do this **after** the backend URL is known — see §6/§9).
- [ ] Run `npm run check:client-misrouting` and confirm it passes — no Monsoni
      baseline `endpoint`/`tokenStorageKey`/`csvFilenamePrefix` left (see §4).
- [ ] Confirm the contact form still posts exactly `name`, `email`, `phone`,
      `findUs`, `message` (configure, do not redesign).
- [ ] Confirm `/internal/leads/` is still noindex/nofollow, out of nav and
      sitemap.
- [ ] No public `mailto:`/phone route reintroduced unless the client wants one.

## 6. Backend setup checklist

Detail: `monsoni-lead-engine/docs/new-client-backend-setup-runbook.md` and
`monsoni-lead-engine/docs/environment-variables.md`.

- [ ] Duplicate / fork `monsoni-lead-engine` for the client; rename the service.
- [ ] Carry over `.env.example` only — never a real `.env`.
- [ ] `npm install` in the backend copy.
- [ ] Plan the required env vars (all throw on startup if missing):
      `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`,
      `FROM_EMAIL`, `BUSINESS_EMAIL`, `ADMIN_API_TOKEN`.
- [ ] Generate a fresh long random `ADMIN_API_TOKEN`; store it on the host only,
      never in either repo, never in `leadSystem.js`.
- [ ] Deploy the backend to Render or an equivalent Node host **first** 🔴.
- [ ] Confirm health: `GET https://<client-backend-domain>/health` →
      `{ ok: true, service: ... }`.

## 7. Supabase setup checklist 🔴

Detail: `monsoni-lead-engine/docs/supabase-schema-and-data-flow.md` and the
baseline schema `monsoni-lead-engine/supabase/migrations/001_create_leads_table.sql`
(review-only — apply manually; never apply from a docs pass).

- [ ] Create a **fresh** Supabase project for the client.
- [ ] Review the baseline schema before applying — especially the `id` type
      assumption (`uuid`) and the quoted mixed-case `"findUs"` column.
- [ ] Apply the `leads` table to the **new/empty** project via the Supabase SQL
      editor or CLI (not on top of an existing live table).
- [ ] Confirm `lead_status` defaults to `new`.
- [ ] Confirm `created_at` defaults to `now()` and `submitted_at` populates.
- [ ] Note the two distinct status columns: `status` (operational, backend-set)
      vs `lead_status` (workflow, dashboard-set) — do not conflate them.
- [ ] Record the project URL and **service-role** key for the host env (keep the
      service-role key backend-only and secret).

## 8. Email / Resend setup checklist 🔴

Detail: `monsoni-lead-engine/docs/email-flow.md`.

- [ ] In Resend, add and verify the client's sending domain (SPF/DKIM/DMARC).
- [ ] Create a Resend API key for the client → `RESEND_API_KEY`.
- [ ] Set `FROM_EMAIL` to a verified sender on that domain.
- [ ] Set `BUSINESS_EMAIL` to the **client's** inbox (not a Monsoni address).
- [ ] Review customer-email branding: `CUSTOMER_EMAIL_BUSINESS_NAME` (defaults to
      `Monsoni`) and `CUSTOMER_EMAIL_SUBJECT`.
- [ ] Note the documented limitation: the backend records
      `*_sent_at` as "attempted, not thrown" and can still return `201` when a
      send failed — confirm true delivery in Resend's own dashboard.

## 9. CORS and deployment checklist

Detail: the setup-order section of
[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md).
Guiding rule: **backend up first, then point the frontend at it.**

- [ ] Backend deployed and healthy (§6) **before** the frontend goes live.
- [ ] Set `CORS_ALLOWED_ORIGINS` to the client's exact live frontend origin(s)
      (empty = allow all: acceptable for early testing, not for launch).
- [ ] Set frontend `endpoint` in [`src/_data/leadSystem.js`](../src/_data/leadSystem.js)
      to the live `https://<client-backend-domain>/api/leads`.
- [ ] `npm run build` clean; deploy the frontend (Netlify publishes `public/`).
- [ ] Confirm the live frontend origin exactly matches an entry in
      `CORS_ALLOWED_ORIGINS` (a mismatch surfaces as browser CORS errors even when
      the backend logic is correct).

## 10. Frontend/backend contract alignment checklist

Source of truth: `monsoni-lead-engine/contracts/lead-api.v1.json`. Run the full
matching pass in
[`frontend-backend-integration-checklist.md`](frontend-backend-integration-checklist.md);
the essentials:

- [ ] Public fields agree: `name`, `email`, `phone` (optional), `findUs`,
      `message`.
- [ ] `findUs` is camelCase as **both** request key and Supabase column.
- [ ] Response envelope is `{ ok: boolean, ... }` — `POST` → `{ ok, leadId,
      message }`, `GET` → `{ ok, leads: [...] }`, `PATCH` → `{ ok, lead }`.
- [ ] Status update uses path `.../:id/lead-status` with body key `leadStatus`
      (camelCase) writing the `lead_status` column (snake_case).
- [ ] Admin notes use path `.../:id/admin-notes` with body key `admin_notes`.
- [ ] `lead_status` vocabulary is exactly `new` / `contacted` / `closed`.
- [ ] Admin auth is `Authorization: Bearer <ADMIN_API_TOKEN>`; token in
      `sessionStorage` only.
- [ ] Don't confuse workflow `lead_status` with operational `status`.

## 11. QA checklist 🔴

Live end-to-end QA writes to Supabase and sends real email — run only with
explicit permission, on the client's own config, with **no real customer data**.
Tie in [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md) and
`monsoni-lead-engine/docs/backend-qa-checklist.md`; the full flow is in
[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md).

- [ ] Submit an authorised test lead → frontend shows success and resets.
- [ ] Lead lands in the **correct** client Supabase `leads` table.
- [ ] Business notification email arrives at `BUSINESS_EMAIL`.
- [ ] Customer confirmation email arrives at the submitted address, correct
      subject and sign-off name.
- [ ] Dashboard: admin token loads leads.
- [ ] Dashboard: search/filter finds the test lead.
- [ ] Dashboard: status change (`new` → `contacted` → `closed`) persists.
- [ ] Dashboard: admin note saves.
- [ ] Dashboard: CSV export uses the client prefix and correct rows.
- [ ] No console errors on home, a service page, `/contact/`, `/internal/leads/`.
- [ ] Mobile / tablet / desktop layouts hold; dark/light toggle and crossfade
      work.

## 12. Client / operator handoff checklist

Record these in the **client's own secure store** — not in either repo.

- [ ] Deployed frontend URL and backend `/api/leads` URL.
- [ ] Which Supabase project (and where the service-role key lives).
- [ ] Which Resend account/domain and the verified `FROM_EMAIL`.
- [ ] Where the `ADMIN_API_TOKEN` is stored and how to rotate it.
- [ ] The internal dashboard URL (`/internal/leads/`) and that the token — not
      the hidden URL — is the security boundary.
- [ ] Any client-specific email copy (`CUSTOMER_EMAIL_BUSINESS_NAME`,
      `CUSTOMER_EMAIL_SUBJECT`).
- [ ] A note that frontend `endpoint` and backend `CORS_ALLOWED_ORIGINS` must be
      updated together if either domain ever changes.

## 13. Rollback / troubleshooting notes

Full symptom → cause → where-to-look table is in the failure-modes section of
[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md).
Quick triage:

- **Form submits but no lead appears** → wrong `endpoint`, or still pointing at
  Monsoni → check [`src/_data/leadSystem.js`](../src/_data/leadSystem.js) and
  backend logs / Supabase.
- **Dashboard won't load** → wrong endpoint, wrong token, or CORS → check
  `endpoint`, the admin token, and `CORS_ALLOWED_ORIGINS`.
- **CORS error in console** → live frontend origin not in the allow-list.
- **Status/notes update fails or reverts** → body-key mismatch (`leadStatus` /
  `admin_notes`) or `401`.
- **Lead stored but no email** → Resend key/domain unverified, or a silent send
  failure → check Resend's dashboard and the row's `*_sent_at` / `status`.

Rollback posture: a clone is independent, so the safe rollback is to **stop the
client deployment** (or revert its env/config), not to touch the Monsoni
baseline. Never "fix forward" by repointing a client at Monsoni infrastructure.

## 14. Final "ready to launch" sign-off

Tick only when every box above is genuinely done.

- [ ] Frontend brand/copy/metadata clean — no Monsoni text, no lorem, no fake
      testimonials/results/social proof.
- [ ] Frontend `endpoint` points at the client backend `/api/leads` — confirmed
      by the misrouting search in §4.
- [ ] `tokenStorageKey` and `csvFilenamePrefix` are client-specific.
- [ ] Backend required env vars set on the host; app starts without throwing.
- [ ] Supabase project confirmed for the client; `lead_status` default `new`.
- [ ] Resend domain verified; `FROM_EMAIL` / `BUSINESS_EMAIL` correct.
- [ ] `CORS_ALLOWED_ORIGINS` set to the client's live origin(s).
- [ ] `ADMIN_API_TOKEN` on the host only; never in the frontend repo.
- [ ] Dashboard loads, lists, updates status, saves notes, exports CSV.
- [ ] Live contact form confirmed end to end (authorised test lead).
- [ ] No Monsoni values left by accident (URL, emails, token key, CSV prefix) —
      `npm run check:client-misrouting` passes.
- [ ] No secrets committed to either repo (no real `.env`, token, or keys).
- [ ] Handoff notes complete (§12).

When all are ticked, the client smart website is ready to launch.
