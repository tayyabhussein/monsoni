# Template configuration map

The client-specific and frontend-specific values in this repo: what they are now,
where they live, and the risk of forgetting them on a clone. Use this with the
[`new-client-setup-runbook.md`](new-client-setup-runbook.md).

**No secrets appear here.** The admin token, Supabase keys, and Resend keys are
backend-only and never live in this repo.

Legend for **Scope**: _Public_ = visible on the live site / in output;
_Internal_ = only used by the hidden dashboard; _Build-time_ = consumed during
the Eleventy build.

## Core brand & domain

| Value | Current Monsoni value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Brand name | `Monsoni` | `src/_data/client.js` (`name`) | Public + Build-time | Yes | Wrong brand in OG tags, manifest title, schema | Drives `og:site_name`, apple-web-app title |
| Contact email | `hello@monsoni.net` | `src/_data/client.js` (`email`) | Internal/schema | Yes | Wrong client email in schema/internal use | **Intentionally not rendered as a public `mailto:`** |
| Phone (tel/formatted) | empty `""` | `src/_data/client.js` (`phoneForTel`, `phoneFormatted`) | Public | If client has one | Fake/blank phone rendering | Left empty by design so nothing fake renders; schema checks before output |
| Address | `null` | `src/_data/client.js` (`address`) | Public | If client has one | Fake address | Left `null` by design |
| Socials | `null` | `src/_data/client.js` (`socials`) | Public | If client has them | Fake/broken social links | Left `null` by design |
| Domain | `https://monsoni.net` | `src/_data/client.js` (`domain`) | Public + Build-time | Yes | Wrong canonical URLs, OG URLs, sitemap host, robots sitemap line | No trailing slash; used by `base.html`, `sitemap.js`, `robots.html` |

## Lead system (frontend config)

| Value | Current Monsoni value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Lead API endpoint | `https://monsoni-lead-engine.onrender.com/api/leads` | `src/_data/leadSystem.js` (`endpoint`) | Public + Build-time | **Yes — critical** | **Client's leads sent to the Monsoni backend** | Read by contact form + dashboard via `window.LEAD_SYSTEM_CONFIG` |
| Token storage key | `monsoniAdminToken` | `src/_data/leadSystem.js` (`tokenStorageKey`) | Internal | Yes | Token collisions / confusion across client sites | `sessionStorage` key for the admin token |
| CSV filename prefix | `monsoni-leads` | `src/_data/leadSystem.js` (`csvFilenamePrefix`) | Internal | Yes | Exports labelled "monsoni-leads" for another client | Used for downloaded CSV filenames |

See [`frontend-lead-system-map.md`](frontend-lead-system-map.md) and
[`backend-boundary-and-api-assumptions.md`](backend-boundary-and-api-assumptions.md).

## Logos, images & favicons

| Value | Current Monsoni value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Primary logo | `logo-black.png` | `src/assets/images/logo-black.png` | Public | Yes | Monsoni logo on client site; broken OG image | Referenced in `header.html`, `footer.html`, and OG fallback in `base.html` |
| Logo `alt` text | `Monsoni logo` / `Monsoni Home page` | `src/_includes/sections/header.html`, `footer.html` | Public | Yes | "Monsoni" announced to screen readers / SEO | Hardcoded brand string in markup |
| Hero image | `cyber-city-01.webp` | `src/assets/images/` (used in `src/index.html`) | Public | Usually | Generic Monsoni hero | Served via `{% getUrl %}` with responsive `srcset` |
| Favicons | favicon set | `src/assets/favicons/` | Public | Yes | Monsoni favicon in client tabs | Regenerate via realfavicongenerator.net |
| Web manifest name | references Monsoni | `src/assets/favicons/site.webmanifest` | Public | Yes | Wrong PWA/app name | Contains brand string |
| Theme-color meta | `#F4F8FB` | `src/_includes/layouts/base.html` | Public | If palette changes | Mismatched browser chrome colour | — |

## Metadata / SEO

| Value | Current Monsoni value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Home title/description | `Monsoni \| Smart Websites & AI Automation Systems` … | `src/index.html` front matter | Public | Yes | Monsoni branding in search results | — |
| Per-page title/description | Monsoni-specific | `src/content/pages/*.html` front matter | Public | Yes | Wrong titles/descriptions | One per page |
| Internal page title | `Internal Leads \| Monsoni` | `src/internal/leads.html` front matter | Internal | Optional | Cosmetic only (noindex) | Not public |
| OG image fallback | `/assets/images/logo-black.png` | `src/_includes/layouts/base.html` | Public | If logo renamed | Broken social preview | — |

## Public copy with brand/service references

| Value | Current Monsoni value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Footer tagline & credit | "Foundations first…" / `© {year} Monsoni.` | `src/_includes/sections/footer.html` | Public | Yes | Monsoni tagline/credit on client site | `{% year %}` is dynamic — keep it |
| Service names & routes | Smart Websites, Automation Systems, Performance Optimisation, Local Search & Reviews | `header.html`, `footer.html`, `src/content/pages/*.html` | Public | Yes | Wrong services / dead links | Nav + footer + page permalinks must stay in sync |
| Page body copy | Monsoni copy | `src/index.html`, `src/content/pages/*.html` | Public | Yes | Monsoni copy on client site | Edit per client; no fake claims |
| Legal pages | Monsoni privacy/terms | `src/content/pages/privacy-policy.html`, `terms-of-service.html` | Public | Yes | Wrong/legally inaccurate content | Needs client legal review |
| Brand strings in SCSS comments | "Monsoni" / "Zanarkand" labels | `src/assets/sass/local.scss`, `about.scss`, `root.scss` | Build-time (comments) | Optional | Cosmetic only | Comments, not rendered |

## Public CTA / contact routing

| Value | Current Monsoni value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Primary CTA route | `/contact/` | `header.html`, `cta.html`, `footer.html` | Public | Usually keep | Broken CTA | Contact-form-only by design |
| Public email route | **none** | — | Public | Keep absent unless asked | Re-exposing email contradicts the contact-form-only decision | Do not restore without explicit request |

## Internal / build-time infrastructure (rarely changes per client)

| Value | Current value | File path | Scope | Change per client? | Risk if forgotten | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Internal dashboard route | `/internal/leads/` | `src/internal/leads.html` (`permalink`) | Internal | Optional | — | Must stay noindex + excluded from collections |
| `noindex` on dashboard | `noindex, nofollow` | `src/internal/leads.html` | Internal | No | Dashboard indexed by search engines | Keep |
| Theme palette | cyan/violet (`--primary: #3EDCFF` …) | `src/assets/sass/root.scss` (`:root`, `body.dark-mode`) | Build-time | If re-theming | Off-brand colours | Change variables, not the transition rules |
| Eleventy/build config | CodeStitch Intermediate defaults | `.eleventy.js`, `netlify.toml`, `src/config/**` | Build-time | Rarely | Broken build/deploy | Don't edit unless intentionally changing build |
| Package metadata | `Intermediate-Website-Kit-SASS`, CodeStitch repo URLs | `package.json` | Build-time | Optional | Cosmetic / stale upstream links | Not user-facing; **out of scope for a docs pass** |

## Unknown / to confirm

- Backend endpoint shape beyond `/api/leads` and the documented admin routes —
  `to confirm in monsoni-lead-engine`.
- `lead.company` was a dead reference in the dashboard search (no public field
  collects it and the shared contract has no `company`); it has now been removed.
  See [`frontend-lead-system-map.md`](frontend-lead-system-map.md).

Do not invent replacement values. Where a client value is unknown, leave the
field empty/`null` (as `client.js` already does) rather than inventing one.
