# Backend boundary and API assumptions

This is a **frontend-facing** boundary document. It records what this repo
expects from the backend, what can be confirmed from frontend code, and what must
be verified in the backend repo later. It deliberately does **not** document
backend internals.

## Canonical contract lives in the backend repo

The single source of truth for the lead API wire format is a versioned contract
file in the backend repo:

- `monsoni-lead-engine/contracts/lead-api.v1.json`

When both repos are checked out as siblings, you can read it locally at
`../monsoni-lead-engine/contracts/lead-api.v1.json`.

That contract owns the wire-format definition (routes, request body keys,
response envelopes, auth scheme, field set, enums, and field limits). This
document does **not** redefine it — it describes the contract from the
**frontend's consumption** point of view and points back to the canonical file.
The backend source code remains the executable implementation; the contract file
is the shared reference both repos align to. Confirm any wire-format detail
against `monsoni-lead-engine/contracts/lead-api.v1.json` before relying on it.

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

Several of these are now described in
`monsoni-lead-engine/contracts/lead-api.v1.json` (response bodies, the `findUs`
casing, validation limits). The items below remain the things to verify against
the backend source or the client's live Supabase project, since the contract is
documentation and flags some of them as assumptions itself:

- Exact persisted column names. The contract states the request key and column
  are both `findUs` (camelCase, not `find_us`) and flags that casing as fragile;
  confirm it in the live Supabase table.
- Whether a `company` field exists. The contract's field set does **not** include
  `company`, yet the dashboard search still references `lead.company` and no
  public field collects it — a harmless dead search term, recommended for cleanup
  (not part of this docs pass).
- Supabase-level defaults the contract cannot prove from code: the `id` type
  (UUID vs integer), `lead_status` defaulting to `new`, and `created_at`
  defaulting to `now()`. `to confirm in monsoni-lead-engine` / the live Supabase.
- Validation rules and limits (the frontend `maxlength` values are guards only;
  the contract's `fieldLimits` are the reference).
- CORS allow-list behaviour and any rate limiting.
- Email flow (business + customer) and its env vars, including the contract's
  caveat that `*_sent_at` timestamps mean "attempted, not thrown".

## What must be kept in sync between repos

- The field contract (`name`, `email`, `phone`, `findUs`, `message`; admin
  `lead_status`, `admin_notes`).
- The base route family (`/api/leads` and the two PATCH sub-routes).
- The deployed URLs (frontend `endpoint` ↔ backend CORS origins).
- Lead status vocabulary (`new`, `contacted`, `closed`).

If any of these change on one side, update the other side and these docs in the
same change. The agreed order is: a backend API change updates
`monsoni-lead-engine/contracts/lead-api.v1.json` first, then the backend source
and these frontend docs/source follow it. A frontend change that touches lead
request keys, response handling, admin auth, status values, or dashboard field
expectations must be checked against that contract before it ships.

## Honesty note

Everything above is inferred from **frontend** code (`leadSystem.js`,
`contact.html`, `internal-leads.js`) and the existing README/handoff docs. Where
a detail is owned by the backend and not provable here, it is marked
`to confirm in monsoni-lead-engine`. The authoritative wire format is the shared
contract `monsoni-lead-engine/contracts/lead-api.v1.json`; cross-check the
inferred shapes above against it rather than treating this frontend doc as the
contract.
