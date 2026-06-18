# Monsoni frontend — documentation index

This is the documentation system for the `monsoni` frontend repo, used as a
reusable **smart-website client starter**. British English throughout.

`monsoni` is the frontend half of a two-repo product. The backend lead API lives
in a separate repo, `monsoni-lead-engine`, and is treated here only as an
external companion dependency.

## Read first

- **[`frontend-starter-overview.md`](frontend-starter-overview.md)** — what this
  repo is and is not, how it is meant to be reused, and the productisation
  analysis (reusable now / client-specific / abstract later / stay manual).
- **[`../CLAUDE.md`](../CLAUDE.md)** and **[`../AGENTS.md`](../AGENTS.md)** —
  guardrails for AI agents editing this repo. Read before changing code.

## Setting up a new client

- **[`new-client-setup-runbook.md`](new-client-setup-runbook.md)** — the full,
  practical frontend setup guide (branding, metadata, images, sections, lead
  config, deploy, handoff).
- **[`new-client-in-60-minutes.md`](new-client-in-60-minutes.md)** — the
  compressed operational checklist for a fast clone.
- **[`client-clone-playbook.md`](client-clone-playbook.md)** — the **two-repo**
  (frontend + backend) clone-and-configure workflow, including backend env vars,
  Supabase, Resend and CORS. Use this when you also stand up a client backend.

## Editing or replacing public sections

- **[`section-editing-and-replacement-guide.md`](section-editing-and-replacement-guide.md)**
  — how to identify, edit, replace, rebuild, or remove a public section safely
  (CodeStitch is optional, not mandatory), while preserving dark mode and shared
  layout.

## Checking client-specific values

- **[`template-configuration-map.md`](template-configuration-map.md)** — the map
  of brand/domain/metadata/lead values: what they currently are, where they live,
  whether they must change per client, and the risk if forgotten.

## Testing before launch

- **[`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md)** — the QA
  checklist to run before a client site goes live.
- **[`lead-system-operational-handoff.md`](lead-system-operational-handoff.md)**
  — maintenance/handoff checklist for the **current live Monsoni** baseline and
  its smoke tests.

## The frontend/backend lead-system boundary

- **[`frontend-lead-system-map.md`](frontend-lead-system-map.md)** — the
  frontend-side map of the lead system: form, config, dashboard, scripts, fields,
  CSV/status/notes behaviour, and what must change per client.
- **[`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md)**
  — what the frontend expects from `monsoni-lead-engine`, what is confirmable from
  this repo, and what must be checked in the backend repo later.

The canonical wire format these docs reference (and do not redefine) is the
backend's versioned contract `monsoni-lead-engine/contracts/lead-api.v1.json`
(readable at `../monsoni-lead-engine/contracts/lead-api.v1.json` when both repos
are checked out as siblings).

## Full-system cross-repo docs (frontend + backend together)

The smart-website product is two repos — this `monsoni` frontend plus the
`monsoni-lead-engine` backend — deployed as one client system. These docs are the
crossover layer:

- **[`new-client-cross-repo-provisioning-checklist.md`](new-client-cross-repo-provisioning-checklist.md)**
  — the **operator runbook**: a single ordered, tick-box sequence for taking the
  system from the Monsoni baseline to a live new-client site across both repos.
  Start here for a clone; it points to the docs below for detail.
- **[`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md)**
  — the full-system runbook: setup order, the cross-repo values that must match,
  lead-misrouting prevention, the end-to-end manual QA flow, launch checklist,
  failure modes, and what stays manual.
- **[`frontend-backend-integration-checklist.md`](frontend-backend-integration-checklist.md)**
  — the short value-matching checklist to run before every deployment, plus stop
  conditions.

These build on the two-repo
[`client-clone-playbook.md`](client-clone-playbook.md) without repeating it.

## Quick "which file do I need?"

| I want to… | Read |
| --- | --- |
| Understand the starter concept | [`frontend-starter-overview.md`](frontend-starter-overview.md) |
| Spin up a new client site (full) | [`new-client-setup-runbook.md`](new-client-setup-runbook.md) |
| Spin up a new client site (fast) | [`new-client-in-60-minutes.md`](new-client-in-60-minutes.md) |
| Stand up frontend **and** backend | [`client-clone-playbook.md`](client-clone-playbook.md) |
| Work an ordered new-client provisioning runbook | [`new-client-cross-repo-provisioning-checklist.md`](new-client-cross-repo-provisioning-checklist.md) |
| Deploy the full two-repo client system | [`full-client-smart-website-deployment.md`](full-client-smart-website-deployment.md) |
| Match frontend/backend values before deploy | [`frontend-backend-integration-checklist.md`](frontend-backend-integration-checklist.md) |
| Edit/replace a public section | [`section-editing-and-replacement-guide.md`](section-editing-and-replacement-guide.md) |
| Find every value to re-brand | [`template-configuration-map.md`](template-configuration-map.md) |
| Understand the lead system (frontend) | [`frontend-lead-system-map.md`](frontend-lead-system-map.md) |
| Understand backend expectations | [`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md) |
| QA before launch | [`pre-launch-qa-checklist.md`](pre-launch-qa-checklist.md) |
| Maintain the live Monsoni site | [`lead-system-operational-handoff.md`](lead-system-operational-handoff.md) |
| Brief an AI agent | [`../CLAUDE.md`](../CLAUDE.md) / [`../AGENTS.md`](../AGENTS.md) |
