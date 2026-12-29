# Americco Holidays — Implementation Roadmap and Task Tracker

## 29 December 2026 · Arabic preloader greeting

WEB-02 · VERIFIED locally. Arabic now appears in the first-visit introduction. [Evidence](handoffs/cursor.md#arabic-preloader-greeting).

## 29 December 2026 · Back navigation and morphing carousel arrows

UX-05 · VERIFIED locally. The shared interior Back button and Motion carousel controls passed desktop and emulated mobile tests, including nested history and safe fallbacks. [Evidence](handoffs/cursor.md#back-navigation-and-morphing-carousel-arrows).

## 29 December 2026 · Footer payment logos

CP8-01 through CP8-06 · VERIFIED on desktop and emulated mobile. The footer uses the five owner-confirmed payment options. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

WEB-03, WEB-04, GEO-01 and LEAD-01 · Public catalogue and enquiry access VERIFIED. DISC-05 · Consent and expiry implemented. First user authenticator setup and end-to-end production inbox use remain untested. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

CLIENT-P9-2 · IMPLEMENTED locally. Shared CSS-first motion, reverse exits and slim route progress. Owner review open. [Report](PHASE_9_2_MOTION.md). Phase 9.3 was not started.

## 29 December 2026 · Americco pilgrimage brochures

WEB-03, WEB-04, GEO-01 and LEAD-01 · VERIFIED locally for three owner pilgrimage tours. Broader launch gates remain unchanged. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

GEO-01, WEB-02, WEB-03, WEB-04 and LEAD-01 · VERIFIED locally for this follow-up. Both directory searches, India city and holiday cards, the package enquiry and homepage collection now cover the reported layouts. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

WEB-02, WEB-03, WEB-04, WEB-05, UX-05 and LEAD-01 · VERIFIED locally for the responsive reference pass. The two-step quote keeps existing validation and supported values. No change to broader task or release gates. [Report and local evidence](UI_REFERENCE_REVIEW.md).

29 December 2026. WEB-02. VERIFIED locally. The background gallery stages the upcoming photo and the phone intro continues when artwork is delayed. [Cover and intro evidence](handoffs/cursor.md#cover-and-mobile-intro).

28 December 2026. UX-03, UX-05 and DOCK-REDESIGN. VERIFIED locally for the six-style Plan a trip picker, arrow fill, touch feedback and itinerary links. Existing broader tasks retain their status. [Picker evidence](handoffs/cursor.md#travel-style-picker).

28 December 2026 · UX-05. VERIFIED locally. The flight planner airplane follows the dotted route and stays centered with reduced motion. [Chrome evidence](handoffs/cursor.md#flight-route-motion).

28 December 2026. UX-05, M3-UI and WEB-05. Four-service planner implemented and checked locally. Broader prototype work remains open. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. BUG-FLT-URL, BUG-NAV and BUG-LOAD VERIFIED locally. CMS-01-429 remains PARTIAL. No phase change. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. DATA-01, WEB-03 and WEB-04 VERIFIED locally. Every holiday displays a per-person INR comparison. Commercial approval remains separate. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. DATA-01, WEB-03 and WEB-04 VERIFIED locally. All 200 researched itineraries including Jerusalem appear alongside six samples. Commercial publication remains open. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. DATA-01 and WEB-03/04. Local review covers all 200 research packages. 199 drafts have database references and the locked Jerusalem draft has separate evidence. CP7-01 text memberships verified. CP7-07 logo permissions remain open. CP4-13 deferred by owner. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** Unpublished 10/10/10/5 research drafts and a fail-closed FastMyTrip adapter on `main` `9120313`. See [session evidence](handoffs/cursor.md#active-work).

**Version:** 1.4 | **Date:** 29 December 2026 | **Current phase:** Local REVIEW after Client Phase 9.2 motion polish. CLIENT-P9-2 is IMPLEMENTED locally. Phase 9.3 is not started. Live catalogue release is `741ab82`.

**Source:** PRD.md, ARCHITECTURE.md, RULES.md, DESIGN.md and [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md). Record decisions and blockers in MEMORY.md.

This file is the engineering backlog and ID registry. The requirement inventory lives in [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md). Missing client facts stay in [reports/client-requirements.md](reports/client-requirements.md). Never silently drop an unfinished row.

The owner approved the [Flights-first homepage](http://127.0.0.1:3100/), [palette and typography](DESIGN.md) on 22 December 2026. Use this single reference for future work. Other screens, production content and booking capability still require review.

## 1. Tracking convention

- **NOT STARTED** = ready when dependencies are met.
- **IN PROGRESS** = actively being implemented.
- **IMPLEMENTED** = code or page exists and still needs owner review or a later verification pass.
- **VERIFIED** = recorded tests or owner acceptance exist.
- **PARTIAL** = some acceptance is met and unfinished work remains.
- **BLOCKED** = prerequisite unavailable.
- **FAILED** = recorded checks failed.
- **DEFERRED** = waits on an owner PRD change.
- **NOT APPLICABLE** = outside the current product.

IMPLEMENTED is not VERIFIED. P0 = launch blocker; P1 = optional post-MVP; P2 = growth. Estimates are indicative working days for a small experienced team and not commitments.

Each task includes a testable exit condition. Break large tasks into smaller PRs; cross-reference PRD FR IDs and relevant decisions.

Revisit scope when FastMyTrip docs arrive. Don't hardcode/invent parent endpoints.

Cursor is the sole development agent. Track active work in [docs/handoffs/cursor.md](handoffs/cursor.md) and keep [docs/handoffs/codex.md](handoffs/codex.md) as an archive. See [AGENTS section 11](AGENTS.md#11-sole-agent-ownership) and the [ownership handover](reports/ownership-handover.md).

Historical acceptance-log rows keep the status wording recorded at the time.

## 2. Milestone overview

| Phase | Scope                  |                 Approx. duration | Gate                                                       |
| ----- | ---------------------- | -------------------------------: | ---------------------------------------------------------- |
| 0     | Discovery & scope      |                         2–4 days | Product, partner mode and content approved                 |
| 1     | Design                 |                         4–7 days | Mobile/desktop prototype and tokens approved               |
| 2     | Engineering foundation |                         3–4 days | Local services, baseline CI, integration proof/mock        |
| 3     | Content + frontend     |                         6–9 days | Public browsing and responsive flows work                  |
| 4     | Backend + admin        |                         5–8 days | Content, permissions and encrypted enquiries tested        |
| 5     | Booking handoff        |            4–7 days after access | Approved redirect/integration tested                       |
| 6     | Hardening              |                         4–6 days | Security, performance, accessibility and recovery verified |
| 7     | Migration + release    |                         2–4 days | UAT, owner approval, controlled cutover                    |
| 8     | Post-launch            | 5–10 days overlapping operations | Handover and monitoring owners                             |

Expected overall 5–8 weeks with parallel independent work; revise after discovery and exact staffing. Do an early partner proof-of-concept in Phase 2, not after building unsupported search screens.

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
| PARTNER-POC | P0       | BLOCKED                                                                                             | Dep: DISC-01. Capability flags, fail-closed adapter and development mock exist locally. Public FastMyTrip pages were reviewed. No owner-approved real link or sandbox session. See [FASTMYTRIP_DISCOVERY](FASTMYTRIP_DISCOVERY.md).                                                                                          |
| DATA-01     | P0       | PARTIAL (Alembic `0016` on local `main`; live site still earlier)                               | Initial migrations: destination/package/itinerary, media, services, partner mapping, enquiries, content/audit/intent entities. Verify up migration and reviewed restore strategy on test DB. Local `main` now includes staff auth, catalogue `0016`, destinations review, newsletter and affiliations. |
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
| BUG-FLT-URL   | P0       | VERIFIED | Destination changes persist through refresh using the existing airport prefill. The default route has a clean URL. |
| BUG-FLT-DONE  | P0       | NOT STARTED                                                                        | Traveller dialog and review copy stay truthful; no fake FastMyTrip handoff.                                                                                                                                                |
| BUG-NAV | P1 | VERIFIED | Desktop and mobile menus include the travel links, including Travel guide. Active links, Escape, focus return and outside dismissal checked. |
| BUG-LOAD      | P1       | VERIFIED | A delayed directory transition leaves the heading visible with a slim progress indicator. |
| M4-ACCT       | P1       | DEFERRED                                                                           | Customer signup and chatbot wait on an explicit PRD change.                                                                                                                                                                |
| M5-FMT        | P0       | BLOCKED                                                                            | FastMyTrip handoff waits on DISC-01. Public discovery is recorded. Sample results show an inactive Continue to FastMyTrip control. No live booking.                                                                                                                       |
| CLIENT-P1-8   | P0       | IMPLEMENTED                                                                        | Client Phases 1–8 verified locally on 3200, including Explore by Experience. See [PHASE_1_TO_8_VERIFICATION](PHASE_1_TO_8_VERIFICATION.md). Not on `main` or the live site.                                                |
| CLIENT-P9-1   | P0       | IMPLEMENTED                                                                        | Website-wide UI audit and premium redesign of underdeveloped public pages on 3200. Homepage identity unchanged. See [PHASE_9_1_UI_AUDIT](PHASE_9_1_UI_AUDIT.md). Not on `main` or the live site. |
| CLIENT-P9-2   | P0       | IMPLEMENTED                                                                        | Motion polish implemented locally. Office panel now reveals on country selection. See [PHASE_9_2_MOTION](PHASE_9_2_MOTION.md). Owner review open. Phase 9.3 is not started. |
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

## 3. Release quality checklist (all required)

The working production checklist is [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md). None of these items is complete.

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

## 4. Active next tasks

1. Owner review of the local stack on [3200](http://127.0.0.1:3200/), including compact homepage search, dock redesign, Phase 9.1 and Milestone 1. Do not commit, merge or deploy until approved.
2. M1-REV remains IMPLEMENTED until the owner reviews it.
3. MIG-01: editor reviews the 17 unpublished research drafts, source URLs and photo licences. Do not auto-publish.
4. CMS-01-DEST: destination, city and attraction create. Review is local. Do not auto-publish.
5. M2-CAT: public category pages only after staff publish.
6. DISC-01: authorized FastMyTrip documentation, service matrix and sandbox or approved URL contract.
7. DISC-05: privacy, retention and `/privacy` before production enquiries.
8. INF-04 leftovers: off-site backups and monitoring. INF-03 hosted checks remain unverified.
9. CLIENT-P9-3 through CLIENT-P9-10 stay NOT STARTED until the owner authorizes the next development phase. CLIENT-P9-2 is IMPLEMENTED locally and awaits owner review.

## 5. Progress and acceptance log

| Date        | Task                                          | Status                    | Evidence                                                                                                                                                                                                                                                                                                                               |
| ----------- | --------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 22 Dec 2026 | Planning docs                                 | DONE (documentation only) | Six project Markdown documents prepared; no application code or deployment performed                                                                                                                                                                                                                                                   |
| 22 Dec 2026 | DISC-06                                       | IN_PROGRESS               | Read docs/AGENTS and six project documents. Owner authorized local foundations only. Brand, services, hosting and external contract pending.                                                                                                                                                                                           |
| 22 Dec 2026 | INF-01                                        | REVIEW                    | npm and uv locks, app scaffolds, typed status, probes, noindex preview and UI primitives. Local build, 18 API and 9 web unit tests passed.                                                                                                                                                                                             |
| 22 Dec 2026 | INF-02                                        | REVIEW                    | `docker compose up --build --wait -d` passed, including first-run migration and a repeated seed check on a separate temporary stack. PostgreSQL 17 and Redis 7.4 private, API and web on loopback. Alembic at 0001 with no drift. Integration test passed with real DB, Redis and API.                                                 |
| 22 Dec 2026 | INF-03                                        | IN_PROGRESS               | Local workflow syntax, formatting, strict typing, lint, OpenAPI check, unit tests, Next.js build, npm audit, pip-audit and Gitleaks passed. Final Trivy scans of API, web, PostgreSQL and Redis returned zero high or critical findings. No remote CI, deliberate failure gate or branch protection verified.                          |
| 22 Dec 2026 | FR-01 / FR-15 / FR-20                         | REVIEW (foundation only)  | Playwright preview passed at 320, 375, 390, 768, 1024 and 1440 px. Keyboard, reduced motion, no overflow, retry and axe at smallest/largest widths. Full product and device QA pending.                                                                                                                                                |
| 22 Dec 2026 | DATA-01 / PARTNER-POC                         | IN_PROGRESS / BLOCKED     | Only revision 0001 (disabled service registry) and a local capability mock. No live contract, approved destination, fallback or partner network calls.                                                                                                                                                                                 |
| 22 Dec 2026 | DISC-01 / PARTNER-POC                         | BLOCKED                   | Public listings do not verify any booking mode. Await authorized documentation, operators and sandbox or an approved fallback. No partner requests from the prototype.                                                                                                                                                                 |
| 22 Dec 2026 | DISC-02 / DISC-03 / DISC-06                   | IN_PROGRESS               | Reviewed current docs, local foundation and public site navigation. See [evidence and service matrix](design/REVIEW.md) and [partial URL inventory](migration-map.csv). Owners, rights, launch services and commercial terms remain open.                                                                                              |
| 22 Dec 2026 | UX-01 through UX-05                           | IN_PROGRESS               | Initial mark, type, responsive tokens, photo ledger, interaction notes and [six desktop and mobile layout pairs](design/layouts.html). Homepage decision below; further flows and physical device QA outstanding.                                                                                                                      |
| 22 Dec 2026 | FR-01 / UX-03 initial prototype               | REVIEW (superseded)       | Earlier holiday-only version: accessible name and select fixes, 10 homepage and 6 foundation checks passed. The 1.64 s throttled local LCP applied to that version only.                                                                                                                                                               |
| 22 Dec 2026 | INF-01 through INF-03 regression              | REVIEW (local only)       | Format, lint, strict typing, 15 Vitest checks, Next.js build, web Compose build, contract freshness, 18 pytest unit checks, one Compose integration check and actionlint passed. npm audit found no known vulnerabilities. Trivy reported zero high or critical findings for the rebuilt web image. Hosted CI gates remain unverified. |
| 22 Dec 2026 | COORD-01                                      | REVIEW                    | Baseline `a6b12ad` records 118 previously untracked files. No leaks in the staged snapshot. `6c72489` includes the [protocol](AGENTS.md#11-sole-agent-ownership), root entry point and [Cursor handoff](handoffs/cursor.md).                                                                                                      |
| 22 Dec 2026 | UX-03 / UX-04 / UX-05 · homepage only         | DONE                      | Owner selected [Flights first on 3100](http://127.0.0.1:3100/), Holidays second, D-08 colors and type, photo header and manual deck. Replaced the previous homepage and five [reference captures](design/REVIEW.md). Only local planning and sample itineraries; no live booking.                                                      |
| 22 Dec 2026 | FR-01 / FR-15 / FR-20 · homepage verification | DONE (local checks)       | `npm run test:e2e`: 11 homepage and 6 foundation checks passed. Seven widths, 320–1920 px; keyboard, tab drafts, validation, Saved, axe and no trip submissions. All 12 layout frames fit five widths. [Local measurements](design/REVIEW.md) are not field or device QA.                                                              |
| 22 Dec 2026 | INF-02 / UX-03 · default preview              | DONE (port change only)   | Compose, Next.js scripts and Playwright use 3100. API default remains 8000. `/` and `/foundation` returned 200; no host listener on 3000. Format, lint, typecheck, build, contracts, 24 web and 18 API unit tests, one local integration test and Alembic check passed. [Handoff](handoffs/cursor.md).                                 |

| 22 Dec 2026 | WEB-05 · flight discovery milestone 1 | REVIEW (uncommitted) | `/flights` development preview with one-way and return search, airport combobox, travellers and cabin, direct only and one synthetic itinerary; three disabled-by-default API routes; regenerated contracts; [design and gates](FLIGHT-DISCOVERY.md). 59 web and 52 API unit tests, 2 Compose integration tests, build, lint, strict typing and contracts passed. 25 Chromium checks (8 new at six widths with axe, 11 homepage, 6 foundation). [Handoff](handoffs/cursor.md). |
| 22 Dec 2026 | PARTNER-POC / DATA-01 · flight design | BLOCKED / design only | `FlightProvider` protocol and development provider only; no partner contract, request, link or handoff. Flight tables, Redis sessions and intents documented without a migration. M4 waits on DISC-01. |
| 22 Dec 2026 | WEB-05 · flight milestone 1 | ACCEPTED (local) | Owner reviewed `/flights` on 3200 and approved commit `4f2ff10`, merged into local `main`. Not pushed. |
| 22 Dec 2026 | DATA-01 / API-01 · catalogue | ACCEPTED (partial scope) | Migration `0002` (destinations, packages, itinerary days, media), validated sample import, published-only read routes with bounded filters, pagination and a rate limit. 24 new API unit tests, `alembic check` clean, 3 Compose integration tests. Services, offers, blog, partner mapping and enquiry tables remain. [Handoff](handoffs/cursor.md), `4f2ff10`. |
| 22 Dec 2026 | WEB-03 / WEB-04 · holiday and destination pages | ACCEPTED (local, samples) | `/holidays` with filters in the URL, `/holidays/[slug]`, `/destinations`, `/destinations/[slug]` and a not-found page; no price or booking action. 10 new Chromium checks with axe at 320–1440 px. Price basis, inclusions and CTA wait on verified content. [Handoff](handoffs/cursor.md), `4f2ff10`. |
| 22 Dec 2026 | Homepage · Hotels and Bus tabs, place search | ACCEPTED (local) | Preview-only Hotels and Bus planners that send nothing; type-to-search airports by city, state, country or alias on `/` and `/flights` (68 airports, API `state`, `country`, limit 100). 76 API and 74 web unit tests, 39 of 39 Chromium checks. PRD and DESIGN updated with approval. [Handoff](handoffs/cursor.md), `4f2ff10`. |
| 22 Dec 2026 | LEAD-01 · enquiry form milestone 1 | ACCEPTED (local, test data only) | "Ask an expert" from the Flights, Hotels and Bus review summaries. Migration `0003` enquiries table, contact fields sealed with AES-256-GCM envelope encryption (`cryptography` 51.0.1, local key), insert-only `americco_intake` role created by a rerunnable `roles` job, `POST /api/v1/enquiries` with honeypot, minimum fill time, 4 KB body cap and 20 per 15 minutes overall, 180-day purge at worker start. 120 API and 81 web unit tests, 4 Compose integration tests, 42 of 42 Chromium checks, build and pip-audit passed. No per-visitor limit (RATE-01), notification (JOB-01) or staff view. [Handoff](handoffs/cursor.md). |
| 23 Dec 2026 | GEO-01 · destination discovery Milestone A | ACCEPTED (local, drafts only) | Migration `0004`, read-only `/api/v1/destinations/...` and `/api/v1/offices`, 46 countries, 85 cities and 3 attractions in `review` (0 published), 5 owner-confirmed FastMyTrip branch countries, 126 airports, country/city/attraction/region pages, directory filters, homepage sections, `/our-offices`, sitemap, `/flights?to=IATA`. One Wikimedia Commons photo per country with credits (owner review pending). Web reads of public catalogue routes cached 60 s in production to stay within the per-peer API limit. 146 API and 94 web unit tests, 5 Compose integration tests, 53 of 54 Chromium checks (one enquiry focus flake, then 12 of 12). [Design](DESTINATIONS.md), [handoff](handoffs/cursor.md). |
| 23 Dec 2026 | INF-04 · production mode and VPS setup | ACCEPTED (local, not yet on the server) | `APP_ENV=production` hides drafts, samples and mock fares; `ENQUIRIES` switch (off in production); `/foundation` 404; `compose.prod.yaml` with Caddy TLS, internal networks, daily `pg_dump` kept 14 days; `infra/server-setup.sh`, `infra/deploy.sh` with pre-deploy backup and smoke tests; [DEPLOY](DEPLOY.md) runbook. Production stack from empty volumes on this machine: all routes as expected over HTTPS, headers present, backup and restore tested. 150 API and 94 web unit tests, 53 of 54 Chromium checks (same enquiry focus flake, then 12 of 12). Homepage keeps labelled sample itineraries (owner decision). [Handoff](handoffs/cursor.md). |
| 23 Dec 2026 | INF-04 · live cutover | LIVE | `https://americcoholidays.com` and `www` served from the Hostinger VPS `62.72.13.125` behind Caddy with Let's Encrypt. GoDaddy DNS. Apex and main routes 200, drafts and `/foundation` 404, backup and restart checked. [DEPLOY](DEPLOY.md), [handoff](handoffs/cursor.md). |
| 23 Dec 2026 | WEB-02 / INF-04 · live homepage `b10271f` | LIVE (preview) | Production checkout `b10271f`. Live homepage shows the four-service dock, Review trip, Holidays Search holidays, 18 cover photographs and six sample featured journeys. `/destinations` lists 0 published countries; Maldives 404. Stack healthy. Daily dumps remain on the same disk. [Handoff](handoffs/cursor.md). |
| 24 Dec 2026 | WEB-02 · Featured destinations background | DONE (local) | Existing journey and country WebPs crossfade behind CardSwap. All 18 selections checked. TypeScript, lint, build, 101 unit tests and 70 Chromium checks passed, including [rapid changes and image failures](../apps/web/tests/e2e/destination-background.spec.ts). [Handoff and limits](handoffs/codex.md). |
| 24 Dec 2026 | WEB-02 · Homepage autoplay | DONE (local) | The cover advances every 3.5 seconds and the destination cards every 2 seconds. [Timing, reduced motion and startup tests](../apps/web/tests/e2e/home-autoplay.spec.ts) passed. [Handoff](handoffs/codex.md). |
| 25 Dec 2026 | Ownership transfer | DONE (documentation) | Owner made Cursor the sole development agent. Codex work is archived. See [handover](reports/ownership-handover.md). |
| 25 Dec 2026 | AUTH-01 / CMS-01 / LEAD-01 / MIG-01 · Milestone 1 | REVIEW (local only) | Cursor worktree `feat/M1-functional-foundation`, Alembic `0008`, 17 unpublished research drafts, staff package review and local holiday enquiry. Not on `main` or the live site. [Handoff](handoffs/cursor.md). |
| 25 Dec 2026 | CMS-01 · destination country review | REVIEW (local only) | Alembic `0009`, staff country list/edit/publish, 192 countries still `review`. Not on `main` or the live site. [Handoff](handoffs/cursor.md). |
| 25 Dec 2026 | CMS-01 · city and attraction review | REVIEW (local only) | Alembic `0010`, staff city and attraction list/edit/publish, 85 cities and 3 attractions still `review`. Destination create remains. Not on `main` or the live site. [Handoff](handoffs/cursor.md). |
| 26 Dec 2026 | CLIENT-P1-8 · Phase 8.5 verification | REVIEW (local only) | Browser comparison of live, Namaste and 3200. Phase 5 Explore by Experience added. Cards show nights. Dock hides for dialogs, listing actions and the detail quote. Sample footer marks stay local and hide in production code. Chromium 144/144, Firefox and WebKit Phase subsets 58/58. [Verification](PHASE_1_TO_8_VERIFICATION.md). Not committed or deployed. |
| 26 Dec 2026 | CLIENT-P9-1 · UI audit and redesign | REVIEW (local only) | Live and local templates audited. Offices, contact, customize, destinations, collections, experiences, about, help, legal, flights and 404 upgraded on approved tokens. Homepage identity unchanged. Lint, typecheck, 127 unit tests, production build, public Playwright 69/69 and isolated staff 6/6. [Audit](PHASE_9_1_UI_AUDIT.md). Not committed or deployed. Phase 9.2 not started. |
| 26 Dec 2026 | DOCK-REDESIGN · floating action dock | REVIEW (local only) | Six colour-coded dock actions, readable 3 s label rotation, inactive Call and WhatsApp until verified contacts exist. Lint, typecheck, 129 unit tests, Compose rebuild on 3200, dock Playwright 16/16. [Handoff](handoffs/cursor.md). Not committed or deployed. Phase 9.3 not started. |
| 26 Dec 2026 | M3-UI · compact homepage search | REVIEW (local only) | Homepage search panel compacted so Review trip stays on a 1280×720 first screen. Airport suggestions paint above homepage marquees. Featured destination cards remain clickable. Homepage, marquee and dock Playwright 48/48. [Handoff](handoffs/cursor.md). Not committed or deployed. Phase 9.2 not started. |
| 26 Dec 2026 | Catalogue pilot · unpublished research | REVIEW (local only) | Alembic `0016`. 30 unpublished research drafts, 10/10/10/5 category tags, 0 selling prices. Staff preview exists. [PACKAGE_CATALOGUE_REPORT](PACKAGE_CATALOGUE_REPORT.md). Bulk expansion not started. Not committed or deployed. |
| 27 Dec 2026 | DATA-01 / WEB-03 / WEB-04 / CP7-01 | REVIEW (local only) | Added market references for the remaining 93 drafts, corrected 38 galleries and displayed five owner-confirmed membership names. [Evidence](handoffs/cursor.md#market-research-and-photo-credits). |
| 27 Dec 2026 | DATA-01 / API-01 / WEB-03 / WEB-04 | REVIEW (local only) | Imported 170 additional drafts. Verified privacy, insert-only rerun and staff review. No approved fares. [Evidence](handoffs/cursor.md#catalogue-expansion). |
| 26 Dec 2026 | DISC-01 / PARTNER-POC · public FastMyTrip discovery | BLOCKED / foundation only | Public pages reviewed. Fail-closed adapter and inactive handoff UI. [FASTMYTRIP_DISCOVERY](FASTMYTRIP_DISCOVERY.md). Live handoff remains off. |
| 26 Dec 2026 | TRACK-01 · permanent project tracking | VERIFIED (documentation only) | Requirement inventory, status vocabulary, PROJECT_STATUS, PROJECT_HANDOFF, CHANGELOG, BUG_TRACKER, PENDING_INTEGRATIONS and PRODUCTION_CHECKLIST established in the Cursor worktree. Overall verified completion 114/255 = 44.7%. Phase 9.2 not started. No application change, commit, push or deploy. |
| 26 Dec 2026 | WEB-02/03/04/05/06, M3-UI, CLIENT-P1-8, CLIENT-P9-1, DOCK-REDESIGN, AUTH-01 presentation | VERIFIED (local, scoped) | Chrome 41/41 and 26/26, 129 web unit tests, 211 API non-integration tests, lint, format, types and build passed. Logo, featured links, intro, dock, footer and inner-page changes on main. Real contacts, authorized marks, physical QA and CMS-01-429 remain open. [Evidence](handoffs/cursor.md#storefront-fixes-and-inner-pages--26-dec-2026). |
| 27 Dec 2026 | DOCK-REDESIGN / CP4 | VERIFIED (local interactions) | Confirmed Namaste India Trip reference. Chrome 19/19 tests and 30/30 pointer transitions passed. Compact Support includes Call. Physical devices and verified contacts outstanding. [Dock verification](handoffs/cursor.md#dock-follow-up). |
| 27 Dec 2026 | WEB-02 / CP85-10 | VERIFIED (local) | Removed four marquee playback buttons. [Chrome checks](handoffs/cursor.md#marquee-controls) passed 15/15. |
| 27 Dec 2026 | WEB-02 / UX-04 / HOME-CARDS | VERIFIED (local) | [Featured previews](handoffs/cursor.md#featured-destination-previews) on all 18 deck and grid cards. 10 Chrome checks passed. |
| 29 Dec 2026 | CLIENT-P9-2 · motion polish | IMPLEMENTED (local) | CSS-first kit, reverse exits, slim route progress, card and form polish. Lint, typecheck, 147 source unit tests, build and Chrome checks. Owner review and physical devices open. [Report](PHASE_9_2_MOTION.md). Phase 9.3 not started. |

When working on a task, add exact PR/commit/test references and update status. Never mark entire phase done because a scaffold or mock exists.
