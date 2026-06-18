# Frontend ↔ backend integration checklist

A short, repeatable checklist for matching `monsoni` (frontend) and
`monsoni-lead-engine` (backend) values **before every deployment**. For the full
narrative, the setup order, and the failure-mode table, see
[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md).

British English. Backend-only items are marked **(backend / to confirm in
`monsoni-lead-engine`)** because they are not editable or fully provable from this
repo. Live tests are flagged 🔴 — never run them automatically.

The wire-format reference for the "shared contract checks" below is the backend's
canonical contract `monsoni-lead-engine/contracts/lead-api.v1.json` (sibling-checkout
path `../monsoni-lead-engine/contracts/lead-api.v1.json`). This checklist mirrors
it for quick use; if the two ever disagree, the contract file wins.

## Frontend checks (this repo)

- [ ] `src/_data/leadSystem.js` `endpoint` points at the **correct client
      backend** `/api/leads` — **not** `monsoni-lead-engine.onrender.com`.
- [ ] Frontend brand/domain values updated (`src/_data/client.js`).
- [ ] Contact form still posts exactly `name`, `email`, `phone`, `findUs`,
      `message` (do not rename or drop fields).
- [ ] `/internal/leads/` route still exists, noindex/nofollow, out of nav and
      sitemap.
- [ ] Dashboard JS still builds admin calls from the same `endpoint` base
      (`GET`, `PATCH .../lead-status`, `PATCH .../admin-notes`).
- [ ] Dashboard uses the `Authorization: Bearer <token>` convention; token in
      `sessionStorage` only, never hardcoded.
- [ ] Status values offered are exactly `new` / `contacted` / `closed`.
- [ ] Admin notes use the `admin_notes` body key.
- [ ] `csvFilenamePrefix` (and `tokenStorageKey`) updated to client-specific
      values, not `monsoni-leads` / `monsoniAdminToken`.
- [ ] No public `mailto:`/phone contact route reintroduced — `/contact/` form
      only, unless the client deliberately wants one.

## Backend checks (external — `monsoni-lead-engine`)

Mark these confirmed only against the backend repo/host; they are not inspectable
from this frontend repo.

- [ ] Backend deployed and healthy (`GET /health` → `{ ok: true, ... }`).
- [ ] Required env vars set on the host (the app throws on startup if any are
      missing). **(backend)**
- [ ] Supabase project/table correct for this client; `lead_status` defaults to
      `new`. **(backend / to confirm in `monsoni-lead-engine`)**
- [ ] `BUSINESS_EMAIL` is the client's inbox, not a Monsoni address. **(backend)**
- [ ] Customer email branding correct (`CUSTOMER_EMAIL_BUSINESS_NAME`,
      `CUSTOMER_EMAIL_SUBJECT`, `FROM_EMAIL` verified). **(backend)**
- [ ] `CORS_ALLOWED_ORIGINS` includes the client's exact live frontend
      origin(s). **(backend)**
- [ ] `ADMIN_API_TOKEN` set on the host and stored safely; never in this repo.
      **(backend)**
- [ ] The four endpoints the frontend calls exist and behave as in the contract.
      **(backend)**
- [ ] No secrets committed in either repo (no real `.env`, key, or token).

## Shared contract checks (must agree on both sides)

- [ ] **Public lead fields:** `name`, `email`, `phone` (optional), `findUs`,
      `message`.
- [ ] **`findUs` casing:** camelCase request key **and** Supabase column.
- [ ] **Response envelope:** everything is `{ ok: boolean, ... }`; `POST` →
      `{ ok, leadId, message }`, `GET` → `{ ok, leads: [...] }`, `PATCH` →
      `{ ok, lead: {...} }`.
- [ ] **`lead_status` values:** `new`, `contacted`, `closed`.
- [ ] **Admin token header:** `Authorization: Bearer <ADMIN_API_TOKEN>`.
- [ ] **Dashboard read fields:** `id`, `name`, `email`, `phone`, `findUs`,
      `message`, `status`, `lead_status`, `admin_notes`, `submitted_at`,
      `business_email_sent_at`, `customer_email_sent_at`, `created_at`.
- [ ] **Timestamp fields:** dashboard date uses `submitted_at`, falling back to
      `created_at`.
- [ ] **Error shape:** `{ ok: false, error }` (with `details` on validation
      `400`); `401` surfaced as "Unauthorized. Check your admin token."
- [ ] **CORS origin:** backend allow-list ⟷ frontend live origin agree.
- [ ] **Deployment URLs:** frontend `endpoint` ⟷ backend `/api/leads` URL agree.

> Casing traps to double-check: status request key is `leadStatus` (camelCase)
> but the column is `lead_status`; `admin_notes` matches its column; `findUs` is
> camelCase on both sides. Don't confuse `lead_status` (workflow) with `status`
> (operational, backend-set).

## Pre-launch live QA 🔴 (compact)

Run only with explicit permission, on the client's own config, no real customer
data:

- [ ] Submit an authorised test lead → frontend shows success.
- [ ] Lead lands in the **correct** Supabase project/table.
- [ ] Business email to `BUSINESS_EMAIL`; customer email to the submitted address.
- [ ] Dashboard: token loads leads; status change persists; note saves; CSV
      exports with the client prefix.
- [ ] No console errors; mobile layout and dark/light mode hold.

## Stop conditions

Halt the deployment if any of these are true:

- [ ] Frontend `endpoint` still points at the Monsoni backend.
- [ ] Backend recipient email (`BUSINESS_EMAIL`) still points at the wrong inbox.
- [ ] `ADMIN_API_TOKEN` is missing/unset on the backend host.
- [ ] CORS blocks the dashboard (origin not in `CORS_ALLOWED_ORIGINS`).
- [ ] A test lead appears in the wrong Supabase project.
- [ ] Any real secret appears in either repo or its docs.
- [ ] Uncommitted code changes are mixed into a documentation branch.
