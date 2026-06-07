# Client Clone Playbook: Monsoni Lead System

This playbook is for deploying the existing Monsoni lead-generation system for a new client. It is a clone-and-configure workflow, not a new feature build.

The playbook lives in the frontend repo for convenience, but a real client deployment needs both repositories:

- Frontend/static site: `monsoni`
- Backend/API: `monsoni-lead-engine`

## 1. Clone the two repositories

1. Clone or copy the frontend repo from `monsoni`.
2. Rename the frontend repo/project where appropriate for the client.
3. Clone or copy the backend repo from `monsoni-lead-engine`.
4. Rename the backend repo/service where appropriate for the client.
5. Keep the frontend and backend as separate deployable projects.

Do the normal client site setup in the frontend repo: update branding, page content, client data, contact details, metadata, images, and hosting settings as required. Do not change the lead-system behaviour unless there is a deliberate feature change outside this clone workflow.

## 2. Configure the frontend lead system

Update `src/_data/leadSystem.js` in the cloned frontend repo.

Set:

- `endpoint`: the deployed backend base lead endpoint for this client, ending in `/api/leads`.
- `tokenStorageKey`: a client-specific browser `sessionStorage` key, for example `clientNameAdminToken`.
- `csvFilenamePrefix`: a client-specific CSV export prefix, for example `client-name-leads`.

Important: do not leave a cloned client frontend pointing at the Monsoni backend. If `endpoint` still points to the Monsoni lead engine, the client's public contact form can send leads to the wrong system.

The deployed URL alignment is two-way:

- Backend deployed `/api/leads` URL goes into frontend `src/_data/leadSystem.js`.
- Frontend deployed origin goes into backend `CORS_ALLOWED_ORIGINS`.

## 3. Configure the backend host

Deploy the cloned `monsoni-lead-engine` backend to Render or an equivalent Node host.

The backend must provide:

- A Node runtime.
- A production environment variable store.
- A `PORT` value, or support the app's default local port.
- HTTPS for the deployed API URL.

Use the backend repo's `.env.example` as the safe template. Do not commit real `.env` files and do not place backend secrets in the frontend repo.

## 4. Backend Environment Variables

Configure these variables in the backend host.

Required:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Client Supabase project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key used only by the backend. |
| `RESEND_API_KEY` | Resend API key for sending emails. |
| `FROM_EMAIL` | Verified sender address/domain for outgoing emails. |
| `BUSINESS_EMAIL` | Client inbox that receives new lead notifications. |
| `ADMIN_API_TOKEN` | Long random bearer token for internal dashboard API access. |

Optional/defaulted:

| Variable | Default/Use |
| --- | --- |
| `PORT` | Defaults to `3000`; production hosts such as Render usually provide this. |
| `NODE_ENV` | Defaults to `development`; set to `production` for live deployments. |
| `CORS_ALLOWED_ORIGINS` | Optional in the backend, but should be set in production to the deployed frontend origin or origins. |
| `SERVICE_NAME` | Optional health-check/startup display name. |
| `CUSTOMER_EMAIL_BUSINESS_NAME` | Optional customer confirmation sign-off name; defaults to `Monsoni`. |
| `CUSTOMER_EMAIL_SUBJECT` | Optional customer confirmation subject; defaults to `We received your message`. |

For production clones, prefer an exact comma-separated CORS allow-list instead of broad CORS:

```text
CORS_ALLOWED_ORIGINS=https://client.example,https://www.client.example
```

## 5. Supabase Setup

Create a separate Supabase project for the client, then create or reuse the `leads` table expected by the backend and dashboard.

Public lead fields used by the system:

- `name`
- `email`
- `phone`
- `findUs`
- `message`

Admin fields:

- `lead_status`
- `admin_notes`

Display/date/processing fields:

- `id`
- `status`
- `submitted_at`
- `business_email_sent_at`
- `customer_email_sent_at`
- `created_at`

Set `lead_status` to default to `new` in Supabase unless the backend is later changed to set it explicitly.

Keep `SUPABASE_SERVICE_ROLE_KEY` backend-only. It must be stored in the backend host environment variables, never in frontend code, static files, client-side scripts, or public docs.

## 6. Resend Setup

Configure Resend for the client:

1. Verify the sender/domain that will be used for production email.
2. Set `FROM_EMAIL` to the verified sender address.
3. Set `BUSINESS_EMAIL` to the inbox that should receive lead notifications.
4. Decide whether the customer confirmation email can use the defaults.
5. If needed, set `CUSTOMER_EMAIL_BUSINESS_NAME` and `CUSTOMER_EMAIL_SUBJECT` for client-specific customer confirmation copy.

The backend sends the business notification first and then attempts the customer confirmation email.

## 7. Admin Token Handling

Generate a long random `ADMIN_API_TOKEN` for the client backend.

Rules:

- Store it only in the backend environment variables.
- Do not hardcode it in the frontend.
- Do not commit it.
- Do not put it in `src/_data/leadSystem.js`.
- The dashboard user pastes the token into the internal leads page when loading protected lead data.

The internal dashboard URL is hidden and noindexed, but the API token is the real protection.

## 8. Deployment URL Alignment

Before going live, check both directions:

1. Backend deploy gives you a base URL such as `https://client-lead-engine.example`.
2. Frontend `src/_data/leadSystem.js` uses `https://client-lead-engine.example/api/leads`.
3. Frontend deploy gives you an origin such as `https://client.example`.
4. Backend `CORS_ALLOWED_ORIGINS` includes `https://client.example` and any canonical `www` origin that will serve the contact form.

If the frontend endpoint and backend CORS origins do not match the deployed URLs, contact form submissions or dashboard requests can fail.

## 9. Live Smoke Test

Run this after both deployments are live and environment variables are set:

1. Submit the public contact form from the deployed frontend.
2. Confirm the lead appears in the client's Supabase `leads` table.
3. Confirm the business notification email sends to `BUSINESS_EMAIL`.
4. Confirm the customer confirmation email sends to the submitted customer address.
5. Open the internal dashboard at `/internal/leads/`.
6. Paste the admin token and load leads.
7. Save an admin note.
8. Change lead status between `new`, `contacted`, and `closed`.
9. Test mobile dashboard cards.
10. Test desktop dashboard table.
11. Test search, filter, and CSV export.

## Easy-To-Forget Checklist

- Frontend endpoint is not still pointing to the Monsoni backend.
- `CORS_ALLOWED_ORIGINS` includes the deployed client frontend origin or origins.
- Supabase `lead_status` defaults to `new`.
- Resend sender/domain is verified.
- Customer email business name and subject have been reviewed for the client.
- `ADMIN_API_TOKEN` is not stored in frontend code.
- Dashboard URL is noindex/hidden, but the backend API token is the real protection.
