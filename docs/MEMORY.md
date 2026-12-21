# Americco Holidays — Persistent Project Memory

**Version:** 1.0 | **Last updated:** 22 December 2026  
**Purpose:** Record project context, user-confirmed facts, design/architecture proposals, decisions, blockers and verified work so future development sessions do not lose context. This is repository memory, not a place for passwords, customer records, tokens or private keys.

## 1. Project identity

- Project: **Americco Holidays** ground-up website rebuild.
- Main website: https://americcoholidays.com/
- Functional reference: https://www.paymytravel.com/
- Parent booking platform: https://fastmytrip.com/
- User's goal: plan, design, implement, test and deploy a modern customer-facing travel website that transitions customers to the existing parent booking platform at the booking continuation/confirmation step.
- Reference site informs service discovery and business flow, not an exact visual or asset copy.
- Current phase: **discovery and homepage prototype review**. The last dated handoff below supersedes the planning-only baseline. No production deploy, DNS changes or real partner integration.

## 2. Explicitly supplied by the user

| ID | Fact / requested direction |
|---|---|
| F-01 | Americco Holidays website should be rebuilt from scratch and deployed. |
| F-02 | PayMyTravel is the reference site; FastMyTrip is existing parent booking platform and customer handoff destination. |
| F-03 | Desired frontend Next.js, backend FastAPI, database PostgreSQL. |
| F-04 | UI library candidates: Animate UI, Radix UI, shadcn/ui, React Bits, 21st.dev. |
| F-05 | Include cache handler, rate limiter, load balancer and strong encryption for customer data. |
| F-06 | Customer Google login/signup may be added later. |
| F-07 | Requested six project files: PRD.md, ARCHITECTURE.md, RULES.md, DESIGN.md, TASKS.md, MEMORY.md. |
| F-08 | Codex and Cursor both develop the project. The owner assigns each task dynamically and neither agent owns a layer. Each agent keeps its own handoff file in docs/handoffs/ and works on isolated branches or worktrees. Shared contracts, migrations, lockfiles, infrastructure and docs need coordination. |
| F-09 | Authorized public-data scraping, structured exports and documented APIs may be considered for catalog synchronization, server-side only, without bypassing authentication, scraping customer records or accessing private checkout systems. Synchronized catalog data must stay distinct from live availability and confirmed prices. See D-13. |

## 3. Proposed decisions (not yet explicitly approved)

| ID | Proposal | Rationale / dependency |
|---|---|---|
| D-01 | Guest-first MVP, prioritize holidays/destinations plus flight/hotel entry when supported; additional services by capability | Avoid unnecessary login/scope creep; confirm launch service matrix |
| D-02 | FastMyTrip authoritative for final reservation/payment and verified status; Americco handles discovery/content/enquiries/handoff | Matches stated parent-platform relationship; confirm merchant/operator/support details |
| D-03 | FastMyTrip modes A (approved link), B (documented deep link), C (checkout session, preferred), D (live discovery + status) | API/docs are not yet verified; no invented endpoints |
| D-04 | Modular monorepo, Next.js App Router/TS, FastAPI/Pydantic/SQLAlchemy/Alembic | Maintainability; software versions pinned during foundation |
| D-05 | Redis shared cache/rate limiter, background queue, object storage, managed KMS/secrets, Cloudflare-equivalent edge | Security/scale; exact providers/budget pending |
| D-06 | Staff MFA/RBAC at MVP; optional local customer Google OIDC later, no presumed parent SSO | Protect admin/enquiries without mandatory signup |
| D-07 | AES-256-GCM envelope encryption for necessary sensitive fields, minimum collection, no payment/passport data at MVP | Strong data protection; detailed ownership/retention and KMS pending |
| D-08 | Premium light editorial identity, deep ink/navy, warm neutral, teal accents, real licensed travel imagery, restrained motion | Original design proposal; brand owner approval needed |
| D-09 | Managed frontend/API + data services preferred; VPS alternative; true HA requires multiple failure domains | Budget, traffic, region, availability targets pending |
| D-10 | Preserve SEO through audited content/legacy URL mapping, DNS/mail safety and rollout/rollback | Requires verified legacy access |
| D-11 | Target Core Web Vitals LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1; local API targets/availability as in PRD | Targets are not measurements or SLA claims |
| D-12 | Roadmap 5–8 working weeks small experienced team; work in dependency-driven phases | Estimate only; revise once integration and content scope known |
| D-13 | Catalog synchronization from authorized sources (F-09) stays proposed and disabled. PRD section 4 and RULES section 1 apply unchanged, and no request goes to FastMyTrip, until this file records who authorized which hosts, paths and request rate | F-09 conflicts with the PRD out-of-scope line on screen scraping FastMyTrip; written authorization and an updated PRD are needed first |

Record any explicit approvals below with date/owner and update related docs. No material proposal above is considered confirmed merely because it appears in a design document.

## 4. Open questions / blockers

| ID | Priority | Decision needed | Next action |
|---|---|---|---|
| O-01 | Critical | FastMyTrip documented API, exact approved URLs, authentication, staging, supported services, session/price/status/reconciliation? | Ask parent developer. If none, approve Mode A link/enquiry. |
| O-02 | Critical | Which products actually launch and which are enquiry-only? Live prices or curated offers? | Business service matrix. |
| O-03 | High | Who owns final payments, cancellations/refunds, support and privacy duties? | Verify with businesses and legal/policy owner. |
| O-04 | High | Legacy code/content/URLs, image rights, logo files, verified contact/claims, DNS/hosting/email access? | Inventory and obtain approved assets. |
| O-05 | High | Hosting budget, traffic forecast, region, managed/VPS, HA needs, service providers? | Infrastructure decision with owner. |
| O-06 | High | Data collection/retention, deletion, marketing/analytics consent and privacy disclosures? | Owner/counsel review before production. |
| O-07 | Medium | Official visual palette, typography, brand approval and content voice? | UX discovery. |
| O-08 | Medium | Language, currency, customer regions and pricing basis at MVP? | Confirm market scope. |

## 5. Verified evidence vs non-evidence

Public indexed pages were reviewed while producing PRD.md. PayMyTravel presents travel service navigation; Americco has existing destinations/packages/blog/services; FastMyTrip publicly offers booking/customer-related entry points. Public pages do **not** prove a supported integration API, endpoint schema, exact checkout links, real-time inventory, payment ownership, status callbacks or shared identity.

No credentials, source access, developer docs, repository, private platform data, confirmed brand assets, hosting account or deployment authorization have been supplied in this planning phase.

## 6. Current implementation status

| Area | Status |
|---|---|
| Product PRD | Draft prepared; stakeholder approval pending |
| Technical architecture | Proposed specification prepared |
| Engineering rules | Draft prepared |
| UI design | [Local homepage and six layout pairs](design/REVIEW.md) proposed. Discovery and design approvals pending |
| Tasks | See TASKS.md for current local review and open gates |
| FastMyTrip integration | Unverified, requires owner contract |
| Source repository | Local Git repository. Baseline commit `a6b12ad` on `main` holds the foundation and design work; not pushed, and `origin` is empty |
| Database, Redis, KMS, admin | Local PostgreSQL and Redis in Compose. KMS and admin deferred |
| Deployment | Not performed |
| Tests | See the dated local evidence below. Hosted checks pending |

## 7. Documentation roles and maintenance

- PRD.md: requirements, scope, acceptance, launch gates.
- ARCHITECTURE.md: technology decisions, module boundaries, integration and deployment.
- RULES.md: engineering/AI operating and safety requirements.
- DESIGN.md: brand proposal, navigation, UX flows, component and responsiveness.
- TASKS.md: status, dependency order, evidence and release checklist.
- MEMORY.md: facts, accepted decisions, blockers, verified status and handoff notes.

When a decision changes, update the governing document and task backlog; append a dated entry below. If docs disagree, stop and resolve before modifying the implementation. Do not record credential values, customer personal data, private API payloads or security-sensitive operational details.

## 8. Decision history

| Date | ID | Entry | Status / evidence |
|---|---|---|---|
| 22 Dec 2026 | F-01–F-06 | Initial project direction given by user | Confirmed user request |
| 22 Dec 2026 | D-01–D-12 | Proposed product/architecture/design plan drafted | Pending approval |
| 22 Dec 2026 | F-07 | Companion documentation requested | Confirmed request; docs prepared |
| 22 Dec 2026 | F-08, F-09, D-13 | Multi-agent protocol adopted (COORD-01); catalog synchronization recorded as proposed and disabled | F-08 confirmed by owner; protocol edits in review; D-13 pending authorization |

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

**UX-01 through UX-05.** Proposed a navy and teal wordmark with sunrise accent, Inter for controls and Newsreader for editorial text. The serif and larger title sizes are experiments awaiting owner review. The [layout board](design/layouts.html) pairs actual homepage captures with static studies for destinations, package listing, details, services and handoff. Only the homepage runs as an interactive storefront prototype. Added a Radix dialog, Lucide icons and local variable font with exact npm lock updates. CSS handles motion. The [photo ledger](design/REVIEW.md#photography-ledger) covers 12 photographs and 27 local WebP variants.

**Prototype boundary.** The manual carousel, native search fields, six sample itineraries, guide and ephemeral shortlist run locally. No personal details, analytics, customer API writes, booking links, availability checks, quotes or confirmations. The examples, preview notices, guide and connection-check entry are temporary. Enquiry, staff workflows and final catalog routes remain future work.

**Verified.** Initial browser failures exposed inconsistent accessible names and field labeling. Fixed those and extended the target to the whole search field. The final run passed 15 Vitest checks and 16 Chromium checks including six foundation regressions. Production-mode build, Compose web rebuild, lint, format, strict typing, contract freshness, actionlint, 18 API unit tests, one real Compose integration test and readiness passed. npm audit returned zero known vulnerabilities and Trivy found zero high or critical issues on the rebuilt web image. A smaller mobile hero and lower card priority reduced median throttled local LCP from 2.43 to 1.64 seconds. See the review notes for conditions. Real-device, assistive technology, other engines, field performance and hosted CI remain outstanding.

**Stop point.** Await owner feedback on the visual direction, information architecture and service priorities before extending the storefront. Complete content and partner discovery independently of design sign-off. No Git staging, commit, push, deployment, paid provisioning, DNS change or real booking.

## 12. Multi-agent protocol — 2026-12-22

**Scope (COORD-01, Cursor).** The owner assigned Cursor to adopt a dynamic task-ownership protocol for Codex and Cursor (F-08), approved a local baseline commit by Cursor and asked for the protocol in AGENTS.md. Docs and Git only. No application code, contracts, migrations, lockfiles, Compose or CI files changed.

**Baseline.** No commits existed, so branches and worktrees were impossible. After confirming that no file had changed since the last session, Cursor staged the 118 Git-visible files, scanned the staged export with the CI-pinned Gitleaks image (no leaks) and committed them unchanged as `a6b12ad` on `main`. The commit records earlier sessions only and approves no task. Nothing was pushed.

**Protocol.** [AGENTS section 11](AGENTS.md#11-multi-agent-collaboration) now covers owner assignment, the pre-edit checklist, branch and worktree isolation with a separate Compose project per worktree, the list of shared areas that need coordination, the handoff file fields and the completion report. Sections 2, 4, 5 and 10 no longer ask agents to self-select tasks or to write TASKS and MEMORY before review. The root AGENTS.md points to section 11. [Cursor's handoff](handoffs/cursor.md) holds the evidence. Codex creates its own handoff file.

**Pending.** Owner review of the protocol edits, which remain uncommitted. Decide whether to push the baseline and configure branch protection and hosted CI. D-13 catalog synchronization needs written authorization and a PRD update before any work. Earlier review gates for DISC, UX and INF tasks and O-01 through O-08 are unchanged.

**Stop point.** Wait for the owner's next assignment. No push, deployment, DNS change, paid provisioning or partner request.
