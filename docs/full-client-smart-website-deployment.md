# Full client smart-website deployment (cross-repo runbook)

This is the **full-system bridge** between the two repos that make up one Monsoni
smart-website client deliverable:

- **`monsoni`** — the frontend / static site (this repo). Public website, contact
  form UI, internal leads dashboard UI, client branding, dark/light mode, static
  build and deploy.
- **`monsoni-lead-engine`** — the backend lead engine (separate repo). Lead API,
  validation, Supabase writes/reads, business + customer email, admin-token
  checks, CORS.

Neither repo is a complete product on its own. The frontend collects and displays
leads; the backend stores them, emails them, and protects them. This document
explains how to stand up **both together** for a new client without misrouting
leads or leaking secrets.

> British English throughout. This is a solo-founder operating guide, not
> enterprise documentation. It is **documentation only** — it does not change
> code, and it never asks you (or an AI agent) to run live lead/email tests
> automatically.

## How this fits the existing docs

This guide is the crossover layer. It deliberately does **not** repeat the
single-repo detail that already exists:

- Frontend-only setup: [`new-client-setup-runbook.md`](new-client-setup-runbook.md)
  and the fast version [`new-client-in-60-minutes.md`](new-client-in-60-minutes.md).
- Frontend lead-system internals:
  [`frontend-lead-system-map.md`](frontend-lead-system-map.md).
- Frontend's view of the backend boundary:
  [`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md).
- The original two-repo clone-and-configure steps:
  [`client-clone-playbook.md`](client-clone-playbook.md).
- Backend internals live in the backend repo's own docs (referenced below by
  plain path, e.g. `monsoni-lead-engine/docs/api-contract.md`).

For a value-matching pass you can run before **every** deployment, use the
shorter companion: [`frontend-backend-integration-checklist.md`](frontend-backend-integration-checklist.md).

## System overview

```
visitor ─▶ monsoni (frontend)            monsoni-lead-engine (backend)        founder/owner
           public contact form ──POST /api/leads──▶ validate ─▶ Supabase insert
                                                              ─▶ Resend business email ─▶ BUSINESS_EMAIL
                                                              ─▶ Resend customer email ─▶ visitor inbox
           /internal/leads/ dashboard ──GET/PATCH /api/leads (Bearer token)──▶ read/update leads
```

| Concern | Frontend (`monsoni`) | Backend (`monsoni-lead-engine`) |
| --- | --- | --- |
| Public website + branding + dark/light | ✅ owns | — |
| Contact form UI + client-side submit | ✅ owns | — |
| Internal dashboard UI | ✅ owns | — |
| Lead validation | guards only (`maxlength`) | ✅ source of truth |
| Lead storage (Supabase) | — | ✅ owns |
| Business + customer email (Resend) | — | ✅ owns |
| Admin-token check / CORS | sends token only | ✅ owns / enforces |
| Static build + deploy | ✅ (Netlify) | — |
| API host + env vars + secrets | — | ✅ (Render or similar) |

## Recommended setup order

The guiding rule: **stand the backend up first, then point the frontend at it.**
A frontend deployed before its backend exists will either error on submit or
(worse) be left pointing at the Monsoni backend. Some steps are inherently manual
and live — they are flagged 🔴 and must not be run automatically or without
explicit permission.

1. **Duplicate the frontend repo** for the client (rename project/repo). Do the
   normal re-brand work later; you only need the repo to exist now.
2. **Duplicate the backend repo** `monsoni-lead-engine` for the client (rename
   service). Carry over only `.env.example`, never a real `.env`.
3. **Configure backend environment placeholders** from the backend's
   `.env.example` — know which values you will need before touching live services
   (`monsoni-lead-engine/docs/environment-variables.md`).
4. **Configure Supabase** 🔴 — create the client's own Supabase project and the
   `leads` table; set `lead_status` default `new` and `created_at` default
   `now()` (`monsoni-lead-engine/docs/supabase-schema-and-data-flow.md`).
5. **Configure the email provider/domain** 🔴 — verify the client's sending
   domain in Resend (SPF/DKIM/DMARC); decide `FROM_EMAIL` and `BUSINESS_EMAIL`
   (`monsoni-lead-engine/docs/email-flow.md`).
6. **Deploy the backend first** 🔴 — to Render or an equivalent Node host; confirm
   `GET /health` returns `{ ok: true, service: ... }`.
7. **Set backend CORS / frontend origin** — `CORS_ALLOWED_ORIGINS` to the
   client's exact deployed frontend origin(s) once you know them. (Empty allows
   all origins — acceptable for early testing, not for launch.)
8. **Configure the frontend lead config** — set `endpoint`, `tokenStorageKey`,
   `csvFilenamePrefix` in `src/_data/leadSystem.js` to the **client's** backend
   and client-specific keys.
9. **Configure dashboard values if needed** — `tokenStorageKey` and
   `csvFilenamePrefix` are the per-client dashboard knobs; the admin token itself
   is entered at runtime, never stored in the repo.
10. **Deploy the frontend** — `npm run build` clean, deploy to Netlify (publishes
    `public/`). Confirm the live origin matches what you put in `CORS_ALLOWED_ORIGINS`.
11. **Run full manual QA** 🔴 — the end-to-end flow below.
12. **Hand off** — record (in the client's own secure store, not either repo) the
    deployed URLs, Supabase project, Resend account/domain, and where the admin
    token lives.

Backend-side specifics (steps 3–7) are owned by the backend repo. Where this
guide cannot prove a backend behaviour from frontend code or the backend docs, it
is marked `to confirm in monsoni-lead-engine`.

## Values that must match across repos

This is the heart of the cross-repo contract. The canonical wire format is the
backend's versioned contract `monsoni-lead-engine/contracts/lead-api.v1.json`
(sibling-checkout path `../monsoni-lead-engine/contracts/lead-api.v1.json`); the
table below is the frontend-side matching view of it. Frontend locations are
confirmed from this repo; backend locations and shapes are confirmed from that
contract and the `monsoni-lead-engine` docs where noted, otherwise marked to
confirm.

| Value | Frontend location | Backend location | What must match | Risk if wrong | When to test |
| --- | --- | --- | --- | --- | --- |
| Backend lead endpoint URL | `src/_data/leadSystem.js` → `endpoint` | deployed `/api/leads` base URL | frontend `endpoint` == deployed backend `/api/leads` | leads go nowhere, or to the wrong (e.g. Monsoni) backend | submit a test lead |
| CORS allowed origin | deployed frontend origin (Netlify) | `CORS_ALLOWED_ORIGINS` env | backend allow-list contains the exact frontend origin(s) | browser CORS errors on form + dashboard | first browser submit |
| Admin token convention | dashboard sends `Authorization: Bearer <token>` | `ADMIN_API_TOKEN` checked in routes | header convention + the actual token value | `401`; dashboard can't load or update | load dashboard |
| Public lead field names | form posts `{ name, email, phone, findUs, message }` | `POST /api/leads` body keys | exact key names | validation `400` / dropped fields | submit a test lead |
| `findUs` casing | sent as `findUs` (camelCase) | request key **and** Supabase column are `findUs` | camelCase on both sides | source not stored/shown | inspect stored lead |
| Lead success response | form treats `ok`/2xx as success | `201 { ok, leadId, message }` | envelope has `ok: true` | false "error" shown to visitor | submit a test lead |
| Dashboard list response | dashboard reads `{ ok, leads: [...] }` | `GET /api/leads` → `{ ok, leads: [...] }` | `leads` array key + envelope | dashboard shows nothing | load dashboard |
| Status update endpoint | `PATCH {endpoint}/{id}/lead-status`, body `{ leadStatus }` | `PATCH /api/leads/:id/lead-status`, returns `{ ok, lead }` | path + body key `leadStatus` (camelCase) | status change fails / reverts | change a status |
| Admin notes endpoint | `PATCH {endpoint}/{id}/admin-notes`, body `{ admin_notes }` | `PATCH /api/leads/:id/admin-notes`, returns `{ ok, lead }` | path + body key `admin_notes` (snake_case) | note save fails / reverts | save a note |
| `lead_status` vocabulary | select offers `new` / `contacted` / `closed` | accepts exactly `new` / `contacted` / `closed` | identical value set | `400 Invalid lead status` | change a status |
| CSV filename / client prefix | `csvFilenamePrefix` in `leadSystem.js` | — (frontend-only) | client-specific, not `monsoni-leads` | exported file mislabelled per client | export CSV |
| Customer/business email branding | — | `BUSINESS_EMAIL`, `FROM_EMAIL`, `CUSTOMER_EMAIL_BUSINESS_NAME`, `CUSTOMER_EMAIL_SUBJECT` | recipients + sign-off are the client's, not Monsoni's | client's leads emailed to wrong inbox / wrong brand | send a test lead 🔴 |
| Deployment domains | Netlify live origin | Render (or similar) backend URL | both sides reference the live URLs | silent breakage after a domain change | post-deploy smoke test |
| Contact-form-only rule | no public `mailto:`/phone route; `/contact/` form only | n/a | no public email route reintroduced | leaks an unmonitored route, bypasses lead capture | review contact page |

### Caveats on the matching values (honesty notes)

- **Request vs column casing traps** are real and confirmed: status uses the
  request key `leadStatus` (camelCase) but writes the `lead_status` column
  (snake_case); `admin_notes` matches its column; `findUs` is camelCase as both
  request key and column. Source:
  `monsoni-lead-engine/docs/api-contract.md` and `frontend-backend-sync-notes.md`.
- **Two distinct status fields.** `lead_status` (workflow: `new`/`contacted`/
  `closed`, editable from the dashboard) is **not** the same as `status`
  (operational: `received`/`processed`/`partially_processed`, set by the backend).
  Don't conflate them.
- **Supabase-level details remain to confirm directly in the client's Supabase
  project** (not provable from either repo's application code): the `id` type
  (UUID vs integer), whether `lead_status` actually defaults to `new`, whether
  `created_at` defaults to `now()`, and whether the column is stored quoted as
  `findUs` or folded to `findus`. `to confirm in monsoni-lead-engine` /
  the client's Supabase.
- **`company` was a dead search term, now removed.** The dashboard's
  client-side search no longer references `lead.company`; no public field
  collects `company` and the backend's selected `leadFields` do **not** include
  it (`monsoni-lead-engine/docs/supabase-schema-and-data-flow.md`).

## Lead misrouting prevention (the most serious risk)

The single most damaging cross-repo mistake is shipping a cloned client frontend
that still points at the **live Monsoni backend**. The client's public form would
then send that client's leads into Monsoni's Supabase and Monsoni's inbox.

Run these checks before any client frontend goes live:

1. **Search the cloned frontend for the Monsoni backend URL.** There must be no
   remaining reference to `monsoni-lead-engine.onrender.com` in
   `src/_data/leadSystem.js` (or anywhere else):

   ```bash
   grep -rn "monsoni-lead-engine.onrender.com" src/
   grep -rn "monsoni" src/_data/leadSystem.js
   ```

   Both should return nothing for a properly re-pointed client (other than, at
   most, comments you intend to keep). The bundled static guard
   `npm run check:client-misrouting` wraps these checks over the
   production-facing lead files and exits non-zero if any Monsoni baseline value
   (`endpoint` host, `tokenStorageKey`, or `csvFilenamePrefix`) remains. It is
   static and local only — no network, no `.env`, no leads, no email — and is
   manual-only (not wired into build/deploy). In the original Monsoni baseline
   repo it fails by design; verify it there with
   `node scripts/check-client-misrouting.mjs --allow-monsoni-baseline`.
2. **Confirm `endpoint` points at the correct client backend** and ends in
   `/api/leads`.
3. **Confirm the backend `BUSINESS_EMAIL`** points at the correct client/business
   owner inbox — not a Monsoni address. (Backend env; `to confirm in
   monsoni-lead-engine`.)
4. **Confirm CORS** (`CORS_ALLOWED_ORIGINS`) allows only the intended client
   frontend origin(s) where appropriate.
5. **Send only authorised manual test leads** 🔴 — never automated, never with
   real customer data.
6. **Verify the test lead lands in the correct Supabase project/table** for that
   client.
7. **Verify the emails go to the correct inboxes** — business notification to the
   client's `BUSINESS_EMAIL`, customer confirmation to the address you typed.

If any of these point at Monsoni values, **stop and fix before launch.**

## Full manual QA flow 🔴

This is a **live** end-to-end test. It writes to Supabase and sends real email,
so run it only with explicit permission, on the client's own (ideally
pre-production) configuration, and never with real third-party customer data. An
AI agent must not run this automatically.

1. Open the public frontend (deployed or local with a live backend).
2. Submit an **authorised test lead** from the contact form.
3. Confirm the frontend shows its success state and resets the form.
4. Confirm the backend received and stored the lead in the **correct** Supabase
   project/table.
5. Confirm the **business** notification email arrived at `BUSINESS_EMAIL`.
6. Confirm the **customer** confirmation email arrived at the submitted address,
   with the correct subject and sign-off name.
7. Open `/internal/leads/`.
8. Enter the admin token (stored only in `sessionStorage`).
9. Load leads — the test lead should appear.
10. Search/filter to find the test lead.
11. Change its status (`new` → `contacted` → `closed`) and confirm it persists.
12. Add an admin note and confirm it saves.
13. Export CSV and confirm the filename uses the client prefix and the rows are
    correct.
14. Confirm there are **no console errors** on home, a service page, `/contact/`,
    and `/internal/leads/`.
15. Confirm the mobile dashboard cards and contact form layout hold.
16. Confirm the dark/light toggle and theme crossfade still work.
17. Confirm **no real customer data** was used anywhere in this test.

Tie this together with the frontend's
[`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md) and the backend's
`monsoni-lead-engine/docs/backend-qa-checklist.md`.

## Launch checklist

- [ ] Frontend brand, copy, and metadata checked (no Monsoni text, no lorem).
- [ ] Backend env vars set on the host (required set throws on startup if missing).
- [ ] Supabase table/project confirmed for the client (`lead_status` default `new`).
- [ ] Email provider/domain verified in Resend; `FROM_EMAIL`/`BUSINESS_EMAIL` correct.
- [ ] `CORS_ALLOWED_ORIGINS` set to the client's live frontend origin(s).
- [ ] Frontend `endpoint` confirmed pointing at the client backend `/api/leads`.
- [ ] `ADMIN_API_TOKEN` set on the backend host only; never in the frontend repo.
- [ ] Dashboard loads, lists, updates status, saves notes, exports CSV.
- [ ] Live contact form confirmed end to end (authorised test lead).
- [ ] No Monsoni-specific values left by accident (URL, emails, token key, CSV prefix).
- [ ] No fake testimonials/results/social proof introduced.
- [ ] No public email/phone route unless the client deliberately wants one.
- [ ] No secrets committed to either repo (no real `.env`, token, or keys).
- [ ] Both repos pushed and deployed (by you, when ready — not in a docs pass).
- [ ] Final client handoff notes complete (URLs, projects, token location).

## Failure modes (and where to look)

| Symptom | Most likely cause | Where to check |
| --- | --- | --- |
| Form submits but no lead appears | wrong backend URL, or pointing at Monsoni | frontend `endpoint`; backend logs / Supabase |
| Lead stored but no emails sent | Resend key/domain unverified, or send failed silently | backend Resend config; row `*_sent_at` / `status` |
| Customer email sends but business does not | `BUSINESS_EMAIL` wrong/unset | backend env `BUSINESS_EMAIL` |
| Dashboard will not load | wrong endpoint, wrong token, or CORS | `endpoint`, admin token, `CORS_ALLOWED_ORIGINS` |
| Status update fails / reverts | path or body-key mismatch (`leadStatus`), or `401` | `PATCH .../lead-status`; token |
| Admin notes fail / revert | body-key mismatch (`admin_notes`), or `401` | `PATCH .../admin-notes`; token |
| CORS error in the browser console | frontend origin not in the allow-list | `CORS_ALLOWED_ORIGINS` vs live origin |
| Wrong backend URL | `endpoint` never re-pointed after clone | `src/_data/leadSystem.js` |
| Wrong admin token | token mismatch between host and what you pasted | backend `ADMIN_API_TOKEN`; dashboard input |
| Wrong Supabase project | backend pointed at another project | backend `SUPABASE_URL` |
| Wrong recipient email | `BUSINESS_EMAIL`/`FROM_EMAIL` wrong | backend env |
| Frontend still posts to Monsoni | the headline misrouting bug | `endpoint` + the misrouting checks above |

> Caveat (confirmed in `monsoni-lead-engine/docs/email-flow.md`): the backend
> still returns `201` "emails sent" even if an email actually failed, because the
> send-result check keys off a thrown exception rather than the Resend `error`
> object. Treat the row's `*_sent_at` timestamps as "attempted, not thrown", and
> check Resend's own dashboard for true delivery. This is a documented backend
> limitation, not something to fix from the frontend.

## What stays manual (for now)

These are intentionally manual and appropriate to keep manual for a solo-founder
workflow. Do not automate them into either repo in a documentation pass:

- Supabase project/table creation.
- Backend deployment configuration and host env vars.
- Email domain verification (SPF/DKIM/DMARC) in Resend.
- Admin token generation and rotation.
- CORS setup.
- Live lead-flow / email QA.
- Final client handoff.

## Future improvement (abstract later, not now)

Sensible later upgrades once the manual flow is proven:

- ✅ **Done:** a **shared API contract file** now exists at
  `monsoni-lead-engine/contracts/lead-api.v1.json`, so the wire format has one
  canonical source. These frontend docs reference it rather than redefining it.
  A possible further step is generating both sides' checks from it instead of
  maintaining mirrored tables by hand.
- A **Supabase migration/schema file** committed in `monsoni-lead-engine` so the
  `leads` table is reproducible rather than hand-built per client.
- `.claude/commands/` entries for new-client setup, to script the mechanical
  parts of the clone-and-configure.
- **Automated non-live integration tests** (against a test deployment, never
  production) for the API contract and auth.
- Clearer environment templates per client.
- ✅ **Done:** a deployment checklist script that **does not touch live
  services** now exists — `npm run check:client-misrouting`
  (`scripts/check-client-misrouting.mjs`). It scans the production-facing lead
  files for misrouting risks like a remaining Monsoni URL, token key, or CSV
  prefix, fails in strict client mode if any remain, and is manual-only. See
  "Lead misrouting prevention" above.
