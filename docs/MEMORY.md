# Americco Holidays — Persistent Project Memory

## 29 December 2026 · Footer payment logos

Owner confirmation covers five footer options. Wallets were removed. Use local colour SVGs and keep channel-specific availability separate. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

Production uses a fixed display extract with AMERICCO_CATALOGUE=approved. Keep private local overrides blocked. Sales requests use the authenticated inbox. The sample flight provider is independent of the disabled partner adapter. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

Owner authorized CLIENT-P9-2 only. Keep homepage widget, dock look, logo, hero, Featured Destination cards and autoplay, palette and typography. Motion stays CSS-first because CSP is nonce-only. Do not start Phase 9.3. Record later client items without implementing them: Visa services, Attestation, Group and fixed departures, Offers and carousel, Slot booking, FastMyTrip live integration. [Report](PHASE_9_2_MOTION.md).

## 29 December 2026 · Americco pilgrimage brochures

Americco brochure rates have no validity window. Preserve them as on-request group rates, distinct from market references and confirmed inventory. The 48-person basis applies to Baitul only. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

Use route-specific covers for package enquiries as well as galleries. A country default can put the Taj Mahal on unrelated India trips. Preserve available-width sizing for cards next to a sidebar. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

Use docs/desktop and docs/mobile as the nine paired visual references. The standalone flight ticket is separate from the homepage widget. Prefer published day data over illustrated examples. Preserve the two-step quote and the Americco Holidays global presence footer heading. [Report and local evidence](UI_REFERENCE_REVIEW.md).

28 December 2026. Owner preference for future work is to skip both unslop and unaislop. The approved Plan a trip update covers its triggers and travel style picker only. Keep the guided enquiry accessible. [Travel style picker](handoffs/cursor.md#travel-style-picker).

28 December 2026. The four supplied references authorize changing the homepage planner only. Preserve unrelated homepage sections and keep the local catalogue and mock flight checks separate from bookings. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Owner approved local interior review. Keep homepage and Featured Destinations unchanged. Retain INR per person, the Jerusalem preview, five text memberships, six general payment categories and existing contact alternatives. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. The owner wants INR per person on every holiday. Use explicit per-person sources and keep group totals and unclear units out of the local display. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. Owner requested all 200 research trips and Jerusalem on the local customer site. Use the loopback preview on port 3100. The anonymous API still returns six samples. Keep market references separate from selling prices. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. Owner confirmed TAAI, TAFI, IAAI, IATO and OTOAI memberships. Use names only pending artwork authorization. Owner requested existing Call and WhatsApp alternatives. Keep listing prices internal, preserve locked content and use the separate local review for the Jerusalem reference. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** Unpublished research drafts and a fail-closed partner adapter on local `main`. See [session evidence](handoffs/cursor.md#active-work).

**Version:** 1.4 | **Last updated:** 29 December 2026

**Purpose:** Record project context, user-confirmed facts, design/architecture proposals, decisions, blockers and verified work so future development sessions do not lose context. This is repository memory, not a place for passwords, customer records, tokens or private keys.

## 1. Project identity

- Project: **Americco Holidays** ground-up website rebuild.
- Main website: https://americcoholidays.com/
- Parent booking platform: https://fastmytrip.com/
- User's goal: plan, design, implement, test and deploy a modern customer-facing travel website that transitions customers to the existing parent booking platform at the booking continuation/confirmation step.
- Current phase: live public catalogue at https://americcoholidays.com/ on `741ab82`. Local checkout is `C:\Projects\americco` on `main` `d7f35d0` with uncommitted Phase 9.2 motion work. CLIENT-P9-2 is IMPLEMENTED locally. Phase 9.3 is not started. Live FastMyTrip stays disabled.

## 2. Explicitly supplied by the user

| ID   | Fact / requested direction                                                                                                                                                                                                                                                                                                                                |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F-01 | Americco Holidays website should be rebuilt from scratch and deployed.                                                                                                                                                                                                                                                                                    |
| F-02 | FastMyTrip is the existing parent booking platform and customer handoff destination. No third-party website serves as a design or functional reference.                                                                                                                                                                                                   |
| F-03 | Desired frontend Next.js, backend FastAPI, database PostgreSQL.                                                                                                                                                                                                                                                                                           |
| F-04 | UI library candidates: Animate UI, Radix UI, shadcn/ui, React Bits, 21st.dev.                                                                                                                                                                                                                                                                             |
| F-05 | Include cache handler, rate limiter, load balancer and strong encryption for customer data.                                                                                                                                                                                                                                                               |
| F-06 | Customer Google login/signup may be added later.                                                                                                                                                                                                                                                                                                          |
| F-07 | Requested six project files: PRD.md, ARCHITECTURE.md, RULES.md, DESIGN.md, TASKS.md, MEMORY.md.                                                                                                                                                                                                                                                           |
| F-08 | Superseded 25 Dec 2026 by F-12. Historical: Codex and Cursor both developed the project under owner-assigned tasks.                                                                                                                                                                                                                                       |
| F-12 | Cursor is the sole development agent for Americco Holidays. Codex no longer develops this project. Cursor owns frontend, backend, database, admin, enquiries, FastMyTrip, chatbot, UI, security, testing and deployment. The primary checkout stays on `main`. Codex handoff notes, branches and worktree are retained until the owner approves deletion. |
| F-09 | Authorized public-data scraping, structured exports and documented APIs may be considered for catalog synchronization, server-side only, without bypassing authentication, scraping customer records or accessing private checkout systems. Synchronized catalog data must stay distinct from live availability and confirmed prices. See D-13.           |
| F-10 | The owner selected the Flights-first design previously previewed on 3100. Replace the holidays-only homepage, retain Holidays as a tab and use 3100 as the primary web port.                                                                                                                                                                              |
| F-11 | Americco owns flight search, results, itinerary and fare review; FastMyTrip owns passengers, payment, reservation, ticketing and confirmation. Deliver in milestones; no real booking, partner request or invented FastMyTrip API.                                                                                                                        |
| F-13 | On 26 December 2026 the owner required a permanent project tracking, documentation and accountability system. Every future session reads the tracking files at start, updates them after each significant milestone and before ending the session, distinguishes IMPLEMENTED from VERIFIED, and does not start a new phase, deploy, push or make destructive changes without authorization. This instruction remains until the owner changes it. |

## 3. Decisions and proposals

| ID   | Direction                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Rationale / approval                                                                                                                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-01 | Guest-first MVP, prioritize holidays/destinations plus flight/hotel entry when supported; additional services by capability                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Avoid unnecessary login/scope creep; confirm launch service matrix                                                                                                               |
| D-02 | FastMyTrip authoritative for final reservation/payment and verified status; Americco handles discovery/content/enquiries/handoff                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Matches stated parent-platform relationship; confirm merchant/operator/support details                                                                                           |
| D-03 | FastMyTrip modes A (approved link), B (documented deep link), C (checkout session, preferred), D (live discovery + status)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | API/docs are not yet verified; no invented endpoints                                                                                                                             |
| D-04 | Modular monorepo, Next.js App Router/TS, FastAPI/Pydantic/SQLAlchemy/Alembic                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Maintainability; software versions pinned during foundation                                                                                                                      |
| D-05 | Redis shared cache/rate limiter, background queue, object storage, managed KMS/secrets, Cloudflare-equivalent edge                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Security/scale; exact providers/budget pending                                                                                                                                   |
| D-06 | Staff MFA/RBAC at MVP; optional local customer Google OIDC later, no presumed parent SSO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Protect admin/enquiries without mandatory signup                                                                                                                                 |
| D-07 | AES-256-GCM envelope encryption for necessary sensitive fields, minimum collection, no payment/passport data at MVP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Strong data protection; detailed ownership/retention and KMS pending                                                                                                             |
| D-08 | **Approved for the homepage, 22 Dec 2026.** Photo header, white Flights/Holidays panel, navy destination deck, warm neutrals, teal accents, Inter and Newsreader. Later owner requests on 23 Dec 2026 added the four-service dock, CardSwap stack, AccordionGallery cover and pictured country cards in local review.                                                                                                                                                                                                                                                                                                           | Owner selected [UX-03](DESIGN.md) as the design reference. Logo, publication rights, content voice and other screens still require review.                                       |
| D-09 | Managed frontend/API + data services preferred; VPS alternative; true HA requires multiple failure domains                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Budget, traffic, region, availability targets pending                                                                                                                            |
| D-10 | Preserve SEO through audited content/legacy URL mapping, DNS/mail safety and rollout/rollback                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Requires verified legacy access                                                                                                                                                  |
| D-11 | Target Core Web Vitals LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1; local API targets/availability as in PRD                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Targets are not measurements or SLA claims                                                                                                                                       |
| D-12 | Roadmap 5–8 working weeks small experienced team; work in dependency-driven phases                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Estimate only; revise once integration and content scope known                                                                                                                   |
| D-14 | Flight discovery uses a configured `FlightProvider` with explicit capability flags. Milestone 1 adds a separate `/flights` preview with a stateless synthetic example; multi-city and nearby airports stay out of discovery                                                                                                                                                                                                                                                                                                                                                                                                     | Owner approved milestone 1 scope and shared schema, limit and contract changes on 22 Dec 2026; later milestones need separate approval ([flight discovery](FLIGHT-DISCOVERY.md)) |
| D-15 | **Approved 23 Dec 2026.** Hosting on the owner's Hostinger VPS: one Docker Compose stack (web, API, PostgreSQL, Redis) behind Caddy with automatic TLS. The owner later chose the primary domain `americcoholidays.com` (and `www`) rather than a subdomain. Enquiry form off; `noindex` until SEO-01. On 23 Dec 2026 the owner asked to put the current destination drafts, sample holidays and labelled sample flight search on the live site without waiting for verification; client docs will update the content later. Code reaches the server through GitHub, each push approved by the owner. DNS is managed in GoDaddy | Single host is a single point of failure (PRD 18.1 option B). Off-site backups, monitoring and HA still need decisions                                                           |
| D-13 | Catalog synchronization from authorized sources (F-09) stays proposed and disabled. PRD section 4 and RULES section 1 apply unchanged, and no request goes to FastMyTrip, until this file records who authorized which hosts, paths and request rate                                                                                                                                                                                                                                                                                                                                                                            | F-09 conflicts with the PRD out-of-scope line on screen scraping FastMyTrip; written authorization and an updated PRD are needed first                                           |

Unless explicitly approved, these directions remain proposals. Record the owner, date and scope of approval below and update related docs.

## 4. Open questions / blockers

| ID   | Priority | Decision needed                                                                                                                   | Next action                                                                                            |
| ---- | -------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| O-01 | Critical | FastMyTrip documented API, exact approved URLs, authentication, staging, supported services, session/price/status/reconciliation? | Ask parent developer. If none, approve Mode A link/enquiry.                                            |
| O-02 | Critical | Which products actually launch and which are enquiry-only? Live prices or curated offers?                                         | Business service matrix.                                                                               |
| O-03 | High     | Who owns final payments, cancellations/refunds, support and privacy duties?                                                       | Verify with businesses and legal/policy owner.                                                         |
| O-04 | High     | Legacy code/content/URLs, image rights, logo files, verified contact/claims, DNS/hosting/email access?                            | Inventory and obtain approved assets.                                                                  |
| O-05 | High     | Hosting budget, traffic forecast, region, managed/VPS, HA needs, service providers?                                               | Infrastructure decision with owner.                                                                    |
| O-06 | High     | Data collection/retention, deletion, marketing/analytics consent and privacy disclosures?                                         | Owner/counsel review before production.                                                                |
| O-07 | Medium   | Partially resolved: homepage, palette and typography approved (D-08).                                                             | Confirm the final logo, content voice and publication rights. Review the remaining layouts separately. |
| O-08 | Medium   | Language, currency, customer regions and pricing basis at MVP?                                                                    | Confirm market scope.                                                                                  |

## 5. Verified evidence vs non-evidence

Public indexed pages were reviewed while producing PRD.md. Americco has existing destinations/packages/blog/services; FastMyTrip publicly offers booking/customer-related entry points. Public pages do **not** prove a supported integration API, endpoint schema, exact checkout links, real-time inventory, payment ownership, status callbacks or shared identity.

The local repository and preview are available. They provide no evidence of partner credentials, private platform access, commercial media rights, hosting approval or deployment authorization.

## 6. Current implementation status

| Area                        | Status                                                                                                                                                                                                                                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product PRD                 | Draft; homepage design approved, broader launch scope pending                                                                                                                                                                                            |
| Technical architecture      | Proposed specification prepared                                                                                                                                                                                                                          |
| Engineering rules           | Draft prepared                                                                                                                                                                                                                                           |
| UI design                   | [Homepage and responsive captures](design/REVIEW.md) accepted as the baseline. Live homepage uses the dock, CardSwap and 18-photo cover. Five other layout pairs remain proposals.                                                                       |
| Tasks                       | See TASKS.md, CLIENT_REQUIREMENTS.md and PROJECT_STATUS.md. Overall verified completion is 114/255 = 44.7%. Milestone 1 and later local work remain IMPLEMENTED until owner review. Destination publishing, production enquiries, off-site backups and monitoring remain open. |
| FastMyTrip integration      | Unverified, requires owner contract. See PENDING_INTEGRATIONS.md.                                                                                                                                                                                                        |
| Source repository           | `main` is the primary checkout at `bc45e66`. Cursor implementation continues in `C:\Projects\americco-cursor` on `feat/M1-functional-foundation`. Nothing on that branch is committed. Codex worktree `C:\Projects\americco-codex` remains at `2016db8` and is clean. |
| Database, Redis, KMS, admin | Local and production PostgreSQL and Redis in Compose. Owner stack Alembic `0004`. Cursor stack Alembic `0015` with local staff admin, destination review, newsletter and affiliations. KMS remains deferred. Production has no staff admin routes.                       |
| Deployment                  | Live at https://americcoholidays.com/ behind Caddy. `noindex`. Local 3200 is ahead and uncommitted. Off-site backups and monitoring still open. Production is not ready.                                                                                                 |
| Tests                       | See the dated local evidence below. Compact homepage search Playwright 48/48. Hosted checks pending                                                                                                                                                                     |

## 7. Documentation roles and maintenance

- PRD.md: requirements, scope, acceptance, launch gates.
- ARCHITECTURE.md: technology decisions, module boundaries, integration and deployment.
- RULES.md: engineering/AI operating and safety requirements.
- DESIGN.md: approved homepage and visual tokens, proposed navigation, UX flows and component states.
- TASKS.md: canonical task IDs, status, dependency order, evidence and release checklist.
- CLIENT_REQUIREMENTS.md: requirement inventory mapped to TASKS IDs.
- PROJECT_STATUS.md: live snapshot, percentages, blockers and deployment status.
- PROJECT_HANDOFF.md: self-contained reviewer report.
- CHANGELOG.md: dated product and documentation changes.
- BUG_TRACKER.md: open and closed defects.
- PENDING_INTEGRATIONS.md: unfinished external integrations.
- PRODUCTION_CHECKLIST.md: release gates. The product is not production-ready.
- reports/client-requirements.md: missing client business information.
- MEMORY.md: facts, accepted decisions, blockers, verified status, tracking workflow and handoff notes.

**Tracking workflow.** Read the tracking files at the start of every session. Update them after each significant milestone and before ending the session. Record bugs, unresolved issues, decisions, migrations, external dependencies, changelog and handoff. Distinguish IMPLEMENTED from VERIFIED. Do not start a new phase, deploy, push or make destructive changes without authorization.

When a decision changes, update the governing document and task backlog; append a dated entry below. If docs disagree, stop and resolve before modifying the implementation. Do not record credential values, customer personal data, private API payloads or security-sensitive operational details.

## 8. Decision history

| Date        | ID                                      | Entry                                                                                                                                                                         | Status / evidence                                                                                                                      |
| ----------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 22 Dec 2026 | F-01–F-06                               | Initial project direction given by user                                                                                                                                       | Confirmed user request                                                                                                                 |
| 22 Dec 2026 | D-01–D-12                               | Proposed product/architecture/design plan drafted                                                                                                                             | Pending approval                                                                                                                       |
| 22 Dec 2026 | F-07                                    | Companion documentation requested                                                                                                                                             | Confirmed request; docs prepared                                                                                                       |
| 22 Dec 2026 | F-08, F-09, D-13                        | Multi-agent protocol adopted (COORD-01); catalog synchronization recorded as proposed and disabled                                                                            | F-08 confirmed by owner; later superseded by F-12; D-13 pending authorization                                                          |
| 25 Dec 2026 | F-12                                    | Owner transferred the whole project to Cursor as sole development agent                                                                                                       | [Handover](reports/ownership-handover.md). Codex notes, branches and worktree retained.                                                |
| 22 Dec 2026 | WEB-05, DATA-01, API-01, WEB-03, WEB-04 | Owner reviewed the flight sample, catalogue, holiday pages and homepage Hotels and Bus tabs, approved one commit and a local merge into `main`                                | `4f2ff10`; section 15                                                                                                                  |
| 22 Dec 2026 | F-10, D-08, O-07                        | Owner approved the Flights-first homepage, colors and typography and chose one default preview on 3100                                                                        | [Design reference](DESIGN.md) and [Cursor evidence](handoffs/cursor.md). Local commit and fast-forward approved after checks; no push. |
| 22 Dec 2026 | F-11, D-14                              | Owner specified phased flight discovery and FastMyTrip handoff; approved milestone 1 only, with multi-city kept in the homepage planner                                       | In review, uncommitted. See section 14.                                                                                                |
| 22 Dec 2026 | F-02                                    | Owner withdrew the earlier third-party reference website. Design and functionality follow the approved homepage, owner requirements and verified FastMyTrip capabilities only | Markdown documentation updated; no code change                                                                                         |
| 26 Dec 2026 | F-13                                    | Owner required a permanent tracking system with stable IDs, honest statuses and session updates                                                                                 | Tracking documents written in the Cursor worktree. Phase 9.2 was not started.                                                         |

Template for future entry:

```text
Date (YYYY-MM-DD):
Task/decision ID:
Status (proposed / approved / rejected / superseded):
Decision and rationale:
Approved by / source:
Affected files:
Evidence / tests actually run:
Follow-up / blocker:
```

## 9. Original planning handoff

Sections 9–12 are historical checkpoints. Section 13 supersedes earlier homepage proposals, port assignments and Git status notes.

1. Read all six docs and review open questions. Ask for FastMyTrip official integration details first; do not test undocumented checkout endpoints.
2. Confirm MVP services, brand and hosting constraints; obtain legacy inventory.
3. Produce and approve responsive UX flows and component design; use DESIGN.md as starting draft.
4. Create repository, optional AGENTS.md pointing to these files, then implement INF-01 from TASKS.md.
5. Establish approved FastMyTrip adapter proof early. Public content can proceed without live API, but only verified capabilities enter production.
6. End each implementation session with actual changed files, test results, blockers and next task recorded. Update TASKS.md only on evidence.

## 10. Local foundation review — 2026-12-22

**Authority and scope.** The owner explicitly requested the D-04 stack and local foundation, the storefront and parent roles in D-02, and the security direction in D-06 and D-07. Commercial responsibilities, service capabilities and hosting remain open. This session authorizes no external changes. Use TASKS.md for IDs and sequencing where PRD section 20 groups the infrastructure phases differently.

**DISC-06 / INF-01.** Read the seven controlling documents from docs/. Git already existed on main with origin configured and no commits. Preserved the original docs in place. Added the root entry point, README, npm workspaces with Node 24 and TypeScript 5.9, uv with Python 3.14, Docker recipes and locked dependencies. TypeScript 5.9 fits both the Next.js tooling and OpenAPI generator. The server-rendered noindex preview tests GET /api/v1/status with generated types and runtime validation. The wordmark, fictional coast illustration, local Inter font and DESIGN.md tokens are provisional.

**INF-02 / DATA-01.** Compose uses loopback web and API ports, private data services, generated local secrets, a separate migration job and one-shot development seed worker. Revision 0001 creates only a minimal service registry. The local row is disabled. The API role can read the registry. No queue vendor selected. PostgreSQL and Redis readiness, schema drift, the disabled seed and atomic Redis limits were tested. The rate policy applies only to validated status reads. See [foundation boundaries](FOUNDATION.md).

**PARTNER-POC remains BLOCKED.** The adapter exposes capabilities only. The explicit development mock cannot search, quote, redirect, reserve or verify status. No Mode A fallback approved. O-01 through O-08 remain open. No personal data store, staff surface, encryption implementation, credential exchange or external booking calls.

**INF-01 through INF-03 evidence.** No commit existed to clone. An isolated copy of Git-visible sources passed `npm ci --ignore-scripts`, `uv sync --project apps/api --locked`, contract freshness, formatting, lint, strict mypy and TypeScript, 18 pytest unit tests, 9 Vitest tests and `npm run build`. The final Docker builds and `docker compose up --build --wait -d` passed. A second temporary Compose project with empty in-memory stores passed service startup, Alembic drift check and the real integration test before and after rerunning the seed job. `npm run test:e2e` passed 6 Chromium widths from 320 to 1440 px with keyboard retry and reduced motion, including axe at 320 and 1440. No physical device or screen-reader QA yet. See [README](../README.md) for commands.

**Security checks.** Gitleaks found no secrets in the Git-visible snapshot. npm audit and pip-audit reported no known dependency vulnerabilities. Initial Trivy findings led to pinned Alpine-based images, OS package updates at build time, a maintained gosu package, and removal of unneeded runtime installers. Final scans returned zero high or critical findings on web, API, PostgreSQL and Redis. Trivy warned that Alpine 3.25 was absent from its end-of-life list. Recheck base support and patch status before promotion. Image digests and app lockfiles are pinned, while current OS patches are resolved during fresh builds.

**Handoff.** INF-01 and INF-02 are ready for review. INF-03 remains in progress. Actionlint passed locally. Hosted Actions, deliberate failure blocking and branch protection remain unverified. No Git staging, commit, push, hosting, DNS or production changes. Next resolve DISC-01 through DISC-03 and UX-01 with the owner before extending DATA-01 and the public catalog. Confirm identity, key management, privacy and recovery design before collecting data.

## 11. Homepage prototype review — 2026-12-22

**Scope.** The owner requested a local homepage prototype, discovery review and desktop and mobile layout proposals. No phase approval has been given. Re-read AGENTS, PRD, ARCHITECTURE, RULES, DESIGN, TASKS, MEMORY and FOUNDATION before editing. Preserved the backend, infrastructure, role controls, API schemas, strict CSP and noindex policy. The existing development status screen and retry tests now use /foundation. The illustrated coast and development notices remain available there.

**DISC-02, DISC-03 and DISC-06.** Reviewed public information architecture and prepared a [service matrix](design/REVIEW.md) and [draft migration map](migration-map.csv). A public product mention is insufficient to enable it. DISC-01 and PARTNER-POC remain blocked. The owner still needs to confirm authorized products, content and photography rights, price sources, markets, customer support and merchant responsibilities. Obtain the documented partner contract and sandbox or an explicitly approved link before any handoff. O-01 through O-08 remain open.

**UX-01 through UX-05.** Proposed a navy and teal wordmark with sunrise accent, Inter for controls and Newsreader for editorial text. The early headline scale was an experiment superseded by D-08. The [layout board](design/layouts.html) pairs actual homepage captures with static studies for destinations, package listing, details, services and handoff. Only the homepage runs as an interactive storefront prototype. Added a Radix dialog, Lucide icons and local variable font with exact npm lock updates. CSS handles motion. The [photo ledger](design/REVIEW.md#photography-ledger) covers 12 photographs and 27 local WebP variants.

**Prototype boundary.** The manual carousel, native search fields, six sample itineraries, guide and ephemeral shortlist run locally. No personal details, analytics, customer API writes, booking links, availability checks, quotes or confirmations. The examples, preview notices, guide and connection-check entry are temporary. Enquiry, staff workflows and final catalog routes remain future work.

**Verified on the initial prototype.** Initial browser failures exposed inconsistent accessible names and field labeling. Fixed those and extended the target to the whole search field. The final run passed 15 Vitest checks and 16 Chromium checks including six foundation regressions. Production-mode build, Compose web rebuild, lint, format, strict typing, contract freshness, actionlint, 18 API unit tests, one real Compose integration test and readiness passed. npm audit returned zero known vulnerabilities and Trivy found zero high or critical issues on the rebuilt web image. A smaller mobile hero and lower card priority reduced median throttled local LCP from 2.43 to 1.64 seconds on that earlier version. Real-device, assistive technology, other engines, field performance and hosted CI remain outstanding.

**Stop point.** Await owner feedback on the visual direction, information architecture and service priorities before extending the storefront. Complete content and partner discovery independently of design sign-off. No Git staging, commit, push, deployment, paid provisioning, DNS change or real booking.

## 12. Multi-agent protocol — 2026-12-22

**Scope (COORD-01, Cursor).** The owner assigned Cursor to adopt a dynamic task-ownership protocol for Codex and Cursor (F-08), approved a local baseline commit by Cursor and asked for the protocol in AGENTS.md. Docs and Git only. No application code, contracts, migrations, lockfiles, Compose or CI files changed.

**Baseline.** No commits existed, so branches and worktrees were impossible. After confirming that no file had changed since the last session, Cursor staged the 118 Git-visible files, scanned the staged export with the CI-pinned Gitleaks image (no leaks) and committed them unchanged as `a6b12ad` on `main`. The commit records earlier sessions only and approves no task. Nothing was pushed.

**Protocol.** [AGENTS section 11](AGENTS.md#11-multi-agent-collaboration) now covers owner assignment, the pre-edit checklist, branch and worktree isolation with a separate Compose project per worktree, the list of shared areas that need coordination, the handoff file fields and the completion report. Sections 2, 4, 5 and 10 no longer ask agents to self-select tasks or to write TASKS and MEMORY before review. The root AGENTS.md points to section 11. [Cursor's handoff](handoffs/cursor.md) holds the evidence. Codex creates its own handoff file.

**Subsequent history.** `6c72489` includes the protocol edits, README and repository policies. The local `origin/main` reference pointed to that commit before homepage consolidation. Hosted checks and branch protection are unverified. D-13 catalog synchronization needs written authorization and a PRD update before any work.

**Stop point.** Wait for the owner's next assignment. No push, deployment, DNS change, paid provisioning or partner request.

## 13. Approved homepage and single preview — 2026-12-22

**Decision (F-10, D-08, UX-03/04/05).** The owner approved the Flights-first design and palette for continued work. Use [the homepage](http://127.0.0.1:3100/) from `main`, not a second worktree. The white panel over the photograph opens on Flights with Round trip selected. Holidays keeps its filters when switching tabs. The navy deck changes manually and opens sample itineraries. The shortlist and drafts clear on refresh.

**Local setup (INF-02).** Follow [README](../README.md#start-locally). Compose, Next.js and Playwright use web port 3100. Port 3000 is internal to Docker only. The API stays on 8000. `/foundation` is a diagnostic on the same web server. Preserve separate volumes, local credentials and ports for any future agent stack.

**Evidence.** [Cursor's handoff](handoffs/cursor.md) records the build, formatting, lint, typing and contract checks, 24 web and 18 API unit tests, one Compose integration test, no migration drift and 17 passing Chromium checks (11 homepage, six foundation). The homepage and connection check returned 200 on 3100 with no host listener on 3000. See the [updated captures and measurements](design/REVIEW.md) for the desktop, tablet and phone layouts.

**Limits.** Review trip is a local planning summary, not a partner search, price, reservation or checkout. No customer data, live inventory or FastMyTrip requests. Keep DISC-01 and PARTNER-POC blocked. O-07 is partially resolved; final assets, other screens, physical device and screen-reader QA remain open. No push or deployment authorized.

## 14. Flight discovery milestone 1 — 2026-12-22

**Scope (F-11, D-14, WEB-05).** The owner approved milestone 1 only: repository review, provider and API contracts, a reusable search form, documented data design and a development-only provider. Developed on `feat/WEB-05-flight-discovery` in the Cursor worktree and accepted with the later work in section 15.

**Delivered.** `/flights` searches eight reference airports for one-way or return trips with travellers, cabin and direct only, and shows one synthetic itinerary labelled "Test total · not a fare" or a no-match message. FastAPI adds capabilities, airport search and a stateless preview; discovery is disabled unless the development mock is configured. The homepage planner, multi-city, Holidays and Saved are unchanged apart from a link. [Flight discovery](FLIGHT-DISCOVERY.md) records the journey, contracts, data design, intent lifecycle and gates.

**Evidence.** [Cursor's handoff](handoffs/cursor.md#web-05--flight-discovery-milestone-1--22-dec-2026): 59 web and 52 API unit tests, two Compose integration tests, no migration drift and 25 Chromium checks at 320–1440 px with axe.

**Next.** Milestone 2 (search sessions, results, sorting, filters, Redis cache) needs approval of the migration number, Redis key and ACL scope and guest session approach. Milestone 4 waits on the DISC-01 contract. O-01 remains open.

## 15. Catalogue, holiday pages and homepage tabs accepted — 2026-12-22

**Decision.** The owner reviewed the work on port 3200 and approved a single commit, `4f2ff10`, merged into local `main`. Nothing is pushed or deployed.

**Accepted.** Flight milestone 1 (section 14). Catalogue migration `0002` with six labelled samples and published-only read routes. `/holidays`, `/holidays/[slug]`, `/destinations` and `/destinations/[slug]` with no price or booking action. Homepage Hotels and Bus tabs as preview-only planners that send nothing, recorded in PRD section 4. Type-to-search place fields on `/` and `/flights`: nothing listed until typing; city, state, country or alias suggests airports; 68 airports; the airport API returns `state` and `country` with a limit of 100.

**Limits.** Homepage cards still use local samples, and sample slugs exist only in development. Airport data and aliases are duplicated between the API and the web app. Hotel and bus cities are planning places, not inventory. Price basis, inclusions and booking CTA wait on verified FastMyTrip or owner content. DISC-01 still blocks real search and handoff.

## 16. Enquiry form milestone 1 accepted — 2026-12-22

**Decision (LEAD-01).** The owner approved the full first milestone: migration `0003`, `cryptography` in the Python lockfile, an insert-only database role and `POST /api/v1/enquiries`. Entry is only from the Flights, Hotels and Bus review summaries. Retention is 180 days as a placeholder. Local and test data only; committed and merged into local `main`, not pushed.

**Delivered.** Contact details are sealed per record with AES-256-GCM under a local key-encryption key (`local-v1`); trip details stay readable. The API stores with `americco_intake` (INSERT only) and the worker purges expired rows. Automated submissions are dropped with the same response. [Handoff](handoffs/cursor.md#lead-01--enquiry-form-milestone-1--22-dec-2026).

**Limits.** No per-visitor limit until RATE-01, purge only at worker start (JOB-01), local key instead of KMS (SEC-KEY-01), no notification or staff view (LEAD-02, AUTH-01). Consent text and retention need owner and legal review (DISC-05) before real enquiries. Existing checkouts must rerun `python infra/init_local.py` once.

## 17. Destination discovery Milestone A accepted — 2026-12-23

**Decision (GEO-01).** The owner approved Milestone A with migration `0004`, the read-only destination and office API, samples moved under their countries with permanent redirects, `/flights?to=IATA` and the shared doc updates, then approved committing it to local `main` before hosting. Not pushed.

**Delivered.** Country, city and attraction hierarchy under `/destinations`; 46 countries as drafts in `review`; FastMyTrip branch countries (IN, US, GB, SG, KE) on `/our-offices`, separate from destinations; one credited Wikimedia Commons photo per country, owner review pending ([DESTINATIONS](DESTINATIONS.md) section 10). [Handoff](handoffs/cursor.md).

**Limits.** No editor can publish until CMS-01 (after AUTH-01), so production shows no destinations yet. Facts, official sources, city photos and office contact details still need the owner. The web process caches public catalogue reads for 60 seconds until CACHE-01.

## 18. Production mode and VPS setup accepted — 2026-12-23

**Decision (INF-04, D-15).** The owner approved the production stack after a local test and chose verified content only: destination and holiday pages stay empty until an editor publishes. The homepage keeps its six sample itineraries, labelled as samples and without prices or links to unpublished pages.

**Delivered.** `APP_ENV=production` and an `ENQUIRIES` switch (off unless set; local Compose turns it on). `compose.prod.yaml` runs Caddy with automatic TLS in front of the web app; the API, PostgreSQL and Redis have no published ports. Daily backups kept 14 days plus one before each deploy. Steps in [DEPLOY](DEPLOY.md). [Handoff](handoffs/cursor.md).

**Limits.** One host with backups on the same disk, no monitoring, local key instead of KMS (SEC-KEY-01). Enquiries stay off until DISC-05.

## 19. Primary domain cutover — 2026-12-23

**Decision.** The owner replaced the existing `americcoholidays.com` website with the new project on the Hostinger VPS, keeping Caddy rather than nginx, and keeping `noindex`.

**Delivered.** GoDaddy DNS points `@` at `62.72.13.125`. Let's Encrypt certificates cover the apex and `www`. The previous Plesk host remains available for rollback. [Handoff](handoffs/cursor.md), [DEPLOY](DEPLOY.md).

## 20. Live homepage review — 2026-12-23

**Review.** Production is `b10271f`. The live homepage shows the service dock, Review trip, Holidays Search holidays, 18 cover photographs and six sample featured journeys. `/destinations` lists 0 published countries. Draft country pages stay 404.

**Publishing gate.** Production holds 46 countries and 85 cities in `review`, with no `published_at` or `last_verified_at`. Country cards cannot appear on the live homepage until an editor verifies facts and photography, AUTH-01 exists, and CMS-01 can publish.

**Ops gate.** Same-disk dumps exist, including `americco-20261223T135021Z.dump`. No off-site copy, uptime monitor or alert is configured. Those still need an owner provider decision. No paid service was provisioned.

**Local follow-up.** At 320 px the live Holidays values “Any style” and “Any length” were clipped. A local CSS stack for `#home .finder` below 360 px is rebuilt on 3100 and not deployed.

## 21. Featured destinations background · 2026-12-24

**WEB-02 · local review.** The owner requested a photographic backdrop only for the homepage carousel. It follows CardSwap’s active index, reuses local journey covers and country WebPs, and loads adjacent photos. The existing navy shows through at the edges. The 900 ms fade waits for decoding and switches instantly under reduced motion. Failed loads keep the last good image or navy. The cards, controls and expanded grid are unchanged.

**Evidence.** [Codex handoff](handoffs/codex.md) records 18 destinations, unchanged layout at six widths from 320 to 1920 px, throttled mobile emulation, image failures and rapid navigation. Physical-device testing and existing publication rights checks remain open. No deployment.

**Autoplay follow-up · 24 Dec 2026.** The owner set the homepage cover interval to 3.5 seconds and kept Featured destinations at 2 seconds. Both use the existing animations and pause off-screen, in hidden tabs, under reduced motion and for keyboard interaction with the controls. The deck retains its hover pause. The owner approved a local merge into `main` and will push later. See [verification](handoffs/codex.md).

## 22. Ownership transfer and Milestone 1 — 2026-12-25

**Decision (F-12).** The owner made Cursor the sole development agent for Americco Holidays. Codex is no longer developing the project. Cursor continues from the current implementation. Codex branches, the Codex worktree and `docs/handoffs/codex.md` stay in place.

**Observed Git.** Primary `main` and `origin/main` are `bc45e66`. The live preview serves the owner logo, `/terms`, 192 destination drafts and 6 sample holidays. `/admin` and `/staff/login` are 404 on the live site.

**Milestone 1.** Local only in the Cursor worktree: staff MFA, package categories, 17 unpublished research drafts, package review, local holiday enquiry and a masked staff queue. Public `/holidays` still lists 6 samples. Research drafts stay unpublished until an editor reviews them. No commit, push or deploy.

**CMS-01 destination review.** Local only in the Cursor worktree: staff can list, edit, publish and unpublish countries, cities and attractions. Nothing was published. All 192 countries, 85 cities and 3 attractions remain `review`. Destination create, `/privacy`, KMS, mail, office details and photo-rights review remain open.

**Limits.** FastMyTrip remains unverified. Production enquiries stay off. Customer accounts and the chatbot wait on a PRD change. The owner stack migrate job currently fails `americco_migrator` authentication; volumes were not reset.

## 23. Client Phases 1–8 local verification — 2026-12-26

**Phase 8.5.** Cursor compared live americcoholidays.com, Namaste India Trip as an interaction reference, and local 3200. Phases 1–4 and 6–8 were already on the Cursor worktree. Phase 5 Explore by Experience was missing and is now local REVIEW: homepage carousel, `/experiences`, twelve category pages, footer and dock search links. Cards show nights. Inclusion icons appear only when inclusion strings exist. Ratings, discounts, prices, Call, WhatsApp, socials, privacy, real affiliation logos and real payment logos stay unpublished. Local preview may show labelled Fixture and Pay samples; `APP_ENV=production` hides them. Visible footer Pause stays removed.

**Evidence.** [PHASE_1_TO_8_VERIFICATION](PHASE_1_TO_8_VERIFICATION.md) and `docs/audit/`. Chromium Playwright 144/144. Firefox and WebKit Phase 1–8 subsets 58/58. Overflow clean at 320–1920. Physical devices remain unverified. Live site is still `main` `bc45e66` and does not include these phases.

**Stop.** Phase 9 was not started. No commit, push or deploy.

## 24. Client Phase 9.1 UI audit — 2026-12-26

**Phase 9.1.** Cursor audited live `main` and local 3200, then redesigned underdeveloped public templates on the approved Americco tokens. Offices gained country selection on the existing Natural Earth map. Contact and customize use a split photograph and the existing holiday form. Destination, collection, experience, about, help, terms, flights and 404 pages were tightened without invented facts. The approved homepage identity was left in place.

**Evidence.** [PHASE_9_1_UI_AUDIT](PHASE_9_1_UI_AUDIT.md) and `docs/audit/phase-9.1/`. Overflow clean at 320–1920. Public Playwright 69/69 and isolated staff 6/6. Combined CMS-01 can fail when the catalog quota returns 429 and the holiday page answers 200 for an unavailable read. Live site remains `main` `bc45e66`.

**Stop.** Phase 9.2 was not started. No commit, push or deploy.

## 25. Footer, flags and dock colour — 2026-12-26

**Owner request.** Close the extra space under the footer, restore country flags on global presence, and keep colourful utility icons on the floating dock. Minimalism is not the removal of colour or visual feedback.

**Done locally.** The navy footer fills the dock clearance. Branch countries show flags. Dock actions keep distinct hues and hover washes. Footer, dock and destination Playwright 35/35. Evidence is in the Cursor handoff.

## 26. Floating action dock redesign — 2026-12-26

**Owner request.** Redesign only the floating dock from the three-state reference. Keep honest labels. Show Call and WhatsApp as inactive until verified numbers exist.

**Done locally.** Six colour-coded actions, readable rotating labels, and inactive Call/WhatsApp explanations. Dock Playwright 16/16. Evidence is in the Cursor handoff and `docs/audit/dock-redesign/`. Phase 9.3 was not started.

## 27. Compact homepage search — 2026-12-26

**Owner request.** Compact only the homepage search box so Review trip is no longer cut off. Fix airport suggestions colliding with Live offers and Discover Israel. Recheck the homepage dock. Check Featured Destinations card clickability.

**Done locally.** Homepage search padding and Review trip size are tighter. Airport suggestions paint above the marquees. Header and featured cards stay clickable. Homepage dock stays hidden over search and appears after Featured destinations. `/flights` was unchanged.

**Evidence.** Lint, typecheck, Compose rebuild on 3200, homepage/marquee/dock Playwright 48/48, and browser checks at 1280×720, 1440×800 and 390×844. Owner review remains open.

**Stop.** Phase 9.2 was not started. No commit, push or deploy.

## 28. Permanent project tracking — 2026-12-26

**Decision (F-13).** The owner required a permanent tracking system. Documentation only in the Cursor worktree.

**Done.** CLIENT_REQUIREMENTS.md inventories 256 requirements. TASKS.md uses the new status vocabulary and keeps unfinished IDs, including CLIENT-P9-2 through CLIENT-P9-10. PROJECT_STATUS.md records 114/255 = 44.7% verified completion. PROJECT_HANDOFF.md, CHANGELOG.md, BUG_TRACKER.md, PENDING_INTEGRATIONS.md and PRODUCTION_CHECKLIST.md were written. AGENTS.md now requires the tracking workflow.

**Limits.** This pass did not change application code, commit, push or deploy. Live site remains `main` `bc45e66`. Client Phase 9.2 was not started. Compact homepage search remains local REVIEW awaiting owner review.

## 29. Catalogue pilot and FastMyTrip discovery — 2026-12-26

**Owner request.** Verify the package database, complete an unpublished 10/10/10/5 research pilot, then document public FastMyTrip findings and strengthen the disabled adapter. No bulk catalogue expansion, no publish, no live booking.

**Catalogue.** Alembic `0016` is applied. PostgreSQL holds 30 unpublished research drafts, 1 sample draft and 6 published labelled samples. Category tags: Israel 10, India 10, international 10, pilgrimage 5. Selling prices: 0. Market observations: 2, staff-only. Staff preview exists at `/admin/packages/{slug}/preview`. See [PACKAGE_CATALOGUE_REPORT](PACKAGE_CATALOGUE_REPORT.md).

**FastMyTrip.** Ordinary public navigation of fastmytrip.com found search forms, public legal pages and iframe shells. No authorized contract, offer ID, session or return URL was published. The adapter stays fail-closed. Sample flight results show an inactive Continue to FastMyTrip control. See [FASTMYTRIP_DISCOVERY](FASTMYTRIP_DISCOVERY.md).

**Stop.** Remaining 25 Israel / 75 India / 100 international bulk set was not started. No commit, push, deploy or live handoff.

## 30. Storefront review on 26 December 2026

The owner requested homepage bug fixes only, with visual refinements on inner pages and the shared dock and footer. The reference dock was inspected at desktop and phone widths. The owner authorized clearly labelled mock affiliation content for now and described general payment support through parent FastMyTrip. Show credit and debit cards, UPI, net banking, wallets and bank transfer with original icons. Replace placeholders with approved data when available. No verified payment network, live integration or phone numbers were supplied. The local Chrome recording showed an overlap between greetings and welcome on repeat load. Keep these animations on one timeline. [Local evidence](handoffs/cursor.md#storefront-fixes-and-inner-pages--26-dec-2026).

## 31. Dock reference confirmed on 27 December 2026

The owner confirmed Namaste India Trip as the interaction reference. This supersedes the earlier fixed label gap, pointer magnification and six-column mobile layout. Keep six desktop actions and five compact shortcuts. The raised Americco mark opens Support, which includes Call. Keep the guided enquiry and published support options honest. Verified numbers are still missing. [Dock verification](handoffs/cursor.md#dock-follow-up).

The owner requested removal of all four marquee playback buttons on 27 December. Preserve automatic hover and keyboard focus pauses and reduced motion.

On 27 December the owner clarified the Featured destinations interaction. First open a dismissible preview, then let View destination navigate. The earlier direct link on first click is superseded. The holiday itinerary and shortlist flows remain separate.
