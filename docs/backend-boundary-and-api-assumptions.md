# Backend boundary and API assumptions

This is a **frontend-facing** boundary document. It records what this repo
expects from the backend, what can be confirmed from frontend code, and what must
be verified in the backend repo later. It deliberately does **not** document
backend internals.

## This repo is the frontend

`monsoni` is the static frontend. It holds **public** lead config and the
assumptions it depends on — nothing more. It contains no backend code, no
database, and no secrets.

## The backend lives in `monsoni-lead-engine`

A separate repo, deployed independently (on Render for the live Monsoni site at
`https://monsoni-lead-engine.onrender.com`). It owns lead validation, storage,
email, admin authorisation, and CORS. When cloning for a client, the backend is
cloned and configured separately — see
[`client-clone-playbook.md`](client-clone-playbook.md).

## Expected API role

The backend is the source of truth for:

- validating and persisting lead submissions,
- serving the protected lead list to the dashboard,
- updating lead status and admin notes,
- sending business + customer emails,
- enforcing admin authorisation and CORS.

The frontend only collects input, calls the API, and renders responses.

## Expected endpoints (as used by the frontend)

Base endpoint comes from `src/_data/leadSystem.js` → `endpoint`
(`…/api/leads`). The frontend calls:

| Method & path | Used by | Auth | Frontend sends | Frontend expects |
| --- | --- | --- | --- | --- |
| `POST /api/leads` | public contact form | none | `{ name, email, phone, findUs, message }` | JSON with `ok: true` on success |
| `GET /api/leads` | dashboard | `Bearer` token | — | `{ ok: true, leads: [...] }` |
| `PATCH /api/leads/:id/lead-status` | dashboard | `Bearer` token | `{ leadStatus }` | 2xx on success, `401` if unauthorised |
| `PATCH /api/leads/:id/admin-notes` | dashboard | `Bearer` token | `{ admin_notes }` | 2xx on success, `401` if unauthorised |

A backend health route (`/health`) is referenced in the operational handoff doc
but is **not** called by the frontend.

## Expected auth / admin-token behaviour

- Admin routes require `Authorization: Bearer <ADMIN_API_TOKEN>`.
- The token is entered at runtime in the dashboard and stored only in
  `sessionStorage`. It is **never** stored in this repo.
- A `401` is surfaced to the user as "Unauthorized. Check your admin token."
- Placeholder for any doc/config reference: `ADMIN_TOKEN=<set in deployment
  environment>`. Never write the real value anywhere in this repo.

## Expected CORS / deployment relationship

- The deployed frontend origin must be allowed by the backend's CORS
  configuration, or browser submissions and dashboard calls will fail.
- URL alignment is two-way:
  - backend `/api/leads` URL → frontend `src/_data/leadSystem.js` `endpoint`;
  - frontend deployed origin → backend allowed-origins list.
- Backend env var name for this is `CORS_ALLOWED_ORIGINS` (per the clone
  playbook); exact behaviour is owned by the backend.

## What the frontend depends on

- A reachable `endpoint` over HTTPS.
- The four routes above behaving as in the table.
- The list response envelope `{ ok: true, leads: [...] }`.
- Lead objects exposing (at least): `id`, `name`, `email`, `phone`, `findUs`,
  `message`, `lead_status`, `admin_notes`, and a date (`submitted_at` or
  `created_at`).

## What must be checked in the backend repo later

- Exact persisted field/column names and any mapping (`findUs` vs `find_us`).
- Whether a `company` field exists (the dashboard search references `lead.company`
  but no public field collects it). `to confirm in monsoni-lead-engine`.
- The precise success/error response bodies for each route.
- Validation rules and limits (the frontend `maxlength` values are guards only).
- CORS allow-list behaviour and any rate limiting.
- Email flow (business + customer) and its env vars.

## What must be kept in sync between repos

- The field contract (`name`, `email`, `phone`, `findUs`, `message`; admin
  `lead_status`, `admin_notes`).
- The base route family (`/api/leads` and the two PATCH sub-routes).
- The deployed URLs (frontend `endpoint` ↔ backend CORS origins).
- Lead status vocabulary (`new`, `contacted`, `closed`).

If any of these change on one side, update the other side and these docs in the
same change.

## Honesty note

Everything above is inferred from **frontend** code (`leadSystem.js`,
`contact.html`, `internal-leads.js`) and the existing README/handoff docs. Where
a detail is owned by the backend and not provable here, it is marked
`to confirm in monsoni-lead-engine`. Do not treat the inferred shapes as a
guaranteed backend contract until verified against that repo.
