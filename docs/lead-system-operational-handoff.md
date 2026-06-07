# Lead System Operational Handoff

This checklist describes the current live Monsoni lead-generation baseline. It is for maintenance, testing, and handoff after future edits.

For cloning the system for a new client, use the separate [client clone playbook](client-clone-playbook.md). Do not use this document as the full clone workflow.

## Live Baseline

- Public contact route: `/contact/`.
- Internal dashboard route: `/internal/leads/`.
- Backend health route: `/health`.
- Backend lead API route family: `/api/leads`.
- Frontend/static site repository: `monsoni`.
- Backend/API repository: `monsoni-lead-engine`.
- Frontend lead-system config: `src/_data/leadSystem.js`.
- Clone workflow: `docs/client-clone-playbook.md`.

Currently live:

- Public contact form submission.
- Backend lead engine validation, storage, and email processing.
- Supabase lead storage.
- Business notification email.
- Customer confirmation email.
- Internal leads dashboard.
- Lead status updates.
- Private admin notes.
- CSV export.
- Mobile dashboard cards.
- Desktop dashboard table.

## System Boundaries

- The frontend holds only public lead-system configuration and must not contain production secrets.
- The public form posts to the configured backend `/api/leads` endpoint.
- The dashboard uses the same configured endpoint and asks the maintainer for the admin token at runtime.
- Supabase is the lead data store and source of truth for submitted leads, lead status, private notes, and timestamps.
- The backend owns validation, Supabase writes, email sending, admin authorisation, and CORS.

## Standard Smoke Test

Run this after meaningful edits or when checking a fresh deployment:

- Submit the public contact form from `/contact/`.
- Confirm the lead appears in the Supabase `leads` table.
- Confirm the business notification email arrives.
- Confirm the customer confirmation email arrives.
- Load `/internal/leads/` with the admin token.
- Save a private admin note.
- Change lead status between `new`, `contacted`, and `closed`.
- Check mobile dashboard cards.
- Check desktop dashboard table.
- Check search, filtering, and CSV export.

## After Frontend-Only Edits

- Contact form still submits to the expected endpoint.
- `/internal/leads/` still loads.
- `src/_data/leadSystem.js` still points at the correct live Monsoni backend endpoint.
- Dashboard works on mobile cards and desktop table layouts.
- Search, filtering, note editing, status changes, and CSV export still work.

## After Backend-Only Edits

- `/health` returns a healthy response.
- `POST /api/leads` still accepts public lead submissions.
- Admin routes still require `Authorization: Bearer <ADMIN_API_TOKEN>`.
- CORS still allows the deployed Monsoni frontend origin.
- Business and customer emails still send through Resend.
- Supabase inserts and updates still work.

## After Deployment Or Config Changes

- Frontend endpoint matches the deployed backend `/api/leads` URL.
- Backend CORS origins include the deployed frontend origin.
- Render or backend host environment variables are present and current.
- Supabase project and `leads` table are the intended live Monsoni resources.
- Resend sender/domain is verified and matches the intended sender.
- Admin token is present only in the backend environment and known only to authorised maintainers.

## Must Stay Secret

- Supabase service role key.
- Resend API key.
- Admin API token.
- Real `.env`, `.env.local`, `.env.production`, or similar secret files.
- Any production secret, private token, dashboard credential, copied environment value, or one-off access link.

## Do Not Expose

- Do not hardcode backend secrets in frontend code, static files, docs, screenshots, or tickets.
- Do not commit real environment files.
- Do not paste production secret values into documentation or chat.
- Do not store the admin token in `src/_data/leadSystem.js`.
- Do not treat the hidden dashboard URL as the security boundary; the backend Bearer token check is the protection.

## Deliberately Postponed

These are not part of the current MVP/client-boilerplate baseline:

- Richer analytics.
- Pagination.
- Advanced CRM pipeline.
- Client login system.
- Automated reminders.
- Deeper email customisation.
- Full multi-client SaaS conversion.

## Definition Of Done

The current MVP/client-boilerplate baseline is done when:

- A visitor can submit the contact form and the lead is stored in Supabase.
- The business receives the lead notification email.
- The customer receives the confirmation email.
- A maintainer can load the internal dashboard with the admin token.
- Lead status, private admin notes, search/filtering, mobile cards, desktop table, and CSV export all work.
- Production secrets remain backend-only and out of docs, source code, and generated files.
- Future client cloning is handled through the [client clone playbook](client-clone-playbook.md), not by expanding this handoff checklist.
