# Americco Holidays — Implementation Roadmap and Task Tracker

**Version:** 1.2 | **Date:** 23 December 2026 | **Current phase:** Live noindex preview on americcoholidays.com; remaining launch gates open

**Source:** PRD.md, ARCHITECTURE.md, RULES.md, DESIGN.md; record decisions and blockers in MEMORY.md.

The owner approved the [Flights-first homepage](http://127.0.0.1:3100/), [palette and typography](DESIGN.md) on 22 December 2026. Use this single reference for future work. Other screens, production content and booking capability still require review.

## 1. Tracking convention

- **TODO** = ready when dependencies met; **IN_PROGRESS** = actively being implemented; **BLOCKED** = prerequisite unavailable; **REVIEW** = implementation complete awaiting acceptance; **DONE** = acceptance verified and recorded.
- P0 = launch blocker; P1 = optional post-MVP; P2 = growth; estimates are indicative working days for a small experienced team and not commitments.
- Each task includes a testable exit condition. Break large tasks into smaller PRs; cross-reference PRD FR IDs and relevant decisions.
- Revisit scope when FastMyTrip docs arrive. Don't hardcode/invent parent endpoints.
- Codex and Cursor work only on owner-assigned tasks and track active work in [docs/handoffs/](handoffs/). Agents propose status and evidence changes there; they are integrated here after owner review. See [AGENTS section 11](AGENTS.md#11-multi-agent-collaboration).

## 2. Milestone overview

| Phase | Scope | Approx. duration | Gate |
|---|---|---:|---|
| 0 | Discovery & scope | 2–4 days | Product, partner mode and content approved |
| 1 | Design | 4–7 days | Mobile/desktop prototype and tokens approved |
| 2 | Engineering foundation | 3–4 days | Local services, baseline CI, integration proof/mock |
| 3 | Content + frontend | 6–9 days | Public browsing and responsive flows work |
| 4 | Backend + admin | 5–8 days | Content, permissions and encrypted enquiries tested |
| 5 | Booking handoff | 4–7 days after access | Approved redirect/integration tested |
| 6 | Hardening | 4–6 days | Security, performance, accessibility and recovery verified |
| 7 | Migration + release | 2–4 days | UAT, owner approval, controlled cutover |
| 8 | Post-launch | 5–10 days overlapping operations | Handover and monitoring owners |

Expected overall 5–8 weeks with parallel independent work; revise after discovery and exact staffing. Do an early partner proof-of-concept in Phase 2, not after building unsupported search screens.

## Phase 0 — Discovery & scope

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| DISC-01 | P0 | BLOCKED | Identify FastMyTrip integration owner; obtain authorized API/route docs, sandbox and capabilities per product. Output signed-off link/API mode and responsible teams; if no docs, obtain explicitly approved link fallback. |
| DISC-02 | P0 | IN_PROGRESS | Inventory legacy URLs, packages, destinations, blog, contact, media/licences, policies, DNS/mail/analytics access. Produce migration-map draft with high-value URLs/content owner. |
| DISC-03 | P0 | IN_PROGRESS | Confirm MVP service list (holidays, flights, hotels proposed; visa/cruise/other configured per capability) and authoritative pricing/customer support. No product claimed booking-enabled without proof. |
| DISC-04 | P0 | TODO | Confirm hosting budget, traffic baseline, region, privacy/security requirements, expected RPO/RTO/availability. Compare managed vs VPS. |
| DISC-05 | P0 | TODO | Review field inventory/purpose/retention, merchant/operator responsibility and customer disclosures with owner and counsel as appropriate. |
| DISC-06 | P0 | IN_PROGRESS | Review six docs, confirm proposal acceptance and document open decisions. Scope approved before broad implementation. |

Dependency: owner and parent developer access. Tasks can proceed independently for content and design while partner access is pending; integrated features cannot.

## Phase 1 — UX/UI design

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| UX-01 | P0 | IN_PROGRESS | Homepage palette and typography approved (D-08). Confirm final logo, content voice, photography rights and reference use. |
| UX-02 | P0 | IN_PROGRESS | Design sitemap and flows: search/discovery, package detail, enquiry, handoff/status, admin. Account optional; guest-first. |
| UX-03 | P0 | IN_PROGRESS | Homepage accepted at 320–1920 px. Complete and review responsive listings, details, booking review, enquiry and service layouts. |
| UX-04 | P0 | IN_PROGRESS | Homepage tokens, type and manual destination deck accepted. Extend the system to remaining components, focus/contrast states and navigation variants for review. |
| UX-05 | P0 | IN_PROGRESS | Homepage planner, holiday recovery, keyboard flow and drawer checked. Prototype unavailable services and expired/changed quotes. Confirm motion reference and approved assets. |

Exit: approved design notes and prototype covering MVP. No interface replica; no fabricated availability/reviews.

## Phase 2 — Project initialization

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| INF-01 | P0 | REVIEW | Initialize monorepo, README, AGENTS.md entrypoint pointing to docs, .gitignore, .env.example, frontend (Next.js/TS/Tailwind), backend (FastAPI/Pydantic/Uvicorn), supported pinned dependencies. Clean clone builds and runs per README. |
| INF-02 | P0 | REVIEW | Compose PostgreSQL, Redis, api, web, worker; configure local non-PII seed, service health, environment schema. One documented startup command works. |
| INF-03 | P0 | IN_PROGRESS | Baseline CI: lint/typecheck/tests/build, secret/dependency scans, OpenAPI type generation and protected branch. Deliberate failing test blocks CI. |
| INF-04 | P0 | IN_PROGRESS (live at americcoholidays.com on `b10271f`; off-site backups and monitoring still open) | Hostinger VPS per MEMORY D-15: Compose behind Caddy, production mode, enquiries off, noindex, backups, deploy and rollback per [DEPLOY](DEPLOY.md). One-command pull: `scripts/production_deploy.sh`. KMS, object storage, off-site backups and monitoring still need decisions. |
| PARTNER-POC | P0 | BLOCKED | Dep: DISC-01. Create capability flags + adapter interface and dev mock regardless; verify one owner-approved real link/session in sandbox only when contract available. Document status and fallback. |
| DATA-01 | P0 | IN_PROGRESS | Initial migrations: destination/package/itinerary, media, services, partner mapping, enquiries, content/audit/intent entities. Verify up migration and reviewed restore strategy on test DB. |
| COORD-01 | P0 | REVIEW | Multi-agent protocol: local Git baseline, owner-assigned tasks, per-agent handoff files, one branch per task and one worktree per agent, coordination list for shared contracts, migrations, lockfiles, infrastructure and docs. Owner accepts the AGENTS.md changes. |

Exit: clean clone, stable baseline CI and staging skeleton; partner POC evidence or documented fallback gate.

## Phase 3 — Public frontend and catalog

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| WEB-01 | P0 | TODO | Build approved token system, shared shadcn/Radix components, navigation/footer and responsive shell. Check touch, focus, reduced-motion, 320px no overflow (FR-01). |
| WEB-02 | P0 | IN_PROGRESS (homepage live with labelled samples; published destination cards wait on CMS-01) | Home: hero, supported service discovery, destinations, packages, real approved info. No filler/fake reviews; responsive image sizing. |
| API-01 | P0 | IN_PROGRESS (destinations and packages accepted) | Typed published destinations/packages/services/offers/blog read endpoints and bounded filters/pagination; draft visibility and expired-offer tests (FR-02/03/05/19). |
| WEB-03 | P0 | DONE (local, sample content) | Destination listing/detail, holiday filters/cards and accessible state; URL search params and empty state (FR-02/03). |
| WEB-04 | P0 | IN_PROGRESS (itinerary page accepted; price basis and CTA wait on verified data) | Holiday detail: itinerary, verified indicative price basis, inclusions/exclusions/terms, supported CTA, mobile layout (FR-04). |
| WEB-05 | P0 | IN_PROGRESS (flight milestone 1 accepted) | Flight discovery milestones in [FLIGHT-DISCOVERY](FLIGHT-DISCOVERY.md); M1 local development preview accepted, M2–M4 TODO or blocked. Service entry pages and search UI only for approved capability. Valid date/pax fields server validated when applicable; unsupported services hidden/enquiry-only (FR-05/06). |
| WEB-06 | P0 | TODO | Blog/articles, about, FAQ, contact and owner-approved legal/support content. |
| WEB-07 | P0 | TODO | Page metadata/canonical/structured data baseline, image optimization and public/private route behavior (FR-13). |
| GEO-01 | P0 | IN_PROGRESS (Milestone A accepted locally; publishing waits on CMS-01 after AUTH-01) | Country, city and attraction hierarchy under `/destinations` with continent, region and interest discovery, FastMyTrip branch countries kept apart from destinations, flight pre-fill and SEO, per [DESTINATIONS](DESTINATIONS.md). Drafts are never public; facts need an editor before publishing. |

Dependency: UX approval, content inventory, API schema. Mock public catalog during dev only; production seed/content require approval.

## Phase 4 — Backend, admin and leads

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| AUTH-01 | P0 | TODO (Cursor; Codex is no longer used) | Staff identity + MFA, secure sessions, RBAC/resource-level policies. Verify unauthenticated/unauthorized/disabled account access rejected (FR-16). |
| CMS-01 | P0 | TODO | Admin catalog and destination CRUD, draft/publish, content/media/SEO validation, audit. Drafts hidden; changes invalidate appropriate public reads (FR-11/19). |
| CMS-02 | P0 | TODO | Blog and offer editor, expiry handling; image upload signed authorization, type/size/licence metadata and quarantine policy. |
| LEAD-01 | P0 | IN_PROGRESS (milestone 1 accepted locally; notification, staff view and real data wait on LEAD-02, AUTH-01, DISC-05 and KMS) | Enquiry UI/API, validation, abuse controls, minimized encrypted contact fields, retention; test persistent storage and response states (FR-10/15). |
| LEAD-02 | P0 | TODO | Agent queue: assignment, statuses, mask PII by default, authorized reveal/export, audit and deletion procedures (FR-12). |
| JOB-01 | P0 | TODO | Background email notifications with approved provider, retries/dedup, failure review, safe event payloads; SPF/DKIM/DMARC coordination. |
| SEC-KEY-01 | P0 | TODO | KMS envelope + AES-256-GCM field protection with version/unique nonce, limited identity permissions; test roundtrip, rotation and restore. |
| AUDIT-01 | P0 | TODO | Privileged audit logs with redacted metadata, test event capture and access restrictions. |

Exit: admin cannot be deployed anonymously; security, private response headers and encryption verified. Optional customer login stays deferred.

## Phase 5 — FastMyTrip handoff

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| PARTNER-01 | P0 | BLOCKED | Dep: DISC-01/PARTNER-POC. Implement approved Mode A/B/C/D per service; secure adapter auth, validated schema, timeouts and safe fallback. Integration tests against mock and real approved staging when available. |
| BOOK-01 | P0 | TODO | Local intent lifecycle, owner/session access, expiry and idempotency; no confirmed booking state inferred (FR-07/08/15). |
| BOOK-02 | P0 | TODO | Review UI with exact price basis, parent responsibility disclosure, "Continue to FastMyTrip" CTA and clear pending/failure/expired state (FR-07/09). |
| BOOK-03 | P0 | TODO | Server redirect issuance from approved route/parsed exact HTTPS origin/port/path. Test mixed hosts, encodings, userinfo, nested redirects, no PII/secret URL (FR-07/15). |
| BOOK-04 | P0 | BLOCKED | Dep: DISC-01. Price/availability/session revalidation where contract supports it; otherwise explicit link/enquiry behavior. Test changed price requiring new consent. |
| BOOK-05 | P0 | TODO | Handle partner timeout, retries/idempotency, approved fallback and non-sensitive metrics; validate no fake status or duplicate requests (FR-08/09/14). |
| BOOK-06 | P1 | BLOCKED | If supported, authenticated status webhook and reconciliation, dedup/replay defense. Verify signed events or status API; browser return never confirms (FR-18). |

Exit: real owner-authorized staging link/handoff verified for enabled services; if only Mode A, disclose re-entry and no integration claims. Do not run real bookings or payments without owner permission.

## Phase 6 — Security, cache, test and operations

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| CACHE-01 | P0 | TODO | Redis public cache and Next/CDN invalidation after publish. Test expiry, stale price protection, bounded keys, no private response cache. |
| RATE-01 | P0 | TODO | Edge + atomic Redis rate limits per policy, trusted proxy/Retry-After, abuse controls. Verify limits consistent across replicas and safe unavailable-cache behavior. |
| OBS-01 | P0 | TODO | Structured logs/traces, dashboard; test uptime/readiness/5xx/latency/queue/partner alerts without PII. |
| INF-SCALE | P0 | TODO | Capacity and connection pool budget; configure reverse proxy/managed LB, health checks; document single-host limitations vs HA requirement. |
| SEC-01 | P0 | TODO | Threat model + OWASP-aligned checks: IDOR/RBAC, injection, XSS, CSRF/CORS, SSRF, open redirect, webhook replay if applicable, secrets and CSP. Resolve release-blocking issues. |
| QA-01 | P0 | TODO | Playwright customer/core admin E2E; validate navigation, forms, draft/live content, handoff/error and legacy redirects on staging. |
| QA-02 | P0 | TODO | Accessibility checks (axe + manual), responsive 320/390/768/1024/1440, keyboard/focus/reduced motion; actual modest Android test. |
| QA-03 | P0 | TODO | Load test approved staging baseline (proposed 100 concurrent browsing users, realistic pacing) against local/mock or approved sandbox; measure p95, cache, CPU/DB. Never load test partner prod unapproved. |
| OPS-01 | P0 | TODO | Encrypted backups/PITR per provider, restore drill including keys, deployment rollback rehearsal and incident runbook. |
| DATA-PRIV | P0 | TODO | Approved retention/deletion, privacy notices and minimal analytics data; verify logs/events/export not exposing contact fields. |

Exit: test evidence and release gates documented; no unresolved critical/high findings. Adjust proposed performance/availability targets only by owner approval.

## Phase 7 — Legacy migration and release

| ID | Priority | Status | Task and acceptance |
|---|---|---|---|
| SEO-01 | P0 | TODO | Crawl and review URL migration map; implement relevant permanent redirects, canonical, sitemap, robots/noindex, metadata and test no chains/broken high-value links. |
| MIG-01 | P0 | TODO | Back up legacy site/data; migrate approved content/images, valid price/offer metadata; preserve old content recoverability. Review sample parity. |
| REL-01 | P0 | TODO | Final environment validation, staging UAT, controlled migration, CI checks, partner approval, owner sign-off. |
| REL-02 | P0 | BLOCKED | Dep: owner authorization + release gate. Configure TLS/canonical host and approved DNS records preserving mail; deploy immutable artifact, smoke tests, monitor, rollback if necessary. |
| REL-03 | P0 | TODO | Verify live routes/handoff/enquiry (test without charge), mail, TLS, sitemap and analytics. Submit sitemap if authorized; track errors/SEO. |
| HANDOFF-01 | P0 | TODO | Owner runbooks, admin training, support responsibilities, access handover and alert/backup owners; no secrets in handover docs. |

## Phase 8 — Post-launch and enhancements

- P1 AUTH-02: optional Google customer OIDC, profile/wishlist, consent and deletion; guest still works.
- P1 PARTNER-02: real-time search/availability only with documented API not already present at M0.
- P1 BOOK-06: verified parent callbacks/status and attribution where supported.
- P1 UX-06: field performance/conversion baselines and evidence-guided optimizations.
- P2 GROW-01: additional verticals, localization, corporate tools and CRM after approvals.
- Operations: monitor availability, security patches, restore drills, SEO/404s and privileged access.

## 3. Release quality checklist (all required)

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

1. DISC-01: ask parent platform developer for authorized integration documentation, service matrix and sandbox or approved URL contract.
2. DISC-02, DISC-03 and DISC-06: review the [service matrix](design/REVIEW.md), reconcile the [draft migration map](migration-map.csv) with an authorized inventory, and confirm content rights, service scope, pricing and support ownership.
3. DISC-04 and DISC-05: hosting/data governance decisions.
4. UX-01 through UX-05: use the approved homepage to review the [remaining layout studies](design/layouts.html), enquiry and staff designs and authorized handoff states. Confirm final assets, physical device and screen-reader coverage before release.
5. Review INF-01 and INF-02. Verify INF-03 on GitHub and configure required checks when authorized. INF-04 is live; off-site backups and monitoring still need owner decisions. AUTH-01 remains assigned to Codex before CMS-01 can publish destinations.

## 5. Progress and acceptance log

| Date | Task | Status | Evidence |
|---|---|---|---|
| 22 Dec 2026 | Planning docs | DONE (documentation only) | Six project Markdown documents prepared; no application code or deployment performed |
| 22 Dec 2026 | DISC-06 | IN_PROGRESS | Read docs/AGENTS and six project documents. Owner authorized local foundations only. Brand, services, hosting and external contract pending. |
| 22 Dec 2026 | INF-01 | REVIEW | npm and uv locks, app scaffolds, typed status, probes, noindex preview and UI primitives. Local build, 18 API and 9 web unit tests passed. |
| 22 Dec 2026 | INF-02 | REVIEW | `docker compose up --build --wait -d` passed, including first-run migration and a repeated seed check on a separate temporary stack. PostgreSQL 17 and Redis 7.4 private, API and web on loopback. Alembic at 0001 with no drift. Integration test passed with real DB, Redis and API. |
| 22 Dec 2026 | INF-03 | IN_PROGRESS | Local workflow syntax, formatting, strict typing, lint, OpenAPI check, unit tests, Next.js build, npm audit, pip-audit and Gitleaks passed. Final Trivy scans of API, web, PostgreSQL and Redis returned zero high or critical findings. No remote CI, deliberate failure gate or branch protection verified. |
| 22 Dec 2026 | FR-01 / FR-15 / FR-20 | REVIEW (foundation only) | Playwright preview passed at 320, 375, 390, 768, 1024 and 1440 px. Keyboard, reduced motion, no overflow, retry and axe at smallest/largest widths. Full product and device QA pending. |
| 22 Dec 2026 | DATA-01 / PARTNER-POC | IN_PROGRESS / BLOCKED | Only revision 0001 (disabled service registry) and a local capability mock. No live contract, approved destination, fallback or partner network calls. |
| 22 Dec 2026 | DISC-01 / PARTNER-POC | BLOCKED | Public listings do not verify any booking mode. Await authorized documentation, operators and sandbox or an approved fallback. No partner requests from the prototype. |
| 22 Dec 2026 | DISC-02 / DISC-03 / DISC-06 | IN_PROGRESS | Reviewed current docs, local foundation and public site navigation. See [evidence and service matrix](design/REVIEW.md) and [partial URL inventory](migration-map.csv). Owners, rights, launch services and commercial terms remain open. |
| 22 Dec 2026 | UX-01 through UX-05 | IN_PROGRESS | Initial mark, type, responsive tokens, photo ledger, interaction notes and [six desktop and mobile layout pairs](design/layouts.html). Homepage decision below; further flows and physical device QA outstanding. |
| 22 Dec 2026 | FR-01 / UX-03 initial prototype | REVIEW (superseded) | Earlier holiday-only version: accessible name and select fixes, 10 homepage and 6 foundation checks passed. The 1.64 s throttled local LCP applied to that version only. |
| 22 Dec 2026 | INF-01 through INF-03 regression | REVIEW (local only) | Format, lint, strict typing, 15 Vitest checks, Next.js build, web Compose build, contract freshness, 18 pytest unit checks, one Compose integration check and actionlint passed. npm audit found no known vulnerabilities. Trivy reported zero high or critical findings for the rebuilt web image. Hosted CI gates remain unverified. |
| 22 Dec 2026 | COORD-01 | REVIEW | Baseline `a6b12ad` records 118 previously untracked files. No leaks in the staged snapshot. `6c72489` includes the [protocol](AGENTS.md#11-multi-agent-collaboration), root entry point and [Cursor handoff](handoffs/cursor.md). |
| 22 Dec 2026 | UX-03 / UX-04 / UX-05 · homepage only | DONE | Owner selected [Flights first on 3100](http://127.0.0.1:3100/), Holidays second, D-08 colors and type, photo header and manual deck. Replaced the previous homepage and five [reference captures](design/REVIEW.md). Only local planning and sample itineraries; no live booking. |
| 22 Dec 2026 | FR-01 / FR-15 / FR-20 · homepage verification | DONE (local checks) | `npm run test:e2e`: 11 homepage and 6 foundation checks passed. Seven widths, 320–1920 px; keyboard, tab drafts, validation, Saved, axe and no trip submissions. All 12 layout frames fit five widths. [Local measurements](design/REVIEW.md) are not field or device QA. |
| 22 Dec 2026 | INF-02 / UX-03 · default preview | DONE (port change only) | Compose, Next.js scripts and Playwright use 3100. API default remains 8000. `/` and `/foundation` returned 200; no host listener on 3000. Format, lint, typecheck, build, contracts, 24 web and 18 API unit tests, one local integration test and Alembic check passed. [Handoff](handoffs/cursor.md). |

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

When working on a task, add exact PR/commit/test references and update status. Never mark entire phase done because a scaffold or mock exists.
