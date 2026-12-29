# Americco Holidays — Complete tracking report

**Written:** 26 December 2026, 21:10 IST  
**Worktree:** `C:\Projects\americco-cursor` on `feat/M1-functional-foundation`  
**Live site:** `main` `bc45e66`  
**Purpose:** One file that records everything tracked in the permanent tracking pass, and everything asked in the 26 December 2026 tracking prompt.

See the [27 December dock follow-up](handoffs/cursor.md#dock-follow-up) for the current desktop and mobile behavior.

The subsequent [storefront review](handoffs/cursor.md#storefront-fixes-and-inner-pages--26-dec-2026) is recorded in the primary checkout. See [current progress](PROJECT_STATUS.md) and the [local screenshot gallery](audit/storefront-review.html).

This report is a snapshot. The live source-of-truth files remain:

| Prompt file | Canonical location | Role |
| --- | --- | --- |
| `PROJECT_STATUS.md` | `docs/PROJECT_STATUS.md` | Live snapshot |
| `TASKS.md` | `docs/TASKS.md` | Canonical task IDs |
| `CLIENT_REQUIREMENTS.md` | `docs/CLIENT_REQUIREMENTS.md` | Requirement inventory |
| `CHANGELOG.md` | `docs/CHANGELOG.md` | Dated changes |
| `BUG_TRACKER.md` | `docs/BUG_TRACKER.md` | Defects |
| `PENDING_INTEGRATIONS.md` | `docs/PENDING_INTEGRATIONS.md` | External dependencies |
| `PRODUCTION_CHECKLIST.md` | `docs/PRODUCTION_CHECKLIST.md` | Release gates |
| `MEMORY.md` | `docs/MEMORY.md` | Decisions and workflow |
| `PROJECT_HANDOFF.md` | `docs/PROJECT_HANDOFF.md` | Reviewer report |

Missing client facts stay in `docs/reports/client-requirements.md`. Session evidence stays in `docs/handoffs/cursor.md`.

---

## 1. What the prompt asked

On 26 December 2026 the owner asked Cursor to establish permanent project tracking, documentation and development accountability. The instruction applies to every future session.

### 1.1 Project documentation

Asked: inspect existing docs and establish or update the nine tracking files, reuse equivalent documents, avoid duplicate sources of truth.

Done:

- Reused and rewrote `TASKS.md`, `MEMORY.md`, `PROJECT_STATUS.md`, `PROJECT_HANDOFF.md`, `CHANGELOG.md` and `BUG_TRACKER.md`.
- Created `CLIENT_REQUIREMENTS.md`, `PENDING_INTEGRATIONS.md` and `PRODUCTION_CHECKLIST.md`.
- Kept missing client information in `docs/reports/client-requirements.md` instead of copying a second list.
- `TASKS.md` remains the ID registry. `CLIENT_REQUIREMENTS.md` maps requirements to those IDs.

### 1.2 Complete requirement inventory

Asked: track requirements from the original PRD, later client requests, Phases 1–8, Phase 8.5, Phases 9.1–9.10, outstanding integrations, admin functionality and production requirements. Assign stable IDs. Never silently remove an unfinished requirement.

Done: 256 inventory rows. Sources included PRD FR-01 to FR-20, TASKS IDs, client Phase 1–8 line items, Phase 8.5 corrections, Phase 9.1 audit items, CLIENT-P9-2 through CLIENT-P9-10, later owner requests, admin, integrations and production gates. Unfinished IDs were kept.

### 1.3 Task statuses

Asked statuses: NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, PARTIAL, BLOCKED, FAILED, DEFERRED, NOT APPLICABLE. Distinguish implemented from verified.

Done: `TASKS.md` and the inventory use that vocabulary. IMPLEMENTED means the code or page exists. VERIFIED means recorded tests or owner acceptance exist.

Current inventory counts: VERIFIED 114, PARTIAL 63, BLOCKED 26, NOT STARTED 29, IMPLEMENTED 16, DEFERRED 7, NOT APPLICABLE 1. FAILED 0. IN PROGRESS 0.

### 1.4 Live project status

Asked `PROJECT_STATUS.md` to include last updated date and time, current phase, Git branch, latest commit, overall and module percentages with numerator and denominator, completed/outstanding/blocked tasks, bugs, missing client information, pending integrations, recommended next phase and deployment status. Calculate from documented requirements. Do not exclude blocked items.

Done. Overall verified completion is **114 / 255 = 44.7%**. Historical Phase 1–8 62/74 = 83.8% and Phase 9.1 31/38 = 81.6% were not reused, because those reports excluded BLOCKED items.

### 1.5 Mandatory updates

Asked: read tracking docs at session start; after every milestone and before ending a session, update tasks, bugs, unresolved issues, statuses, decisions, migrations, external dependencies, changelog and handoff; persist the workflow in `AGENTS.md`.

Done: root `AGENTS.md`, `docs/AGENTS.md` and `docs/MEMORY.md` now require that workflow. The 26 December 2026 instruction authorizes tracking writes and remains until the owner changes it.

### 1.6 Project handoff report

Asked `PROJECT_HANDOFF.md` to be a self-contained reviewer report covering overview, stack, architecture, phases, pending work, client requirements, frontend, backend, database, admin, auth, payments/booking, content, security/performance, tests, deployment, limitations, recent changes and next actions. No secrets.

Done. See section 12 of this file and `docs/PROJECT_HANDOFF.md`.

### 1.7 End-of-session report

Asked: completed work, tests, remaining gaps, client input, external blockers, next recommended work, tracking documents updated. Do not mark production-ready without verification.

Done in section 14. Production-ready remains **no**.

### 1.8 Scope

Asked: tracking is permanent; do not begin a new development phase automatically; do not deploy, push or make destructive changes without authorization.

The original prompt also said: after establishing the tracking system, continue the currently authorized development work.

The approved tracking plan then said: documentation only; stop after tracking; do not start Phase 9.2.

What happened: tracking was established and the session stopped. Phase 9.2 was not started. Compact homepage search remains local REVIEW awaiting owner review. No commit, push or deploy.

---

## 2. Live snapshot

- Last updated: 26 December 2026, 21:05 IST
- Current phase: local REVIEW after compact homepage search. Client Phase 9.2 is not started.
- Branch: `feat/M1-functional-foundation`
- Latest relevant commit: `bc45e66`. Nothing on this branch is committed.
- Primary checkout: `C:\Projects\americco` remains `main` `bc45e66`
- Live deployment: https://americcoholidays.com serves the noindex preview on `bc45e66`
- Local 3200 holds uncommitted Milestone 1, client Phases 1–8, Phase 8.5, Phase 9.1, dock work and compact homepage search

---

## 3. Verified completion

Rule: VERIFIED / all inventoried requirements except NOT APPLICABLE. BLOCKED, PARTIAL, IMPLEMENTED, FAILED, NOT STARTED and DEFERRED stay in the denominator.

**Overall: 114 / 255 = 44.7%**

| Module | VERIFIED / applicable | Percent |
| --- | ---: | ---: |
| Homepage | 5 / 10 | 50.0% |
| Catalog | 35 / 55 | 63.6% |
| Destinations | 8 / 14 | 57.1% |
| Flights | 1 / 5 | 20.0% |
| Enquiry | 9 / 14 | 64.3% |
| Admin | 2 / 12 | 16.7% |
| Dock and footer | 34 / 45 | 75.6% |
| Integrations | 0 / 17 | 0.0% |
| Security and operations | 2 / 16 | 12.5% |
| Production | 4 / 29 | 13.8% |
| Discovery and design | 0 / 6 | 0.0% |
| Inner pages | 14 / 23 | 60.9% |
| Deferred growth | 0 / 9 | 0.0% |

---

## 4. Complete requirement inventory

Each row has a stable ID, module, status and TASKS mapping.

## 1. PRD functional requirements

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| FR-01 | homepage | PARTIAL | WEB-01, WEB-02 | Responsive homepage at 320–1920 with keyboard and touch. Local homepage checks exist. Full product and device QA remain open. |
| FR-02 | destinations | PARTIAL | WEB-03, GEO-01 | Destination discovery with filters and empty states. Drafts exist. Zero countries are published. |
| FR-03 | catalog | PARTIAL | WEB-03, API-01 | Published packages with slug, photos, duration and status. Six labelled samples are public. Verified prices are absent. |
| FR-04 | catalog | PARTIAL | WEB-04 | Package detail with itinerary and honest CTA. Price basis and inclusions wait on verified data. |
| FR-05 | catalog | PARTIAL | WEB-05, API-01 | Unsupported services stay hidden or enquiry-only. Admin publish exists locally for packages. |
| FR-06 | flights | PARTIAL | WEB-05, LEAD-01 | Search forms validate dates and party locally. Hotels and Bus remain planning previews. |
| FR-07 | integrations | BLOCKED | BOOK-02, PARTNER-01 | Review and FastMyTrip handoff. No approved partner contract. |
| FR-08 | integrations | BLOCKED | BOOK-01, BOOK-05 | Handoff idempotency. Partner sessions are not available. |
| FR-09 | integrations | PARTIAL | BOOK-05, LEAD-01 | Failure, retry or enquiry path. Enquiry exists locally. Partner failure handling does not. |
| FR-10 | enquiry | PARTIAL | LEAD-01 | Enquiry capture, spam controls and stored success/error states. Local only. Production collection is off. |
| FR-11 | admin | PARTIAL | CMS-01, CMS-02 | CMS for content, images, drafts and publish. Local package and destination review exists. Create, blog and media upload do not. |
| FR-12 | admin | PARTIAL | LEAD-02 | Enquiry admin with masked contacts. Local masked queue exists. Assignment, export and deletion do not. |
| FR-13 | production | PARTIAL | WEB-07, SEO-01 | SEO, canonical, sitemap and robots. Preview is noindex. Legacy redirects are unfinished. |
| FR-14 | production | NOT STARTED | QA-01, OBS-01 | Analytics for search, CTA, enquiry and handoff without raw contact data. |
| FR-15 | security | PARTIAL | DATA-PRIV, SEC-KEY-01 | Privacy and security. Local field encryption exists. Privacy notice, KMS and retention approval remain open. |
| FR-16 | admin | IMPLEMENTED | AUTH-01 | Staff MFA, sessions, RBAC and audit. Local worktree only. Not on `main` or the live site. |
| FR-17 | deferred | DEFERRED | AUTH-02 | Optional Google customer login. Guest booking remains required. |
| FR-18 | integrations | BLOCKED | BOOK-06 | Parent booking status. Browser return must never confirm a booking. |
| FR-19 | catalog | PARTIAL | CMS-01, WEB-04 | Content integrity for prices, claims and licensed images. Samples are labelled. Commercial facts are unpublished. |
| FR-20 | production | PARTIAL | INF-04, OPS-01, OBS-01 | Health, backup, restore, rollout and rollback. Preview deploy exists. Off-site backups and monitoring remain open. |

## 2. Discovery, design and foundation

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| DISC-01 | integrations | BLOCKED | DISC-01 | FastMyTrip owner, API docs, sandbox and approved fallback. |
| DISC-02 | production | PARTIAL | DISC-02 | Legacy URL, content, media and access inventory. |
| DISC-03 | integrations | PARTIAL | DISC-03 | MVP service matrix and authoritative pricing or support. |
| DISC-04 | production | NOT STARTED | DISC-04 | Hosting budget, traffic, region, RPO/RTO and managed vs VPS. |
| DISC-05 | production | NOT STARTED | DISC-05 | Privacy, retention, merchant responsibility and disclosures. |
| DISC-06 | discovery | PARTIAL | DISC-06 | Proposal acceptance and open decisions. |
| UX-01 | discovery | PARTIAL | UX-01 | Final logo, content voice, photography rights and reference use. Palette and type are approved. |
| UX-02 | discovery | PARTIAL | UX-02 | Sitemap and flows for search, detail, enquiry, handoff and admin. |
| UX-03 | discovery | PARTIAL | UX-03 | Homepage accepted at 320–1920. Remaining layouts still need owner review. |
| UX-04 | discovery | PARTIAL | UX-04 | Tokens, focus, contrast and navigation variants beyond the homepage. |
| UX-05 | discovery | PARTIAL | UX-05 | Planner, recovery, keyboard flow and unavailable-service prototypes. |
| INF-01 | security | VERIFIED | INF-01 | Monorepo, README, pinned apps and local clean-run evidence. |
| INF-02 | security | VERIFIED | INF-02 | Compose Postgres, Redis, API, web and worker with health checks. |
| INF-03 | production | PARTIAL | INF-03 | Baseline CI. Local scans passed. Hosted CI and branch protection are unverified. |
| INF-04 | production | PARTIAL | INF-04 | Live noindex preview on the VPS. Off-site backups, KMS and monitoring remain open. |
| PARTNER-POC | integrations | BLOCKED | PARTNER-POC | Capability flags, adapter and one approved sandbox or link proof. |
| DATA-01 | admin | PARTIAL | DATA-01 | Catalogue, enquiry, staff and later local migrations through `0015`. Restore strategy is incomplete. |
| COORD-01 | production | VERIFIED | COORD-01 | Sole-agent protocol, worktrees and handoff files. |

## 3. Public frontend, catalog and destinations

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| WEB-01 | homepage | PARTIAL | WEB-01 | Token system, shared components, nav, footer and 320 px shell. |
| WEB-02 | homepage | PARTIAL | WEB-02 | Homepage hero, services, destinations and packages with approved information only. |
| API-01 | catalog | PARTIAL | API-01 | Published read APIs with filters. Offers and blog remain unfinished. |
| WEB-03 | catalog | VERIFIED | WEB-03 | Destination and holiday listing/detail for labelled samples. |
| WEB-04 | catalog | PARTIAL | WEB-04 | Holiday detail itinerary accepted. Price and commercial CTA wait on verified data. |
| WEB-05 | flights | PARTIAL | WEB-05 | Flight discovery milestone 1 accepted. Live fares and later milestones wait on DISC-01. |
| WEB-06 | inner | PARTIAL | WEB-06 | About, help, contact, customize and terms exist. `/privacy`, blog and legal-entity confirmation remain open. |
| WEB-07 | production | PARTIAL | WEB-07 | Metadata, canonical and image baseline. Full SEO pass is Phase 9.8. |
| GEO-01 | destinations | PARTIAL | GEO-01 | Country, city and attraction hierarchy. Drafts stay unpublished until editor review. |
| M2-CAT | catalog | PARTIAL | M2-CAT | Local collection pages exist. Public category pages still wait on staff publish. |
| M3-UI | homepage | PARTIAL | M3-UI | Compact homepage search, stacking and featured-card checks are local. Secondary nav, loading heroes and queued live bugs remain. |
| HOME-SEARCH | homepage | VERIFIED | M3-UI, WEB-02 | Compact homepage search keeps Review trip on a 1280×720 first screen. Local Playwright and browser checks passed. Owner review is still open. |
| HOME-AIRPORT | homepage | VERIFIED | M3-UI, WEB-02 | Airport suggestions stay above homepage marquees. Local `elementFromPoint` and browser checks passed. |
| HOME-CARDS | homepage | VERIFIED | WEB-02 | Featured destination cards open the sample itinerary or country page after the stacking fix. |
| BUG-FLT-URL | flights | NOT STARTED | BUG-FLT-URL | Flight search writes destination changes back to the URL. |
| BUG-FLT-DONE | flights | NOT STARTED | BUG-FLT-DONE | Traveller dialog and review copy stay truthful, with no fake FastMyTrip handoff. |
| BUG-NAV | inner | NOT STARTED | BUG-NAV | Align secondary page nav with homepage nav. |
| BUG-LOAD | inner | NOT STARTED | BUG-LOAD | Directory loading states keep the destination or holiday heading. |

## 4. Admin, enquiry and security

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| AUTH-01 | admin | IMPLEMENTED | AUTH-01 | Staff identity, MFA, sessions and RBAC. Local only. |
| CMS-01 | admin | PARTIAL | CMS-01 | Package, country, city and attraction review. Destination create remains. |
| CMS-01-DEST | destinations | PARTIAL | CMS-01-DEST | Destination create, edit, review and publish. Review exists locally. 192 countries, 85 cities and 3 attractions remain `review`. |
| CMS-02 | admin | NOT STARTED | CMS-02 | Blog and offer editor, expiry and signed image upload. |
| LEAD-01 | enquiry | PARTIAL | LEAD-01 | Flight, stay, bus and local holiday enquiry. Production collection stays off. |
| LEAD-02 | admin | PARTIAL | LEAD-02 | Masked staff queue. Assignment, export and deletion remain. |
| JOB-01 | enquiry | NOT STARTED | JOB-01 | Background email with an approved provider. Local outbox log only. |
| SEC-KEY-01 | security | PARTIAL | SEC-KEY-01 | Local AES-256-GCM envelope exists. KMS, rotation and restore remain. |
| AUDIT-01 | admin | IMPLEMENTED | AUDIT-01 | Local staff audit events. Not on `main`. |
| M1-REV | admin | IMPLEMENTED | M1-REV | Owner review of local Milestone 1 on 3200. |
| CACHE-01 | security | PARTIAL | CACHE-01 | Public catalogue reads use a short production cache. Publish invalidation is unfinished. |
| RATE-01 | security | PARTIAL | RATE-01 | Enquiry and catalogue limits exist. Edge and replica-wide policy remain unfinished. |
| OBS-01 | security | NOT STARTED | OBS-01 | Structured logs, dashboards and alerts without PII. |
| INF-SCALE | production | NOT STARTED | INF-SCALE | Capacity, pool budget and load-balancer health. |
| SEC-01 | security | NOT STARTED | SEC-01 | Threat model and OWASP checks. |
| QA-01 | security | PARTIAL | QA-01 | Local Playwright exists. Staging E2E and legacy redirects remain. |
| QA-02 | security | PARTIAL | QA-02 | Axe and responsive checks exist locally. Physical Android testing remains. |
| QA-03 | security | NOT STARTED | QA-03 | Load test on approved staging. |
| OPS-01 | production | PARTIAL | OPS-01 | Daily same-disk dumps exist. Encrypted off-site restore drill remains. |
| DATA-PRIV | production | NOT STARTED | DATA-PRIV | Approved retention, privacy notices and deletion. |

## 5. FastMyTrip handoff and later growth

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| PARTNER-01 | integrations | BLOCKED | PARTNER-01 | Approved Mode A/B/C/D adapter. |
| BOOK-01 | integrations | NOT STARTED | BOOK-01 | Local booking-intent lifecycle. |
| BOOK-02 | integrations | NOT STARTED | BOOK-02 | Review UI and Continue to FastMyTrip CTA. |
| BOOK-03 | integrations | NOT STARTED | BOOK-03 | Server redirect issuance from an approved HTTPS destination. |
| BOOK-04 | integrations | BLOCKED | BOOK-04 | Price or availability revalidation where the contract supports it. |
| BOOK-05 | integrations | NOT STARTED | BOOK-05 | Partner timeout, retry and honest fallback. |
| BOOK-06 | integrations | BLOCKED | BOOK-06 | Authenticated parent status webhook. |
| M5-FMT | integrations | BLOCKED | M5-FMT | FastMyTrip handoff waits on DISC-01. No live booking. |
| AUTH-02 | deferred | DEFERRED | AUTH-02 | Optional customer OIDC, profile and wishlist. |
| CHAT-01 | deferred | DEFERRED | CHAT-01 | Grounded chatbot with human escalation. |
| PARTNER-02 | deferred | DEFERRED | PARTNER-02 | Real-time search only with a documented API. |
| UX-06 | deferred | DEFERRED | UX-06 | Field performance and conversion baselines. |
| GROW-01 | deferred | DEFERRED | GROW-01 | Later verticals, localization, corporate tools and CRM. |
| M4-ACCT | deferred | DEFERRED | M4-ACCT | Customer signup and chatbot wait on a PRD change. |

## 6. Migration, release and production gates

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| SEO-01 | production | PARTIAL | SEO-01 | Sitemap exists. Preview stays noindex. Legacy redirect map is unfinished. |
| MIG-01 | production | PARTIAL | MIG-01 | 17 research drafts imported unpublished. Editor review remains. Legacy backup and sample parity remain. |
| REL-01 | production | NOT STARTED | REL-01 | Staging UAT, CI, partner approval and owner sign-off. |
| REL-02 | production | BLOCKED | REL-02 | Further production deploy, DNS or indexing needs owner authorization. |
| REL-03 | production | PARTIAL | REL-03 | Live preview routes and TLS checked. Handoff, enquiry, mail and analytics remain. |
| HANDOFF-01 | production | NOT STARTED | HANDOFF-01 | Owner runbooks, admin training and access handover. |
| PROD-NOINDEX | production | VERIFIED | INF-04, SEO-01 | Live preview sends noindex. |
| PROD-ENQ-OFF | production | VERIFIED | LEAD-01, DISC-05 | Production enquiries stay disabled. |
| PROD-FMT-MOCK | integrations | PARTIAL | PARTNER-POC | FastMyTrip stays mock or disabled. Live partner mode is unverified. |
| PROD-PRIVACY | production | BLOCKED | WEB-06, DISC-05 | `/privacy` remains unpublished. |
| CLIENT-P1-8 | catalog | IMPLEMENTED | CLIENT-P1-8 | Client Phases 1–8 exist locally on 3200. Not on `main`. |
| CLIENT-P8-5 | catalog | IMPLEMENTED | CLIENT-P1-8 | Phase 8.5 verification and Explore by Experience correction. |
| CLIENT-P9-1 | inner | IMPLEMENTED | CLIENT-P9-1 | Phase 9.1 public-page audit and redesign. Homepage identity unchanged. |
| DOCK-REDESIGN | dock | IMPLEMENTED | DOCK-REDESIGN | Six-action dock with inactive Call and WhatsApp. Local checks passed. Owner review remains. |

## 7. Client Phases 1–8 line items

Source: [PHASE_1_TO_8_VERIFICATION.md](PHASE_1_TO_8_VERIFICATION.md). PASS is recorded as VERIFIED for the local 3200 pass.

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CP1-01 | catalog | VERIFIED | CLIENT-P1-8 | Package gallery dots. |
| CP1-02 | catalog | IMPLEMENTED | CLIENT-P1-8 | Pointer swipe on the package gallery. |
| CP1-03 | catalog | VERIFIED | CLIENT-P1-8 | Wishlist persistence across reload. |
| CP1-04 | catalog | VERIFIED | CLIENT-P1-8 | Package share live region. |
| CP1-05 | catalog | VERIFIED | CLIENT-P1-8 | Duration and nights on cards. |
| CP1-06 | catalog | VERIFIED | CLIENT-P1-8 | Route on cards and preview. |
| CP1-07 | catalog | PARTIAL | CLIENT-P1-8 | Inclusion icons only when inclusion strings exist. Current samples have none. |
| CP1-08 | catalog | VERIFIED | CLIENT-P1-8 | Request a quote CTA with no live price. |
| CP1-09 | catalog | VERIFIED | CLIENT-P1-8 | Quick View dialog. |
| CP1-10 | catalog | VERIFIED | CLIENT-P1-8 | Itinerary days in Quick View and detail. |
| CP1-11 | enquiry | VERIFIED | CLIENT-P1-8 | Enquire route without PII in the URL. |
| CP1-12 | catalog | PARTIAL | CLIENT-P1-8 | Route skeletons. |
| CP1-13 | catalog | VERIFIED | CLIENT-P1-8 | Equal card heights and no overflow. |
| CP1-14 | catalog | BLOCKED | CLIENT-P1-8 | Ratings, discounts and verified prices. |
| CP1-15 | homepage | PARTIAL | CLIENT-P1-8 | Homepage finder still uses the older holiday grid. |
| CP2-01 | catalog | VERIFIED | CLIENT-P1-8 | Israel is the first collection band. |
| CP2-02 | catalog | VERIFIED | CLIENT-P1-8 | Five homepage collection bands. |
| CP2-03 | catalog | VERIFIED | CLIENT-P1-8 | Carousel arrows. |
| CP2-04 | catalog | IMPLEMENTED | CLIENT-P1-8 | Collection drag. |
| CP2-05 | catalog | VERIFIED | CLIENT-P1-8 | View all opens the matching listing. |
| CP2-06 | catalog | VERIFIED | CLIENT-P1-8 | Listing URL filters. |
| CP2-07 | catalog | VERIFIED | CLIENT-P1-8 | Empty collection states. |
| CP2-08 | catalog | VERIFIED | CLIENT-P1-8 | Published counts only when packages exist. |
| CP2-09 | catalog | BLOCKED | CLIENT-P1-8 | Published Israel packages. |
| CP2-10 | catalog | BLOCKED | CLIENT-P1-8 | Published pilgrimage packages. |
| CP3-01 | catalog | VERIFIED | CLIENT-P1-8 | Quick View gallery, itinerary and form. |
| CP3-02 | dock | VERIFIED | CLIENT-P1-8 | Dock hidden while Quick View is open. |
| CP3-03 | catalog | VERIFIED | CLIENT-P1-8 | Holiday detail page. |
| CP3-04 | enquiry | VERIFIED | CLIENT-P1-8 | Two-step form persistence. |
| CP3-05 | enquiry | VERIFIED | CLIENT-P1-8 | Date and checkbox styling. |
| CP3-06 | enquiry | VERIFIED | CLIENT-P1-8 | Local enquiry reference without PII in the URL. |
| CP3-07 | admin | VERIFIED | CLIENT-P1-8 | Staff retrieval with masked contacts. |
| CP3-08 | catalog | PARTIAL | CLIENT-P1-8 | More than one package previewed by hand. |
| CP3-09 | enquiry | BLOCKED | CLIENT-P1-8 | Production enquiries. |
| CP3-10 | enquiry | NOT APPLICABLE | JOB-01 | Customer email. No mail provider is configured. |
| CP4-01 | dock | VERIFIED | DOCK-REDESIGN | Dock global on public pages and hidden for staff. |
| CP4-02 | dock | VERIFIED | DOCK-REDESIGN | Idle label rotation and hover pause. |
| CP4-03 | dock | VERIFIED | DOCK-REDESIGN | One expanded label. |
| CP4-04 | dock | PARTIAL | DOCK-REDESIGN | Pointer magnification. Later hover fix exists; scale values were not remeasured in Phase 8.5. |
| CP4-05 | dock | VERIFIED | DOCK-REDESIGN | Search, Ctrl/Cmd+K and Escape. |
| CP4-06 | dock | VERIFIED | DOCK-REDESIGN | Experience hits and interest hrefs. |
| CP4-07 | dock | PARTIAL | DOCK-REDESIGN | Empty and loading search states. |
| CP4-08 | dock | VERIFIED | DOCK-REDESIGN | Plan a trip and support stay honest. |
| CP4-09 | dock | VERIFIED | DOCK-REDESIGN | Hide for open dialogs. |
| CP4-10 | dock | VERIFIED | DOCK-REDESIGN | Mobile Enquire clearance. |
| CP4-11 | dock | VERIFIED | DOCK-REDESIGN | Detail quote clearance. |
| CP4-12 | dock | VERIFIED | DOCK-REDESIGN | Homepage marquee and search clearance. |
| CP4-13 | dock | BLOCKED | DOCK-REDESIGN | Verified phone and WhatsApp. |
| CP5-01 | catalog | VERIFIED | CLIENT-P1-8 | Homepage experience carousel. |
| CP5-02 | catalog | VERIFIED | CLIENT-P1-8 | `/experiences` index. |
| CP5-03 | catalog | VERIFIED | CLIENT-P1-8 | Experience category pages. |
| CP5-04 | catalog | VERIFIED | CLIENT-P1-8 | Catalogue matching. |
| CP5-05 | catalog | VERIFIED | CLIENT-P1-8 | Honest empty experience state. |
| CP5-06 | enquiry | VERIFIED | CLIENT-P1-8 | Prefill customize from an experience. |
| CP5-07 | dock | VERIFIED | CLIENT-P1-8 | Footer and search links to experiences. |
| CP5-08 | catalog | VERIFIED | CLIENT-P1-8 | Unknown experience slug is not found. |
| CP5-09 | production | VERIFIED | CLIENT-P1-8 | Experience routes in the sitemap. |
| CP5-10 | catalog | VERIFIED | CLIENT-P1-8 | No fabricated packages or counts. |
| CP5-11 | catalog | BLOCKED | CLIENT-P1-8 | Published matches for empty experience categories. |
| CP6-01 | dock | VERIFIED | CLIENT-P1-8 | Logo and navy footer. |
| CP6-02 | dock | VERIFIED | CLIENT-P1-8 | Published catalogue and experience links. |
| CP6-03 | enquiry | VERIFIED | CLIENT-P1-8 | Newsletter validation, save and duplicate handling. |
| CP6-04 | dock | VERIFIED | CLIENT-P1-8 | Mobile footer accordion. |
| CP6-05 | dock | VERIFIED | CLIENT-P1-8 | Presence countries. |
| CP6-06 | dock | VERIFIED | CLIENT-P1-8 | Legal links. |
| CP6-07 | dock | VERIFIED | CLIENT-P1-8 | Dock clearance above legal links. |
| CP6-08 | dock | VERIFIED | CLIENT-P1-8 | Staff routes omit the footer. |
| CP6-09 | dock | VERIFIED | CLIENT-P1-8 | Visible Pause removed from the footer. |
| CP6-10 | dock | BLOCKED | CLIENT-P1-8 | Socials, phones, WhatsApp and privacy. |
| CP7-01 | dock | VERIFIED | CLIENT-P1-8 | Labelled sample affiliation marks on local preview. |
| CP7-02 | dock | VERIFIED | CLIENT-P1-8 | No real affiliation claim. |
| CP7-03 | dock | VERIFIED | CLIENT-P1-8 | Recognition row motion. |
| CP7-04 | dock | PARTIAL | CLIENT-P1-8 | Hover, focus, hidden tab and reduced motion for recognition. |
| CP7-05 | dock | VERIFIED | CLIENT-P1-8 | Recognition dock clearance. |
| CP7-06 | production | IMPLEMENTED | CLIENT-P1-8 | Production hides sample affiliation marks. Unit tests exist. Production browser pass was not run. |
| CP7-07 | dock | BLOCKED | CLIENT-P1-8 | Verified affiliation logos. |
| CP8-01 | dock | VERIFIED | CLIENT-P1-8 | Labelled sample payment marks on local preview. |
| CP8-02 | dock | VERIFIED | CLIENT-P1-8 | No Visa, PayPal or RuPay claim. |
| CP8-03 | dock | VERIFIED | CLIENT-P1-8 | Payment row moves opposite the recognition row. |
| CP8-04 | dock | PARTIAL | CLIENT-P1-8 | Hover, focus and reduced motion for payments. |
| CP8-05 | dock | VERIFIED | CLIENT-P1-8 | Payment heading. |
| CP8-06 | production | IMPLEMENTED | CLIENT-P1-8 | Production hides sample payment marks. Unit tests exist. Production browser pass was not run. |
| CP8-07 | integrations | BLOCKED | CLIENT-P1-8 | Verified FastMyTrip payment methods. Americco does not take customer payments. |

Phase 4 originally recorded Call and WhatsApp as hidden. The later dock redesign shows them as visible and inactive. CP4-13 remains BLOCKED until verified numbers exist.

## 8. Phase 8.5 corrections

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CP85-01 | catalog | VERIFIED | CLIENT-P1-8 | Explore by Experience was missing and is now local. |
| CP85-02 | catalog | VERIFIED | CLIENT-P1-8 | Cards show nights. |
| CP85-03 | catalog | PARTIAL | CLIENT-P1-8 | Inclusion icons only when inclusion strings exist. |
| CP85-04 | catalog | VERIFIED | CLIENT-P1-8 | Interest chips use `/destinations?interest=`. |
| CP85-05 | dock | VERIFIED | CLIENT-P1-8 | Quick View hides the dock. |
| CP85-06 | dock | VERIFIED | CLIENT-P1-8 | Listing Enquire and detail quote stay clear of the dock at 390 px. |
| CP85-07 | catalog | VERIFIED | CLIENT-P1-8 | Footer experience links open experience pages. |
| CP85-08 | production | IMPLEMENTED | CLIENT-P1-8 | Sample Fixture and Pay marks hide when `APP_ENV=production`. |
| CP85-09 | catalog | VERIFIED | CLIENT-P1-8 | Package gallery keeps focus after a photograph change. |
| CP85-10 | dock | VERIFIED | CLIENT-P1-8 | Visible footer Pause stays removed. |
| CP85-11 | security | IMPLEMENTED | QA-02 | Physical devices remain unverified. |

## 9. Phase 9.1 audit items

Source: [PHASE_9_1_UI_AUDIT.md](PHASE_9_1_UI_AUDIT.md).

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CP91-01 | inner | VERIFIED | CLIENT-P9-1 | Public template inventory completed. |
| CP91-02 | inner | VERIFIED | CLIENT-P9-1 | Missing customer pages recorded, not fabricated. |
| CP91-03 | deferred | BLOCKED | M4-ACCT | Customer login, signup, reset, profile and enquiry history. |
| CP91-04 | deferred | BLOCKED | AUTH-02 | `/wishlist`. Session Saved remains on the homepage. |
| CP91-05 | production | BLOCKED | WEB-06, DISC-05 | `/privacy`. |
| CP91-06 | dock | BLOCKED | DOCK-REDESIGN | Standalone `/search`. Dock search is the current surface. |
| CP91-07 | inner | VERIFIED | CLIENT-P9-1 | Approved tokens, type and logo on inner pages. |
| CP91-08 | inner | VERIFIED | CLIENT-P9-1 | Shared recovery and empty states. |
| CP91-09 | enquiry | VERIFIED | CLIENT-P9-1 | Contact and customize enquiry craft. |
| CP91-10 | destinations | VERIFIED | CLIENT-P9-1 | Breadcrumbs, heroes and missing-photo honesty. |
| CP91-11 | inner | VERIFIED | CLIENT-P9-1 | Legal measure on terms. |
| CP91-12 | inner | VERIFIED | CLIENT-P9-1 | No second design system. |
| CP91-13 | dock | PARTIAL | CLIENT-P9-1 | Dock overlap on mid-page actions. |
| CP91-14 | destinations | VERIFIED | CLIENT-P9-1 | Offices country selection. |
| CP91-15 | destinations | VERIFIED | CLIENT-P9-1 | Offices keep Natural Earth geometry. |
| CP91-16 | destinations | VERIFIED | CLIENT-P9-1 | Offices distinguish unpublished addresses. |
| CP91-17 | enquiry | VERIFIED | CLIENT-P9-1 | Contact split enquiry. |
| CP91-18 | enquiry | VERIFIED | CLIENT-P9-1 | Customize split enquiry. |
| CP91-19 | destinations | VERIFIED | CLIENT-P9-1 | Destination cinematic templates. |
| CP91-20 | destinations | VERIFIED | CLIENT-P9-1 | Hide empty destination facts. |
| CP91-21 | destinations | VERIFIED | CLIENT-P9-1 | Directory filters and card rhythm. |
| CP91-22 | catalog | VERIFIED | CLIENT-P9-1 | Collection identity. |
| CP91-23 | catalog | VERIFIED | CLIENT-P9-1 | Empty collection recovery. |
| CP91-24 | catalog | VERIFIED | CLIENT-P9-1 | Experience pages. |
| CP91-25 | catalog | VERIFIED | CLIENT-P9-1 | Package detail quote. |
| CP91-26 | destinations | PARTIAL | CLIENT-P9-1 | Mixed city cards when a city has no reviewed photograph. |
| CP91-27 | enquiry | PARTIAL | CLIENT-P9-1 | Customize duplicate destination fields. |
| CP91-28 | catalog | BLOCKED | CLIENT-P9-1 | Published Israel and pilgrimage packages. |
| CP91-29 | destinations | BLOCKED | CLIENT-P9-5 | Missing destination photographs and verified guides. |
| CP91-30 | inner | VERIFIED | CLIENT-P9-1 | About without invented history. |
| CP91-31 | inner | VERIFIED | CLIENT-P9-1 | Help grouping. |
| CP91-32 | inner | PARTIAL | CLIENT-P9-1 | Help still-need-help copy. |
| CP91-33 | inner | VERIFIED | CLIENT-P9-1 | Terms page. |
| CP91-34 | flights | VERIFIED | CLIENT-P9-1 | Flights sample-fare honesty and layout. |
| CP91-35 | inner | VERIFIED | CLIENT-P9-1 | 404 recovery. |
| CP91-36 | admin | VERIFIED | CLIENT-P9-1 | Staff login craft. |
| CP91-37 | homepage | VERIFIED | CLIENT-P9-1 | Homepage consistency after 9.1. |
| CP91-38 | inner | VERIFIED | CLIENT-P9-1 | Unsubscribe and foundation pages. |
| CP91-39 | inner | IMPLEMENTED | CLIENT-P9-1 | Error page runtime. |
| CP91-40 | inner | VERIFIED | CLIENT-P9-1 | Overflow 320–1920. |
| CP91-41 | inner | VERIFIED | CLIENT-P9-1 | Before and after screenshots. |
| CP91-42 | inner | VERIFIED | CLIENT-P9-1 | Long names and filters. |
| CP91-43 | dock | PARTIAL | CLIENT-P9-1 | Dock clearance on every mid-page control. |
| CP91-44 | security | IMPLEMENTED | QA-02 | Physical devices, Firefox and WebKit for 9.1. |

## 10. Client Phases 9.2–9.10

These phases were defined in the 9.1 audit and have not started.

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CLIENT-P9-2 | inner | NOT STARTED | CLIENT-P9-2 | Motion polish. Office map selection is functional, not animated. |
| CLIENT-P9-3 | inner | NOT STARTED | CLIENT-P9-3 | Scroll performance. |
| CLIENT-P9-4 | inner | NOT STARTED | CLIENT-P9-4 | Skeleton system. |
| CLIENT-P9-5 | destinations | NOT STARTED | CLIENT-P9-5 | Destination photographs, verified guides, office addresses and company history. |
| CLIENT-P9-6 | security | NOT STARTED | CLIENT-P9-6 | Full functional QA. |
| CLIENT-P9-7 | security | NOT STARTED | CLIENT-P9-7 | Performance. |
| CLIENT-P9-8 | production | NOT STARTED | CLIENT-P9-8 | SEO. |
| CLIENT-P9-9 | security | NOT STARTED | CLIENT-P9-9 | Security audit. |
| CLIENT-P9-10 | production | NOT STARTED | CLIENT-P9-10 | Production cleanup. |

## 11. Later owner requests kept open

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| REQ-DOCK-SCROLL | dock | VERIFIED | DOCK-REDESIGN | Dock hides while scrolling and returns after idle. Local dock Playwright passed. |
| REQ-DOCK-HOVER | dock | VERIFIED | DOCK-REDESIGN | Hover magnification attaches after mount and releases on leave. |
| REQ-FOOTER-GAP | dock | VERIFIED | CLIENT-P1-8 | Navy footer meets the viewport bottom. Local footer checks passed. |
| REQ-FLAGS | destinations | VERIFIED | GEO-01 | FastMyTrip branch countries show local SVG flags. |
| REQ-HOME-DOCK | homepage | VERIFIED | WEB-02, DOCK-REDESIGN | Homepage dock stays hidden over search and marquees, then appears after Featured destinations. |

## Missing client information

The publication blockers remain in [reports/client-requirements.md](reports/client-requirements.md). They are not repeated here as a second list.


---

## 5. Canonical TASKS backlog

Unfinished IDs were kept. CLIENT-P9-2 through CLIENT-P9-10 and TRACK-01 were added.

## Phase 0 — Discovery & scope

| ID      | Priority | Status      | Task and acceptance                                                                                                                                                                                                         |
| ------- | -------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DISC-01 | P0       | BLOCKED     | Identify FastMyTrip integration owner; obtain authorized API/route docs, sandbox and capabilities per product. Output signed-off link/API mode and responsible teams; if no docs, obtain explicitly approved link fallback. |
| DISC-02 | P0       | PARTIAL     | Inventory legacy URLs, packages, destinations, blog, contact, media/licences, policies, DNS/mail/analytics access. Produce migration-map draft with high-value URLs/content owner.                                          |
| DISC-03 | P0       | PARTIAL     | Confirm MVP service list (holidays, flights, hotels proposed; visa/cruise/other configured per capability) and authoritative pricing/customer support. No product claimed booking-enabled without proof.                    |
| DISC-04 | P0       | NOT STARTED | Confirm hosting budget, traffic baseline, region, privacy/security requirements, expected RPO/RTO/availability. Compare managed vs VPS.                                                                                     |
| DISC-05 | P0       | NOT STARTED | Review field inventory/purpose/retention, merchant/operator responsibility and customer disclosures with owner and counsel as appropriate.                                                                                  |
| DISC-06 | P0       | PARTIAL     | Review six docs, confirm proposal acceptance and document open decisions. Scope approved before broad implementation.                                                                                                       |

Dependency: owner and parent developer access. Tasks can proceed independently for content and design while partner access is pending; integrated features cannot.

## Phase 1 — UX/UI design

| ID    | Priority | Status  | Task and acceptance                                                                                                                                                            |
| ----- | -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UX-01 | P0       | PARTIAL | Homepage palette and typography approved (D-08). Confirm final logo, content voice, photography rights and reference use.                                                      |
| UX-02 | P0       | PARTIAL | Design sitemap and flows: search/discovery, package detail, enquiry, handoff/status, admin. Account optional; guest-first.                                                     |
| UX-03 | P0       | PARTIAL | Homepage accepted at 320–1920 px. Complete and review responsive listings, details, booking review, enquiry and service layouts.                                               |
| UX-04 | P0       | PARTIAL | Homepage tokens, type and manual destination deck accepted. Extend the system to remaining components, focus/contrast states and navigation variants for review.               |
| UX-05 | P0       | PARTIAL | Homepage planner, holiday recovery, keyboard flow and drawer checked. Prototype unavailable services and expired/changed quotes. Confirm motion reference and approved assets. |

Exit: approved design notes and prototype covering MVP. No interface replica; no fabricated availability/reviews.

## Phase 2 — Project initialization

| ID          | Priority | Status                                                                                              | Task and acceptance                                                                                                                                                                                                                                                                            |
| ----------- | -------- | --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INF-01      | P0       | VERIFIED                                                                                            | Initialize monorepo, README, AGENTS.md entrypoint pointing to docs, .gitignore, .env.example, frontend (Next.js/TS/Tailwind), backend (FastAPI/Pydantic/Uvicorn), supported pinned dependencies. Clean clone builds and runs per README.                                                       |
| INF-02      | P0       | VERIFIED                                                                                            | Compose PostgreSQL, Redis, api, web, worker; configure local non-PII seed, service health, environment schema. One documented startup command works.                                                                                                                                           |
| INF-03      | P0       | PARTIAL                                                                                             | Baseline CI: lint/typecheck/tests/build, secret/dependency scans, OpenAPI type generation and protected branch. Deliberate failing test blocks CI. Local scans passed. Hosted CI remains unverified.                                                                                           |
| INF-04      | P0       | PARTIAL (live at americcoholidays.com on `bc45e66`; off-site backups and monitoring still open)     | Hostinger VPS per MEMORY D-15: Compose behind Caddy, production mode, enquiries off, noindex, backups, deploy and rollback per [DEPLOY](DEPLOY.md). One-command pull: `scripts/production_deploy.sh`. KMS, object storage, off-site backups and monitoring still need decisions.               |
| PARTNER-POC | P0       | BLOCKED                                                                                             | Dep: DISC-01. Create capability flags + adapter interface and dev mock regardless; verify one owner-approved real link/session in sandbox only when contract available. Document status and fallback.                                                                                          |
| DATA-01     | P0       | PARTIAL (0001–0004 on `main`; 0005–0015 local in the Cursor worktree)                               | Initial migrations: destination/package/itinerary, media, services, partner mapping, enquiries, content/audit/intent entities. Verify up migration and reviewed restore strategy on test DB. Local worktree adds staff auth, package categories, holiday enquiry kinds, destinations review, newsletter and affiliations. |
| COORD-01    | P0       | VERIFIED                                                                                            | Multi-agent protocol: local Git baseline, owner-assigned tasks, per-agent handoff files, one branch per task and one worktree per agent, coordination list for shared contracts, migrations, lockfiles, infrastructure and docs. Owner accepted the AGENTS.md changes on 25 Dec 2026.          |

Exit: clean clone, stable baseline CI and staging skeleton; partner POC evidence or documented fallback gate.

## Phase 3 — Public frontend and catalog

| ID     | Priority | Status                                                                                                                                    | Task and acceptance                                                                                                                                                                                                                                                                                                |
| ------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| WEB-01 | P0       | PARTIAL                                                                                                                                   | Build approved token system, shared shadcn/Radix components, navigation/footer and responsive shell. Check touch, focus, reduced-motion, 320px no overflow (FR-01). Shared shell exists locally. Remaining WEB-01 work is the unfinished 320 px and later-page review.                                              |
| WEB-02 | P0       | PARTIAL (homepage live with labelled samples, intro, marquees and destination background; compact search is local; published destination cards wait on CMS-01) | Home: hero, supported service discovery, destinations, packages, real approved info. No filler/fake reviews; responsive image sizing.                                                                                                                                                                              |
| API-01 | P0       | PARTIAL (destinations and packages accepted)                                                                                              | Typed published destinations/packages/services/offers/blog read endpoints and bounded filters/pagination; draft visibility and expired-offer tests (FR-02/03/05/19).                                                                                                                                               |
| WEB-03 | P0       | VERIFIED (local, sample content)                                                                                                          | Destination listing/detail, holiday filters/cards and accessible state; URL search params and empty state (FR-02/03).                                                                                                                                                                                              |
| WEB-04 | P0       | PARTIAL (itinerary page accepted; price basis and CTA wait on verified data)                                                              | Holiday detail: itinerary, verified indicative price basis, inclusions/exclusions/terms, supported CTA, mobile layout (FR-04).                                                                                                                                                                                     |
| WEB-05 | P0       | PARTIAL (flight milestone 1 accepted)                                                                                                     | Flight discovery milestones in [FLIGHT-DISCOVERY](FLIGHT-DISCOVERY.md); M1 local development preview accepted, M2–M4 not started or blocked. Service entry pages and search UI only for approved capability. Valid date/pax fields server validated when applicable; unsupported services hidden/enquiry-only (FR-05/06). |
| WEB-06 | P0       | PARTIAL (`/about`, `/contact`, `/help`, `/customize` and `/terms` live; `/privacy`, blog and confirmed legal entity still open)           | Blog/articles, about, FAQ, contact and owner-approved legal/support content.                                                                                                                                                                                                                                       |
| WEB-07 | P0       | PARTIAL                                                                                                                                   | Page metadata/canonical/structured data baseline, image optimization and public/private route behavior (FR-13). Sitemap and noindex exist. Full SEO remains Phase 9.8.                                                                                                                                             |
| GEO-01 | P0       | PARTIAL (Milestone A accepted locally; publishing waits on CMS-01 after AUTH-01)                                                          | Country, city and attraction hierarchy under `/destinations` with continent, region and interest discovery, FastMyTrip branch countries kept apart from destinations, flight pre-fill and SEO, per [DESTINATIONS](DESTINATIONS.md). Drafts are never public; facts need an editor before publishing.               |

Dependency: UX approval, content inventory, API schema. Mock public catalog during dev only; production seed/content require approval.

## Phase 4 — Backend, admin and leads

| ID         | Priority | Status                                                                                                                                      | Task and acceptance                                                                                                                                                                                                                                    |
| ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AUTH-01    | P0       | IMPLEMENTED (local only, Cursor worktree; not on `main` or the live site)                                                                   | Staff identity + MFA, secure sessions, RBAC/resource-level policies. Verify unauthenticated/unauthorized/disabled account access rejected (FR-16).                                                                                                     |
| CMS-01     | P0       | PARTIAL (local package, country, city and attraction review; destination create still NOT STARTED)                                          | Admin catalog and destination CRUD, draft/publish, content/media/SEO validation, audit. Drafts hidden; changes invalidate appropriate public reads (FR-11/19). Package, country, city and attraction list/edit/publish exist locally. Create does not. |
| CMS-02     | P0       | NOT STARTED                                                                                                                                 | Blog and offer editor, expiry handling; image upload signed authorization, type/size/licence metadata and quarantine policy.                                                                                                                           |
| LEAD-01    | P0       | PARTIAL (flight/stay/bus accepted; local holiday/package/customize path IMPLEMENTED in the Cursor worktree; production collection still off) | Enquiry UI/API, validation, abuse controls, minimized encrypted contact fields, retention; test persistent storage and response states (FR-10/15).                                                                                                     |
| LEAD-02    | P0       | PARTIAL (local masked queue IMPLEMENTED; assignment, export and deletion still NOT STARTED)                                                 | Agent queue: assignment, statuses, mask PII by default, authorized reveal/export, audit and deletion procedures (FR-12).                                                                                                                               |
| JOB-01     | P0       | NOT STARTED (local outbox log only in Milestone 1; no mail provider)                                                                        | Background email notifications with approved provider, retries/dedup, failure review, safe event payloads; SPF/DKIM/DMARC coordination.                                                                                                                |
| SEC-KEY-01 | P0       | PARTIAL                                                                                                                                     | KMS envelope + AES-256-GCM field protection with version/unique nonce, limited identity permissions; test roundtrip, rotation and restore. Local AES-256-GCM exists. KMS, rotation and restore remain.                                                 |
| AUDIT-01   | P0       | IMPLEMENTED (local staff auth and package/enquiry admin events; not on `main`)                                                              | Privileged audit logs with redacted metadata, test event capture and access restrictions.                                                                                                                                                              |

Exit: admin cannot be deployed anonymously; security, private response headers and encryption verified. Optional customer login stays deferred.

## Phase 5 — FastMyTrip handoff

| ID         | Priority | Status      | Task and acceptance                                                                                                                                                                                                |
| ---------- | -------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PARTNER-01 | P0       | BLOCKED     | Dep: DISC-01/PARTNER-POC. Implement approved Mode A/B/C/D per service; secure adapter auth, validated schema, timeouts and safe fallback. Integration tests against mock and real approved staging when available. |
| BOOK-01    | P0       | NOT STARTED | Local intent lifecycle, owner/session access, expiry and idempotency; no confirmed booking state inferred (FR-07/08/15).                                                                                           |
| BOOK-02    | P0       | NOT STARTED | Review UI with exact price basis, parent responsibility disclosure, "Continue to FastMyTrip" CTA and clear pending/failure/expired state (FR-07/09).                                                               |
| BOOK-03    | P0       | NOT STARTED | Server redirect issuance from approved route/parsed exact HTTPS origin/port/path. Test mixed hosts, encodings, userinfo, nested redirects, no PII/secret URL (FR-07/15).                                           |
| BOOK-04    | P0       | BLOCKED     | Dep: DISC-01. Price/availability/session revalidation where contract supports it; otherwise explicit link/enquiry behavior. Test changed price requiring new consent.                                              |
| BOOK-05    | P0       | NOT STARTED | Handle partner timeout, retries/idempotency, approved fallback and non-sensitive metrics; validate no fake status or duplicate requests (FR-08/09/14).                                                             |
| BOOK-06    | P1       | BLOCKED     | If supported, authenticated status webhook and reconciliation, dedup/replay defense. Verify signed events or status API; browser return never confirms (FR-18).                                                    |

Exit: real owner-authorized staging link/handoff verified for enabled services; if only Mode A, disclose re-entry and no integration claims. Do not run real bookings or payments without owner permission.

## Phase 6 — Security, cache, test and operations

| ID        | Priority | Status      | Task and acceptance                                                                                                                                                                                         |
| --------- | -------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CACHE-01  | P0       | PARTIAL     | Redis public cache and Next/CDN invalidation after publish. Test expiry, stale price protection, bounded keys, no private response cache. Public catalogue reads already use a short production cache.     |
| RATE-01   | P0       | PARTIAL     | Edge + atomic Redis rate limits per policy, trusted proxy/Retry-After, abuse controls. Verify limits consistent across replicas and safe unavailable-cache behavior. Enquiry and catalogue limits exist.  |
| OBS-01    | P0       | NOT STARTED | Structured logs/traces, dashboard; test uptime/readiness/5xx/latency/queue/partner alerts without PII.                                                                                                      |
| INF-SCALE | P0       | NOT STARTED | Capacity and connection pool budget; configure reverse proxy/managed LB, health checks; document single-host limitations vs HA requirement.                                                                 |
| SEC-01    | P0       | NOT STARTED | Threat model + OWASP-aligned checks: IDOR/RBAC, injection, XSS, CSRF/CORS, SSRF, open redirect, webhook replay if applicable, secrets and CSP. Resolve release-blocking issues.                             |
| QA-01     | P0       | PARTIAL     | Playwright customer/core admin E2E; validate navigation, forms, draft/live content, handoff/error and legacy redirects on staging. Local Playwright exists.                                                 |
| QA-02     | P0       | PARTIAL     | Accessibility checks (axe + manual), responsive 320/390/768/1024/1440, keyboard/focus/reduced motion; actual modest Android test. Physical devices remain unverified.                                       |
| QA-03     | P0       | NOT STARTED | Load test approved staging baseline (proposed 100 concurrent browsing users, realistic pacing) against local/mock or approved sandbox; measure p95, cache, CPU/DB. Never load test partner prod unapproved. |
| OPS-01    | P0       | PARTIAL     | Encrypted backups/PITR per provider, restore drill including keys, deployment rollback rehearsal and incident runbook. Daily same-disk dumps exist. Encrypted off-site restore remains.                     |
| DATA-PRIV | P0       | NOT STARTED | Approved retention/deletion, privacy notices and minimal analytics data; verify logs/events/export not exposing contact fields.                                                                             |

Exit: test evidence and release gates documented; no unresolved critical/high findings. Adjust proposed performance/availability targets only by owner approval.

## Phase 7 — Legacy migration and release

| ID         | Priority | Status      | Task and acceptance                                                                                                                                                                     |
| ---------- | -------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEO-01     | P0       | PARTIAL     | Crawl and review URL migration map; implement relevant permanent redirects, canonical, sitemap, robots/noindex, metadata and test no chains/broken high-value links. Sitemap exists. Preview stays noindex. |
| MIG-01     | P0       | PARTIAL     | Back up legacy site/data; migrate approved content/images, valid price/offer metadata; preserve old content recoverability. Review sample parity. 17 research drafts are imported unpublished. |
| REL-01     | P0       | NOT STARTED | Final environment validation, staging UAT, controlled migration, CI checks, partner approval, owner sign-off.                                                                           |
| REL-02     | P0       | BLOCKED     | Dep: owner authorization + release gate. Configure TLS/canonical host and approved DNS records preserving mail; deploy immutable artifact, smoke tests, monitor, rollback if necessary. Further deploys need owner authorization. |
| REL-03     | P0       | PARTIAL     | Verify live routes/handoff/enquiry (test without charge), mail, TLS, sitemap and analytics. Submit sitemap if authorized; track errors/SEO. Live preview routes and TLS were checked.    |
| HANDOFF-01 | P0       | NOT STARTED | Owner runbooks, admin training, support responsibilities, access handover and alert/backup owners; no secrets in handover docs.                                                         |

## Phase 8 — Post-launch and enhancements

- P1 AUTH-02: **DEFERRED**. Optional Google customer OIDC, profile/wishlist, consent and deletion; guest still works. Do not start until the owner changes the PRD.
- P1 CHAT-01: **DEFERRED**. Chatbot grounded only in published company content, with human escalation. Do not start until the owner changes the PRD.
- P1 PARTNER-02: **DEFERRED**. Real-time search/availability only with documented API not already present at M0.
- P1 BOOK-06: **BLOCKED**. Verified parent callbacks/status and attribution where supported.
- P1 UX-06: **DEFERRED**. Field performance/conversion baselines and evidence-guided optimizations.
- P2 GROW-01: **DEFERRED**. Additional verticals, localization, corporate tools and CRM after approvals.
- Operations: monitor availability, security patches, restore drills, SEO/404s and privileged access.

## Client revision backlog

These items continue the approved client revision after the 25 December 2026 ownership transfer. Milestone 1 is local IMPLEMENTED. Do not publish research drafts, start Milestone 2 public pages, enable production enquiries, or deploy without owner review.

| ID            | Priority | Status                                                                             | Task and acceptance                                                                                                                                                                                                        |
| ------------- | -------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1-REV        | P0       | IMPLEMENTED                                                                        | Owner reviews local Milestone 1 on 3200: staff MFA, package drafts, admin publish/unpublish, local holiday enquiry. No commit or deploy until approved.                                                                    |
| CMS-01-DEST   | P0       | PARTIAL (local country, city and attraction list/edit/publish; create still NOT STARTED) | Destination create, edit, review and publish on top of AUTH-01. Review exists locally. 192 countries, 85 cities and 3 attractions remain `review`.                                                                         |
| M2-CAT        | P0       | PARTIAL (local collection pages exist; public category pages wait on staff publish) | Public Israel, India, international and pilgrimage pages, Israel campaign page, banners and package search. Logo and preloader unchanged.                                                                                  |
| M3-UI         | P0       | IMPLEMENTED                                                                        | Compact homepage search, airport-menu stacking and featured-card checks are local. Destination card backgrounds and CardSwap timing were already live. Secondary nav, loading heroes, overlay edges and queued live bugs remain under BUG-NAV and BUG-LOAD. |
| BUG-FLT-URL   | P0       | NOT STARTED                                                                        | Flight search writes destination changes back to the URL.                                                                                                                                                                  |
| BUG-FLT-DONE  | P0       | NOT STARTED                                                                        | Traveller dialog and review copy stay truthful; no fake FastMyTrip handoff.                                                                                                                                                |
| BUG-NAV       | P1       | NOT STARTED                                                                        | Align secondary page nav with homepage nav without redesigning completed pages.                                                                                                                                            |
| BUG-LOAD      | P1       | NOT STARTED                                                                        | Directory loading states keep the destination or holiday heading instead of an empty navy hero.                                                                                                                            |
| M4-ACCT       | P1       | DEFERRED                                                                           | Customer signup and chatbot wait on an explicit PRD change.                                                                                                                                                                |
| M5-FMT        | P0       | BLOCKED                                                                            | FastMyTrip handoff waits on DISC-01. No live booking, no development-only prices presented as fares.                                                                                                                       |
| CLIENT-P1-8   | P0       | IMPLEMENTED                                                                        | Client Phases 1–8 verified locally on 3200, including Explore by Experience. See [PHASE_1_TO_8_VERIFICATION](PHASE_1_TO_8_VERIFICATION.md). Not on `main` or the live site.                                                |
| CLIENT-P9-1   | P0       | IMPLEMENTED                                                                        | Website-wide UI audit and premium redesign of underdeveloped public pages on 3200. Homepage identity unchanged. See [PHASE_9_1_UI_AUDIT](PHASE_9_1_UI_AUDIT.md). Not on `main` or the live site. Phase 9.2 is not started. |
| CLIENT-P9-2   | P0       | NOT STARTED                                                                        | Motion polish. Office map selection is functional, not animated. Do not start without owner authorization.                                                                                                                 |
| CLIENT-P9-3   | P0       | NOT STARTED                                                                        | Scroll performance.                                                                                                                                                                                                        |
| CLIENT-P9-4   | P0       | NOT STARTED                                                                        | Skeleton system.                                                                                                                                                                                                           |
| CLIENT-P9-5   | P0       | NOT STARTED                                                                        | Destination photographs, verified guides, office addresses and company history. Waits on client content.                                                                                                                   |
| CLIENT-P9-6   | P0       | NOT STARTED                                                                        | Full functional QA.                                                                                                                                                                                                        |
| CLIENT-P9-7   | P0       | NOT STARTED                                                                        | Performance.                                                                                                                                                                                                               |
| CLIENT-P9-8   | P0       | NOT STARTED                                                                        | SEO.                                                                                                                                                                                                                       |
| CLIENT-P9-9   | P0       | NOT STARTED                                                                        | Security audit.                                                                                                                                                                                                            |
| CLIENT-P9-10  | P0       | NOT STARTED                                                                        | Production cleanup.                                                                                                                                        |
| DOCK-REDESIGN | P0       | IMPLEMENTED                                                                        | Floating action dock redesign on 3200. Six colour-coded actions, readable rotating labels, inactive Call and WhatsApp until verified contacts exist. See [handoff](handoffs/cursor.md). Phase 9.3 is not started.          |
| TRACK-01      | P0       | VERIFIED                                                                           | Permanent tracking documents, status vocabulary, requirement inventory and session workflow. Documentation only. Phase 9.2 was not started.                                                                                |



---

## 6. Known bugs

# Bug tracker

Local Cursor worktree notes. Statuses match [TASKS.md](TASKS.md).

## Open

| ID | Area | Status | Notes |
| --- | --- | --- | --- |
| DOCK-CONTACTS | Floating dock | BLOCKED | Call and WhatsApp stay inactive until verified Americco telephone and WhatsApp Business numbers are published. |
| DOCK-WHATSAPP-MARK | Floating dock | BLOCKED | Official WhatsApp mark stays unused until a verified WhatsApp number exists and the unmodified Meta asset can be published. |
| DOCK-MIDPAGE | Public pages | PARTIAL | The floating dock still covers some mid-page controls, including contact date fields at 390 and office panel actions until the page is scrolled. |
| CMS-01-429 | Staff / catalogue | PARTIAL | A combined Playwright run can exhaust the shared catalog quota. Unavailable package reads can then render as HTTP 200, so an unpublished draft looks published until the window resets. Isolated staff 6/6 later passed and the draft stayed 404. |
| CITY-MIXED-CARDS | Destinations | PARTIAL | A city list uses a photo card only when that city has a reviewed photograph. Jakarta remains a text card beside photographed Bali. |
| CUSTOMIZE-DUP-DEST | Enquiry | PARTIAL | After a country is chosen, the GET chooser and the holiday form both show Destination. |
| HELP-INVITE-COPY | Help | PARTIAL | The still-need-help invitation still says holiday quote storage is not a separate approved form. |
| FORMAT-LOGOLOOP | Tooling | PARTIAL | `format:check` still reports only unchanged `apps/web/components/LogoLoop.css`. |
| PROD-SAMPLE-MARKS | Footer | IMPLEMENTED | Production hiding of labelled Fixture and Pay marks is covered by unit tests. A production browser pass is not recorded. |
| DEVICE-QA | QA | IMPLEMENTED | Physical Android, Firefox and WebKit for Phase 9.1 remain unverified. Phase 1–8 Firefox and WebKit subsets passed 58/58. |
| BUG-FLT-URL | Flights | NOT STARTED | Flight search does not write destination changes back to the URL. |
| BUG-FLT-DONE | Flights | NOT STARTED | Traveller dialog and review copy must stay truthful, with no fake FastMyTrip handoff. |
| BUG-NAV | Inner pages | NOT STARTED | Secondary page nav is not yet aligned with homepage nav. |
| BUG-LOAD | Directories | NOT STARTED | Directory loading states can show an empty navy hero instead of keeping the destination or holiday heading. |
| HOME-FINDER-GRID | Homepage | PARTIAL | The homepage finder still uses the older holiday grid and session Saved. |

## Closed locally

| ID | Area | Status | Notes |
| --- | --- | --- | --- |
| DOCK-LABEL | Floating dock | VERIFIED | Expanded labels are 16px/600 in a darker action colour on the white pill. |
| DOCK-HIDDEN | Floating dock | VERIFIED | All six planned actions render. Call and WhatsApp remain inactive. |
| DOCK-SCROLL | Floating dock | VERIFIED | The dock hides during scroll and returns after idle. Local dock Playwright passed. |
| DOCK-HOVER | Floating dock | VERIFIED | Hover magnification attaches after mount and releases on leave. |
| HOME-SEARCH-CUTOFF | Homepage | VERIFIED | Compact homepage search keeps Review trip on a 1280×720 first screen. |
| HOME-AIRPORT-STACK | Homepage | VERIFIED | Airport suggestions paint above homepage marquees. |
| HOME-CARD-CLICK | Homepage | VERIFIED | Featured destination cards open after the header and destinations-band stacking fix. |
| FOOTER-GAP | Footer | VERIFIED | The navy footer meets the viewport bottom. |
| BRANCH-FLAGS | Offices / footer | VERIFIED | FastMyTrip branch countries show local SVG flags. |


---

## 7. Pending integrations

# Pending integrations

**Last updated:** 26 December 2026, 21:05 IST

External or publication dependencies that the storefront cannot finish locally. FastMyTrip stays disabled outside local mock tests. No credentials are recorded here.

| ID | Integration | Status | Owner fact needed | Current behaviour |
| --- | --- | --- | --- | --- |
| INT-FMT | FastMyTrip booking handoff | BLOCKED | Authorized API or approved link, sandbox, service matrix and responsible teams | Development mock only. No live fares, booking, payment or partner calls |
| INT-MAIL | Transactional mail | NOT STARTED | Approved provider, from-address and SPF/DKIM/DMARC | Local outbox log only. No customer email |
| INT-KMS | Key management | PARTIAL | Managed KMS or equivalent, rotation and restore procedure | Local AES-256-GCM envelope with a local key |
| INT-ANALYTICS | Analytics and conversion events | NOT STARTED | Provider, consent and privacy review | No production analytics |
| INT-PHONE | Americco telephone | BLOCKED | Verified published number | Dock Call stays inactive |
| INT-WHATSAPP | WhatsApp Business | BLOCKED | Verified WhatsApp number and authorized mark | Dock WhatsApp stays inactive. Official artwork unused |
| INT-SOCIAL | Social profiles | BLOCKED | Verified Americco profiles | Footer socials stay hidden |
| INT-AFFIL | Affiliations and recognition logos | BLOCKED | Verified Americco memberships and authorized logo use | Local preview may show labelled sample marks. Production is coded to hide them |
| INT-PAYMARKS | FastMyTrip payment marks | BLOCKED | Verified parent payment methods | Local preview may show labelled sample marks. Americco does not take payments |
| INT-OFFSITE | Off-site backups and monitoring | NOT STARTED | Provider choice and alert owners | Daily same-disk dumps only. No uptime monitor |
| INT-DNS-MAIL | DNS and mail preservation | PARTIAL | Owner approval before any further DNS change | Apex and `www` serve the preview. Mail records were preserved at cutover |

Missing business copy that blocks publication is listed once in [reports/client-requirements.md](reports/client-requirements.md).


---

## 8. Missing client information

# Remaining client business information

These items block publication. They were not invented.

1. Editorial overviews, cities, attractions, seasons, culture, transport and official entry resources for the 192 draft countries.
2. Licensed photographs for the 146 countries that currently have none.
3. Verified commercial packages, or written approval to keep Request a quote as the only commercial path.
4. Holiday quote form approval, retention and notification rules. The enquiry API still covers flight, stay and bus only.
5. Office city, address, phone, email, hours, time zone and any staff names for India, United States, United Kingdom, Singapore and Kenya.
6. Confirmation of whether any country has more than one office.
7. Privileged database refresh or reset if existing ISO summaries should be replaced.
8. CMS-01 after AUTH-01, so editors can publish verified content.
9. Approval before any production deploy, DNS change or indexing.
10. Approval before adding Motion or Animate UI, because that would change the lockfile.
11. Decision on territories and travel markets, which are listed separately and not sold as holiday-package countries.
12. Nationality-specific visa sources before any visa advice is published.


---

## 9. Production checklist

# Production checklist

**Last updated:** 26 December 2026, 21:05 IST  
**Production-ready:** no

This checklist reuses the TASKS release gates and [DEPLOY.md](DEPLOY.md). The live site is a noindex preview on `main` `bc45e66`. Local 3200 is uncommitted and is not a production candidate until the owner reviews it.

## Current live gates

| Check | Status | Evidence |
| --- | --- | --- |
| Live preview reachable over TLS | VERIFIED | `https://americcoholidays.com` serves `bc45e66` |
| `noindex, nofollow` | VERIFIED | Preview stays unindexed |
| Production enquiries off | VERIFIED | `ENQUIRIES` remains disabled on the live site |
| FastMyTrip mock or disabled | PARTIAL | Live preview is labelled sample. No partner contract |
| `/foundation` 404 in production | VERIFIED | Production mode hides the diagnostic page |
| Same-disk daily dumps | PARTIAL | Dumps exist. Off-site copy is missing |
| Restore drill including keys | NOT STARTED | Local restore was tested during the 23 Dec setup. Off-site encrypted restore is open |
| Monitoring and alerts | NOT STARTED | No uptime monitor or alert owner |
| Privacy notice and `/privacy` | BLOCKED | DISC-05 remains open |
| Further deploy, DNS or indexing | BLOCKED | Needs owner authorization |

## Release quality checklist

Copied from TASKS. None of these is complete.

- [ ] Approved brand, service capabilities, prices, content rights and legal/support copy.
- [ ] Verified authorized handoff mode for every enabled bookable service.
- [ ] Guest journey and enquiry tested; staff MFA/RBAC, IDOR, rate limits, crypto verified.
- [ ] Mobile, accessibility, performance and security review passed.
- [ ] Data policy, retention/deletion, no PII in URLs/logs/analytics, privacy headers verified.
- [ ] Cache invalidation, partner outage, retries and queue failure behavior verified.
- [ ] CI, staging UAT, encrypted restore/rollback and monitoring alerts tested.
- [ ] Legacy URL map, content backup, DNS/mail plan, certs and approved cutover ready.
- [ ] Owner release approval; no critical/high security release blockers.
- [ ] Runbooks and handover assigned.

## Local work not on production

Milestone 1, client Phases 1–8, Phase 8.5, Phase 9.1, dock redesign and compact homepage search exist only on local 3200. They are not deployed.

## Deploy references

- Runbook: [DEPLOY.md](DEPLOY.md)
- Decision: MEMORY D-15
- Command after an approved GitHub `main` update: `scripts/production_deploy.sh`

Do not mark this checklist complete. Do not deploy from this file.


---

## 10. Changelog

# Changelog

Dated product and documentation changes. Live site remains `main` `bc45e66` unless a later deploy is recorded.

## 26 December 2026 — permanent project tracking

- Added the requirement inventory, status snapshot, reviewer handoff, pending integrations and production checklist.
- Replaced TASKS statuses with NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, PARTIAL, BLOCKED, FAILED, DEFERRED and NOT APPLICABLE.
- Recorded overall verified completion as 114 / 255 = 44.7%.
- No application change, commit, push or deploy. Client Phase 9.2 was not started.

## 26 December 2026 — compact homepage search

- Tightened the homepage search panel so Review trip stays on a 1280×720 first screen.
- Raised airport suggestions above Live offers and Discover Israel.
- Restored header and featured-card clickability after the stacking change.
- Rechecked the homepage dock. Local Playwright and browser checks passed. Owner review is open.

## 26 December 2026 — dock scroll and hover

- The dock hides while the page scrolls and returns after idle.
- Hover magnification attaches after mount and releases on leave.

## 26 December 2026 — floating action dock redesign

- Rebuilt the public floating dock as a compact white pill with six colour-coded circular actions and a readable rotating label.
- Restored Call and WhatsApp as visible but inactive actions until verified contacts are configured.
- Labels rotate every 3 seconds, pause on hover or focus, and stay readable without a pale wash or underline.
- Search, callback, plan and support keep their existing behaviour.

## 26 December 2026 — footer gap, branch flags and dock colour

- The navy footer meets the viewport bottom.
- FastMyTrip branch countries show local SVG flags.
- Dock actions keep distinct hues.

## 26 December 2026 — Client Phase 9.1

- Audited public templates on live and local 3200.
- Redesigned underdeveloped public pages on the approved tokens.
- Left the homepage identity, logo and preloader unchanged.
- Phase 9.2 was not started.

## 26 December 2026 — Client Phases 1–8 and Phase 8.5

- Package cards, collections, preview, dock, Explore by Experience, footer, recognition and payment marquees exist locally.
- Phase 8.5 added the missing Explore by Experience surface and recorded verification.
- Ratings, prices, phones, WhatsApp, socials, privacy, real affiliation logos and real payment logos stay unpublished.

## 25 December 2026 — ownership transfer and Milestone 1

- Cursor became the sole development agent.
- Local staff MFA, package review, destination review, 17 unpublished research drafts and local holiday enquiry were added in the Cursor worktree.
- None of that work is on `main` or the live site.

## 23–24 December 2026 — live noindex preview

- `americcoholidays.com` was cut over to the VPS preview.
- Destination drafts stayed unpublished.
- Featured-destination background and homepage autoplay were accepted locally and later reached `main`.

## 22 December 2026 — foundation and approved homepage

- Monorepo, Compose stack, approved Flights-first homepage, catalogue samples, flight milestone 1 and local enquiry intake.


---

## 11. Project status file

# Project status

**Last updated:** 26 December 2026, 21:05 IST  
**Current development phase:** Local REVIEW after compact homepage search. Client Phase 9.2 is not started.  
**Worktree:** `C:\Projects\americco-cursor` on `feat/M1-functional-foundation`  
**Latest relevant commit:** `bc45e66`. Nothing on this branch is committed.  
**Primary checkout:** `C:\Projects\americco` remains `main` `bc45e66`.

This file is the live snapshot. Task IDs live in [TASKS.md](TASKS.md). The requirement inventory lives in [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md).

## Verified completion

Rule: VERIFIED / all inventoried requirements except NOT APPLICABLE. BLOCKED, PARTIAL, IMPLEMENTED, FAILED, NOT STARTED and DEFERRED stay in the denominator.

**Overall: 114 / 255 = 44.7%**

| Module | VERIFIED / applicable | Percent |
| --- | ---: | ---: |
| Homepage | 5 / 10 | 50.0% |
| Catalog | 35 / 55 | 63.6% |
| Destinations | 8 / 14 | 57.1% |
| Flights | 1 / 5 | 20.0% |
| Enquiry | 9 / 14 | 64.3% |
| Admin | 2 / 12 | 16.7% |
| Dock and footer | 34 / 45 | 75.6% |
| Integrations | 0 / 17 | 0.0% |
| Security and operations | 2 / 16 | 12.5% |
| Production | 4 / 29 | 13.8% |

Other inventoried modules: discovery and design 0/6 = 0.0%, inner pages 14/23 = 60.9%, deferred growth 0/9 = 0.0%.

Phase 1–8 62/74 = 83.8% and Phase 9.1 31/38 = 81.6% are historical report figures. They excluded BLOCKED items and are not the project completion number.

## Deployment status

- Live site: [https://americcoholidays.com](https://americcoholidays.com) serves `main` `bc45e66` as a noindex preview.
- Local 3200 is ahead of `main` and uncommitted. It holds Milestone 1, client Phases 1–8, Phase 8.5, Phase 9.1, dock work and the compact homepage search pass.
- Production enquiries stay off. FastMyTrip stays mock or disabled. `/admin` and `/staff/login` are absent from the live site.
- No commit, push or deploy is authorized from this tracking pass.

## Completed or locally verified

These items have recorded local checks. They are not live and are not owner-accepted unless noted.

- INF-01, INF-02, COORD-01
- WEB-03 labelled sample catalogue pages
- Compact homepage search, airport-menu stacking, featured destination cards and homepage dock recheck
- Client Phase 1–8 line items that the 8.5 verification recorded as PASS
- Phase 9.1 items that the 9.1 audit recorded as PASS
- Live preview noindex and production enquiries remaining off

## Implemented, awaiting owner review

Local code exists. Owner review is still open. These items are IMPLEMENTED, not VERIFIED.

- AUTH-01 staff MFA and RBAC
- AUDIT-01 local staff audit events
- M1-REV Milestone 1
- CLIENT-P1-8 and CLIENT-P8-5
- CLIENT-P9-1
- DOCK-REDESIGN
- M3-UI compact homepage search

## Outstanding

- Destination, city and attraction create
- Blog, offers and signed image upload
- Assignment, export and deletion for the enquiry queue
- Mail provider and customer notifications
- FastMyTrip handoff, booking review and redirect
- Analytics, hosted CI, monitoring, off-site backups and restore drill
- Legacy redirects, staging UAT and owner handover
- Client Phases 9.2–9.10
- Flight URL write-back, traveller-dialog honesty, secondary nav alignment and directory loading headings

## Blocked

- DISC-01, PARTNER-POC, PARTNER-01, BOOK-04, BOOK-06, M5-FMT: FastMyTrip contract
- REL-02: further production deploy, DNS or indexing
- `/privacy`, production enquiries, verified prices, published Israel and pilgrimage packages
- Verified phones, WhatsApp, socials, affiliation logos and FastMyTrip payment methods
- Customer accounts, `/wishlist` and standalone `/search`
- Missing destination photographs and verified guides

## Known bugs and leftovers

See [BUG_TRACKER.md](BUG_TRACKER.md).

Open items include inactive Call and WhatsApp, CMS-01 catalog 429 flake, dock mid-page overlap, mixed city cards, customize duplicate destination fields, help invitation copy, `format:check` on unchanged `LogoLoop.css`, unverified production sample-mark hiding in a browser, and physical devices.

## Missing client information

The 12 publication blockers remain in [reports/client-requirements.md](reports/client-requirements.md).

## Pending integrations

See [PENDING_INTEGRATIONS.md](PENDING_INTEGRATIONS.md): FastMyTrip, mail, KMS, analytics, phones, WhatsApp, affiliations and payment marks.

## Recommended next development phase

Do not start a new phase without owner authorization.

Recommended next work, in order:

1. Owner review of the local 3200 stack, including compact homepage search.
2. Client content and FastMyTrip contract decisions that unblock publication.
3. Client Phase 9.2 motion polish, if the owner authorizes it.

Client Phase 9.2 was not started.


---

## 12. Project handoff report

# Project handoff

**Last updated:** 26 December 2026, 21:05 IST  
**Reviewer audience:** owner or later developer. No secrets, credentials, customer data or environment values are recorded here.

## Overview

Americco Holidays is a guest-first travel storefront for [americcoholidays.com](https://americcoholidays.com). FastMyTrip remains the parent booking platform. The live site is a noindex preview on `main` `bc45e66`. Local work in `C:\Projects\americco-cursor` on `feat/M1-functional-foundation` is uncommitted and ahead of `main`.

Current phase: local REVIEW after compact homepage search. Client Phase 9.2 is not started. Overall verified completion is 114 / 255 = 44.7%. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Stack

- Frontend: Next.js 16 App Router, React 19, TypeScript, Tailwind, shadcn/Radix
- API: FastAPI, Pydantic, Uvicorn
- Data: PostgreSQL, SQLAlchemy, Alembic, Redis
- Local run: Docker Compose. Cursor stack uses project `americco-cursor`, web 3200, API 8100
- Production: Hostinger VPS, Compose behind Caddy, TLS

Exact local commands are in [README.md](../README.md). Production steps are in [DEPLOY.md](DEPLOY.md).

## Architecture

Modular monolith. Next.js is presentation. FastAPI owns validated business data. PostgreSQL holds catalogue, enquiries and later local staff data. Redis is used for cache and rate limits. FastMyTrip is reached only through a capability adapter. Until an owner-approved contract exists, the adapter stays a development mock and handoff is blocked. See [ARCHITECTURE.md](ARCHITECTURE.md).

## Phases

| Phase | Local state |
| --- | --- |
| PRD M0 foundation and homepage | Homepage approved and live as a labelled preview |
| Catalogue, destinations, flights milestone 1 | Sample catalogue and destination drafts exist. Zero countries are published |
| Milestone 1 admin and local holiday enquiry | Implemented locally. Not on `main` |
| Client Phases 1–8 and 8.5 | Implemented locally on 3200 |
| Client Phase 9.1 | Public-page audit and redesign implemented locally. Homepage identity unchanged |
| Compact homepage search | Local checks passed. Owner review open |
| Client Phases 9.2–9.10 | Not started |
| FastMyTrip handoff | Blocked on DISC-01 |

## Client requirements

The full inventory is [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md). Missing business information is [reports/client-requirements.md](reports/client-requirements.md). Unfinished IDs stay visible in [TASKS.md](TASKS.md).

## Frontend

Live homepage: Flights-first hero, service tabs, destination deck, six labelled sample journeys, owner logo. Local 3200 also has collections, Explore by Experience, redesigned inner pages, a six-action dock and compact homepage search. Call and WhatsApp stay inactive until verified numbers exist. Sample affiliation and payment marks stay labelled locally and are coded to hide in production. A production browser pass of that hiding is not recorded.

Homepage search after the compact pass: Review trip stays on a 1280×720 first screen. Airport suggestions paint above homepage marquees. Featured destination cards open the sample itinerary or country page.

## Backend

Public catalogue reads are published-only. Enquiry intake encrypts contact fields and uses an insert-only role. Local staff auth, package review, destination review, newsletter and affiliation APIs exist only in the Cursor worktree. Production collection stays off. FastMyTrip routes stay disabled unless the development mock is configured.

## Database

Owner / `main` stack historically Alembic `0004`. Cursor worktree Alembic head is `0015` (`0001`–`0015` present). Migrations are additive. 192 countries, 85 cities and 3 attractions remain `review`. 17 research packages stay unpublished. Six labelled sample packages remain the public catalogue.

## Admin and auth

Staff MFA, sessions, RBAC, package review, destination review and a masked enquiry queue exist locally. `/staff/login` and `/admin` are 404 on the live site. Destination create, blog editor, media upload, enquiry assignment, export and deletion remain open. Customer accounts are deferred.

## Payments and booking

Americco does not take customer payments and does not implement a payment gateway. Booking review, FastMyTrip redirect and parent status are blocked. Browser return must never confirm a booking. Sample payment marks are labelled previews, not accepted methods.

## Content

Published commercial facts are absent. Ratings, discounts, verified prices, office addresses, phones, socials, affiliations, company history and most destination photographs stay unpublished rather than invented. `/privacy` is unpublished. Terms wording still needs legal-entity confirmation.

## Security and performance

Local field encryption uses AES-256-GCM with a local key. KMS, rotation, retention approval and `/privacy` remain open. Catalogue and enquiry rate limits exist. Combined Playwright can still 429 the catalog quota and then render an unavailable package as HTTP 200. Off-site backups, monitoring, OWASP audit and load testing are unfinished. Performance and full QA are Phases 9.6 and 9.7.

## Tests

Recorded local evidence lives in the Cursor handoff and the Phase 1–8 / 9.1 reports. Recent compact-homepage checks: lint, typecheck, Compose rebuild on 3200, homepage/marquee/dock Playwright 48/48, and browser confirmation of Review trip, airport stacking, featured cards and homepage dock. Physical devices remain unverified. This tracking pass ran no application tests because no application code changed.

## Deployment

Live preview is `bc45e66`, noindex, enquiries off. Local 3200 is uncommitted. Further deploy, DNS or indexing needs owner authorization. Production is not ready. See [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md).

## Limitations

- Live site does not include Milestone 1, Phases 1–8, 9.1, dock redesign or compact homepage search.
- FastMyTrip is unverified.
- Destination drafts are unpublished.
- Production enquiries are off.
- Call, WhatsApp, socials, affiliations and payment methods are unverified.
- Customer accounts and chatbot are deferred.

## Recent changes

1. Client Phases 1–8 and Phase 8.5 local verification
2. Phase 9.1 public-page audit and redesign
3. Footer gap, branch flags and dock colour
4. Floating dock redesign, then scroll/hover fixes
5. Compact homepage search, airport stacking and featured-card checks
6. Permanent tracking documents

## Pending work

See [PROJECT_STATUS.md](PROJECT_STATUS.md), [BUG_TRACKER.md](BUG_TRACKER.md), [PENDING_INTEGRATIONS.md](PENDING_INTEGRATIONS.md) and [TASKS.md](TASKS.md).

## Next actions

1. Owner reviews the local 3200 stack.
2. Owner supplies missing client facts and FastMyTrip contract details.
3. Only after authorization: commit, merge, deploy or start Client Phase 9.2.

Do not start Phase 9.2, commit, push or deploy from this handoff.


---

## 13. Persistent workflow now required

Every future session must:

1. Read the tracking files at the start.
2. Update them after each significant milestone and before ending the session.
3. Record bugs, unresolved issues, decisions, migrations, external dependencies, changelog and handoff.
4. Distinguish IMPLEMENTED from VERIFIED.
5. Avoid starting a new phase, deploying, pushing or making destructive changes without authorization.

Recorded in:

- `AGENTS.md`
- `docs/AGENTS.md`
- `docs/MEMORY.md` fact F-13

---

## 14. End-of-session report for the tracking pass

- Completed: permanent tracking documents, 256-row inventory, new status vocabulary, honest percentages, reviewer handoff, bug tracker, pending integrations, production checklist, persistent workflow.
- Tested: inventory counts were computed from the written rows. No application tests were run because no application code changed. Compact homepage search still rests on the earlier local Playwright 48/48 and browser checks.
- Incomplete: owner review of local 3200; destination create; blog and media upload; enquiry assignment/export/deletion; mail; analytics; hosted CI; monitoring; off-site restore; Phases 9.2–9.10; unpublished drafts; `/privacy`.
- Client input: the 12 publication blockers in section 8.
- External blockers: FastMyTrip contract, mail, KMS, analytics, phones, WhatsApp, affiliations, payment marks.
- Next recommended work: owner review of local 3200, including compact homepage search. Then client content and FastMyTrip decisions. Phase 9.2 only after authorization.
- Tracking documents updated: `CLIENT_REQUIREMENTS.md`, `TASKS.md`, `PROJECT_STATUS.md`, `PROJECT_HANDOFF.md`, `CHANGELOG.md`, `BUG_TRACKER.md`, `PENDING_INTEGRATIONS.md`, `PRODUCTION_CHECKLIST.md`, `MEMORY.md`, `AGENTS.md`, `docs/AGENTS.md`, `docs/handoffs/cursor.md`.
- Production-ready: no.
- Phase 9.2: not started.
