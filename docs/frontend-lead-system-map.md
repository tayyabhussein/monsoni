# Frontend lead-system map

The lead system from the **frontend's** point of view: which files do what, the
fields involved, and what changes per client. For backend expectations see
[`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md).
For the two-repo clone workflow see
[`client-clone-playbook.md`](client-clone-playbook.md).

The canonical wire format (routes, body keys, response envelopes, enums, field
limits) is owned by the backend contract `monsoni-lead-engine/contracts/lead-api.v1.json`
(readable at `../monsoni-lead-engine/contracts/lead-api.v1.json` when both repos
are checked out as siblings). The tables below describe how this frontend
**consumes** that contract; they do not redefine it.

## Files

| Role | File |
| --- | --- |
| Frontend lead config (public) | `src/_data/leadSystem.js` |
| Public contact form + submit script | `src/content/pages/contact.html` |
| Internal dashboard page | `src/internal/leads.html` |
| Dashboard logic | `src/assets/js/internal-leads.js` |
| Dashboard styles | `src/assets/sass/internal-leads.scss` |

## Config flow

1. `src/_data/leadSystem.js` defines a `publicConfig` object:
   `{ endpoint, tokenStorageKey, csvFilenamePrefix }`, plus a `publicConfigJson`
   string (`JSON.stringify` output with each `<` replaced by the literal
   six-character sequence backslash-u-0-0-3-c, so the config is safe to inline
   inside a `<script>` block).
2. Both the contact page and the dashboard page inject it inline:
   `window.LEAD_SYSTEM_CONFIG = {{ leadSystem.publicConfigJson | safe }};`.
3. The public form reads `window.LEAD_SYSTEM_CONFIG.endpoint`.
4. The dashboard reads the same `endpoint`, plus `tokenStorageKey` (for
   `sessionStorage`) and `csvFilenamePrefix` (for CSV filenames).

Current Monsoni config (from `leadSystem.js`):

- `endpoint`: `https://monsoni-lead-engine.onrender.com/api/leads`
- `tokenStorageKey`: `monsoniAdminToken`
- `csvFilenamePrefix`: `monsoni-leads`

## API calls made by the frontend

| Call | Where | Auth | Body |
| --- | --- | --- | --- |
| `POST {endpoint}` | contact form submit | none | `{ name, phone, email, message, findUs }` |
| `GET {endpoint}` | dashboard load leads | `Authorization: Bearer <token>` | — |
| `PATCH {endpoint}/{id}/lead-status` | dashboard status change | `Bearer` | `{ leadStatus }` |
| `PATCH {endpoint}/{id}/admin-notes` | dashboard save note | `Bearer` | `{ admin_notes }` |

The frontend expects the list response as `{ ok: true, leads: [ … ] }` and treats
HTTP `401` as "Unauthorized. Check your admin token."

## Public contact form

- Form `id="cs-form-265"` in `src/content/pages/contact.html`.
- Fields: `name` (required, `maxlength 120`), `email` (required, `maxlength 254`),
  `phone` (optional, `maxlength 40`), `find-us` (required `<select>`, sent as
  `findUs`), `message` (required, `maxlength 5000`).
- On submit: disables the button, POSTs JSON, and shows a success / error /
  "server waking up" status message. On success it resets the form.
- The `maxlength` values are convenience guards; **the backend remains the source
  of truth for validation.**

## Data fields displayed in the dashboard

- **Columns:** Submitted at, Name, Email, Phone, Source (`findUs`), Lead status
  (editable `<select>`), Message.
- **Per-lead notes row:** a "Private internal notes" textarea + Save button
  (`maxlength 5000`).
- **Date:** uses `submitted_at` or falls back to `created_at`, formatted `en-GB`.
- **Lead status:** one of `new`, `contacted`, `closed` (defaults to `new` if the
  value is missing/unknown).

## Admin token usage (frontend perspective)

- The maintainer pastes the token into the dashboard's password field.
- It is stored only in `sessionStorage` under `tokenStorageKey`; it is never
  hardcoded and never written to the repo.
- It is sent as `Authorization: Bearer <token>` on the GET and PATCH calls.
- "Clear token" removes it from `sessionStorage` and resets the view.
- The hidden URL is **not** the security boundary — the backend Bearer check is.

## CSV export behaviour

- Client-side only (no server round trip).
- Exports the **currently visible (filtered)** leads, not always all leads.
- Columns: Submitted at, Name, Email, Phone, Source, Lead status, Message, Admin
  notes.
- Filename: `{csvFilenamePrefix}-YYYY-MM-DD.csv`.
- Includes a UTF-8 BOM and escapes values that start with `=`, `+`, `-`, `@`
  (spreadsheet formula-injection guard).

## Status update behaviour

- Changing the status `<select>` PATCHes `{ leadStatus }` to
  `{endpoint}/{id}/lead-status`.
- On failure (incl. `401`) it reverts the select to the previous value and shows
  an error; on success it updates the in-memory list and re-renders.

## Admin notes behaviour

- "Save note" PATCHes `{ admin_notes }` to `{endpoint}/{id}/admin-notes`.
- Requires a lead `id` and a token; disables the field while saving; reverts UI on
  error.

## What must change per client

- `endpoint` → the client's backend `/api/leads` (**critical** — otherwise leads
  go to Monsoni).
- `tokenStorageKey` → a client-specific key.
- `csvFilenamePrefix` → a client-specific prefix.
- Surrounding contact-page copy (tone), but not the field set or submit flow.

## What must never be exposed publicly

- The admin token (never hardcode; `sessionStorage` only).
- Any backend secret (Supabase service role key, Resend key) — these are not in
  this repo and must stay that way.
- Treat `/internal/leads/` as private: keep `noindex, nofollow`, exclusion from
  collections/sitemap, and absence from public nav.

## Backend assumptions and unknowns

- The frontend assumes the backend accepts the field names above and returns
  `{ ok, leads }`. Field naming is slightly mixed (the form sends `findUs`; admin
  fields are snake_case `lead_status` / `admin_notes`) — confirmed from frontend
  code, but the persisted column names live in the backend/Supabase.
- The dashboard search text no longer references `lead.company` (a dead term,
  now removed). The public form does **not** collect a company field and the
  shared contract's field set has no `company`, so nothing relied on it.

## Follow-up needed in `monsoni-lead-engine`

The shared contract `monsoni-lead-engine/contracts/lead-api.v1.json` now answers
most of what this section previously left open — the column names, the response
envelope, and the PATCH shapes all match the frontend's expectations there. What
remains:

- The `company` search term has been removed: the contract's field set has no
  `company` and no public field collects it, so `internal-leads.js` no longer
  searches `lead.company` and the `/internal/leads/` search placeholder no
  longer lists "company".
- A few persistence details the contract flags as assumptions rather than facts
  (the `id` type and the `lead_status` / `created_at` Supabase defaults) still
  need confirming against the client's live Supabase project.
- Future wire-format changes must update that contract first, then this doc.
