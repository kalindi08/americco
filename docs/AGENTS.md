# AGENTS.md — Americco Holidays

> Repository-level instructions for Cursor and any later coding agent. Apply to all files in this repository unless a more specific, compatible instruction applies. Do not treat this document as evidence that a proposed design or external integration has been approved. Cursor is the sole development agent as of 25 December 2026.

## 1. Project mission and scope

Rebuild **americcoholidays.com** from scratch as an original, premium travel discovery and booking storefront. **fastmytrip.com** is the existing parent booking platform. The storefront owns local content, enquiries and approved booking handoffs. FastMyTrip owns final reservation/payment in the proposed scope; actual operator responsibilities must be verified before launch.

Guest-first MVP; prioritize curated holiday and destination discovery, approved travel services, transparent package details, enquiries, secure partner handoff and a protected admin CMS. Staff MFA and RBAC are mandatory at MVP. Optional customer Google OIDC is deferred. Do not duplicate the booking engine or build a payment gateway without separately approved scope.

**Current state:** live noindex preview at https://americcoholidays.com from `main` `bc45e66`. The [approved Flights-first homepage](DESIGN.md) remains the local reference on [port 3100](http://127.0.0.1:3100/). Milestone 1 staff auth, package review, local holiday enquiry, client Phases 1–8 and 9.1, dock work and compact homepage search exist only in the Cursor worktree until the owner reviews them. See [PROJECT_STATUS](PROJECT_STATUS.md), [TASKS](TASKS.md), [CLIENT_REQUIREMENTS](CLIENT_REQUIREMENTS.md), [MEMORY](MEMORY.md), [the ownership handover](reports/ownership-handover.md) and current Git history before work. Homepage approval does not enable partner access or production deployment.

## 2. Required repository context

Read these documents in `docs/` at the beginning of a development session, using their current contents rather than stale summaries:

| File                          | Authority                                                                                     |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| PRD.md                        | Product goals, scope, requirements, acceptance and launch gates                               |
| ARCHITECTURE.md               | Implementation boundaries, topology, data, APIs and integration modes                         |
| RULES.md                      | Detailed mandatory engineering, privacy and security rules                                    |
| DESIGN.md                     | Approved homepage, palette and typography; proposed routes, UX states and accessibility       |
| TASKS.md                      | Canonical task IDs, dependencies, phase gates, status and acceptance evidence                 |
| CLIENT_REQUIREMENTS.md        | Requirement inventory mapped to TASKS IDs                                                     |
| PROJECT_STATUS.md             | Live snapshot, verified percentages, blockers, deployment status and recommended next phase   |
| PROJECT_HANDOFF.md            | Self-contained reviewer report                                                                |
| CHANGELOG.md                  | Dated product and documentation changes                                                       |
| BUG_TRACKER.md                | Open and closed defects                                                                       |
| PENDING_INTEGRATIONS.md       | External integrations that are still blocked or unfinished                                    |
| PRODUCTION_CHECKLIST.md       | Release gates. Do not mark the product production-ready from this file                        |
| MEMORY.md                     | Confirmed user facts, approved vs proposed decisions, unresolved blockers and session handoff |
| FOUNDATION.md                 | Current trust boundaries and the gates before customer or staff features                      |
| reports/client-requirements.md | Missing client business information. Do not copy a second list elsewhere                     |
| reports/ownership-handover.md | 25 Dec 2026 audit of completed, unfinished, conflicting and blocked work                      |
| handoffs/cursor.md            | Cursor's active tasks, files in progress and verification evidence                            |
| handoffs/codex.md             | Archived Codex notes. Codex is no longer developing this project.                             |

Keep one owner for each fact. New tracking files summarize and point. They do not become a second backlog.

Consider the latest applicable user-approved decisions and more specific repository instructions. Do not resolve contradictions silently: identify the issue and obtain approval when material. Reference task IDs and requirements in your plan and tests. Read only relevant source files beyond these documents; do not recursively load dependency folders, builds or secrets.

## 3. Current stack and architecture constraints

- **Frontend:** Next.js App Router, React, TypeScript strict, Tailwind CSS, shadcn/ui and Radix UI. Use Animate UI, React Bits and vetted 21st.dev components selectively. Lucide icons where suitable.
- **API:** FastAPI, Pydantic, Uvicorn, Python typing; modular service/repository boundaries; versioned REST API and OpenAPI.
- **Data:** PostgreSQL, SQLAlchemy 2.x, Alembic; private Redis for cache and distributed rate limiting; one reviewed queue system when needed.
- **Infrastructure:** Docker/Compose for local services, GitHub Actions CI; managed or VPS deployment only after owner decides. Private data services, object storage, secrets/KMS, TLS, edge/WAF, health-aware ingress/load balancing as required.
- **Testing:** pytest for backend; frontend typecheck/lint + component tests; Playwright for end-to-end; accessibility and realistic mobile/load checks. Pin supported compatible tool versions and document actual commands in README.md.
- Prefer a modular monolith plus worker to premature microservices. Frontend is presentation; FastAPI is authoritative for validated business data and state. Avoid competing APIs or duplicated business logic in Next.js.

Proposed repository layout (see ARCHITECTURE.md for details):

```text
apps/web/                 # Next.js App Router UI and route groups
apps/api/app/             # FastAPI routers, modules, core, db, integrations
apps/api/alembic/         # Reviewed migrations
apps/api/tests/
packages/contracts/       # Generated typed API client/contracts where practical
infra/                    # Docker/reverse proxy/IaC as approved
docs/                     # ADRs, threat model, runbooks, migration map
.github/workflows/        # CI/CD checks with explicit production approval
compose.yaml
.env.example
README.md
AGENTS.md
PRD.md ARCHITECTURE.md RULES.md DESIGN.md TASKS.md MEMORY.md
```

## 4. Mandatory work protocol

1. **Orient:** inspect repository root, Git status, existing source, lockfiles, applicable instructions, environment/runtime availability and the tracking documents in section 2. Preserve user changes; never assume a clean or blank repo.
2. **Plan:** work on the task the owner assigned (section 11). Use TASKS.md for its dependencies and acceptance criteria, then identify files, migration/security risks and proposed checks. Ask only when a missing material decision blocks the task. If an external dependency is blocked, mark it honestly and propose an independent authorized task to the owner instead of starting it or inventing answers.
3. **Implement:** make the smallest complete vertical slice of the approved scope. Avoid unrelated refactors, dependency bloat, alternate frameworks or fake placeholders deployed to customers.
4. **Verify:** run relevant actual commands and record outcomes, including failure and unavailable tooling. Test normal, empty, unauthorized, invalid, boundary and outage paths. Inspect diff and user-facing mobile/accessibility behavior where relevant.
5. **Document:** record evidence, decisions and blockers in your own handoff file first. After every significant milestone and before ending the session, update TASKS.md, CLIENT_REQUIREMENTS.md, PROJECT_STATUS.md, PROJECT_HANDOFF.md, CHANGELOG.md, BUG_TRACKER.md, PENDING_INTEGRATIONS.md, PRODUCTION_CHECKLIST.md and MEMORY.md from observed evidence. The 26 December 2026 owner instruction authorizes these tracking writes and supersedes the older rule that TASKS.md and MEMORY.md wait for a later owner review. Update controlling specs if a change is approved. README must accurately describe setup/test commands.
6. **Handoff:** summarize work, changed files, tests, limitations, security/data considerations, remaining blockers and next eligible task. Stop at requested review/phase gate instead of deploying or broadening scope.

Status vocabulary: NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, PARTIAL, BLOCKED, FAILED, DEFERRED, NOT APPLICABLE. IMPLEMENTED means the code or page exists. VERIFIED means observed tests or owner acceptance are recorded. Never silently drop an unfinished row. A mock, plan, screenshot or generated code alone is not proof of integration or feature completion.

Do not start a new phase, deploy, push, or make destructive changes without authorization.

No direct production deployments, DNS changes, charges, real reservations, destructive DB operations, credential changes, purchases, commits/pushes or costly external provisioning unless expressly authorized. Non-destructive local work and test execution within the user's requested scope are permitted. Do not run reset/force-push or overwrite uncommitted files.

## 5. Critical FastMyTrip contract

FastMyTrip API capability is unknown. Treat only owner-supplied, documented endpoints and approved hosts/paths as integration inputs. Do not scrape or reverse-engineer private checkout, bypass auth, invent APIs, create credentials or fake live listings. Keep a dedicated adapter interface and dev-only mock with clear data provenance.

- Mode A: approved link prior to any booking; users may need to re-enter details.
- Mode B: documented non-sensitive deep-link parameters.
- Mode C: documented authenticated server-to-server checkout session and short-lived opaque reference.
- Mode D: documented discovery/availability plus verified session/status capability.

Public pages and successful redirects are not proof of booking. Use local intent state (created, validated, handoff_issued, expired or failed). Parent status is separate, initially unknown and only set from authenticated, validated partner evidence.

Handoff CTA: **Continue to FastMyTrip**. Validate intent/session ownership; revalidate price/availability where supported; request renewed consent for price changes; deduplicate via idempotency; validate exact parsed approved HTTPS origin, port and path; prohibit external arbitrary URL inputs. Use safe timeouts/retries and approved fallback. Raw PII and secret keys never enter URL query strings. Private handoff responses use no-store. Authenticated callback/status handling and replay defense only after the contract is verified.

If partner access does not exist, leave real integration BLOCKED. Continue catalog, UX, local data and mock adapter work only as appropriate. A production Mode A fallback must be explicitly owner-approved.

**Catalog synchronization (proposed, not enabled; MEMORY D-13).** The owner may consider authorized public-data scraping, structured exports or documented APIs for catalog content. Until MEMORY records who authorized which hosts, paths and request rate, PRD section 4 and RULES section 1 apply unchanged and no request goes to FastMyTrip. Any approved sync runs server-side only, never touches authentication, customer records or private checkout systems, and labels synchronized catalog data separately from live availability and confirmed prices.

## 6. Frontend safeguards

- Public pages server-rendered or suitably pre-rendered/revalidated for SEO. Use client components only for interactive UI. Auth/admin/intent pages private and no-store.
- Use shared design tokens from DESIGN.md; one accessible implementation for each Button, Dialog, Calendar, Select, etc. Original Americco brand; use owned/licensed real travel photography. Do not misrepresent invented reviews, discounts, availability or prices.
- Semantic HTML, clear labels, visible keyboard focus, correct tab navigation, accessible error/status messaging, readable hierarchy and reduced-motion.
- Test at 320, 390, 768, 1024, 1440+ widths; avoid overflow and animation-induced scrolling lag. Optimize responsive images, reserve dimensions, lazy-load below fold and keep JS/motion minimal. No scroll hijacking or heavy effects on mobile.
- Always implement loading, empty, form validation, success and failure states where appropriate. Make handoff and pricing conditions explicit.
- Phase 3 motion and forms are the reusable standard: labelled controls in `features/form`, CSS motion that respects the nonce-only style policy, reduced motion, and no extra animation libraries. See DESIGN.md section 8.
- Phase 4 mounts one `TravelActionDock` from the root layout. Show Call and WhatsApp, but keep them inactive until verified Americco contacts exist. Do not invent telephone or WhatsApp links. Do not label the guided enquiry as AI, and do not present Travel support as live chat. Do not treat minimalism as removing colour or visual feedback. Keep distinctive colourful utility icons on the dock, each with its own hue.
- Phase 6 uses one shared marketing footer. Hide unverified social profiles, phones, WhatsApp, email and hours. Keep FastMyTrip branch countries distinct from Americco offices. Show the national flag beside each published branch country.
- Phase 7 shows labelled sample recognition marks until Americco affiliations are verified and logo use is authorized. Do not publish FastMyTrip marks as Americco accreditations, and do not name sample marks as real organisations.
- Phase 8 shows labelled sample payment marks until FastMyTrip payment methods are verified. Americco does not take customer payments. Do not add a payment gateway, and do not publish unverified Visa, Mastercard, RuPay, UPI or PayPal claims.

## 7. Backend and data safeguards

- Thin routers; validated Pydantic schemas; business logic in services; data access via parameterized ORM/query layer. Explicit response models and stable error codes/request IDs; no raw stack traces/secret payloads.
- Authorize all private resources and mutations server-side. Filter public reads to published/active entities. Bound pagination, payloads, external call duration and worker concurrency.
- PostgreSQL transactions and unique/FK constraints; UUID public IDs; UTC timestamps; money as integer minor units or exact decimal with currency, never floating point. Review migrations, use expand/contract for rollout, one controlled migration job.
- Redis cache-aside for public safe catalog; invalidate after commit, coordinate cache with Next/CDN; parent price freshness only within actual contract. No public caching of personal/auth/admin/intent/handoff data. Enforce shared atomic rate limits with trusted proxy config and safe outage behavior.
- Background jobs use minimal references, retry caps, deduplication and failure visibility. Use outbox when transaction/side-effect consistency is required.
- Protect against injection, XSS, CSRF, CORS misuse, IDOR, open redirects, SSRF, replay and insecure uploads. Security controls cannot be removed just to satisfy tests.

## 8. Security, privacy and authentication gates

- Collect minimum necessary personal information. No card/CVV, passport/ID documents, payment credentials or raw parent checkout payloads at MVP.
- TLS in transit, protected networks, encryption at rest, AES-256-GCM authenticated field encryption via vetted libraries with unique nonces and versioned KMS envelope key management for required sensitive data. Test rotation and recovery; no custom cryptography.
- Put secrets in approved environment-specific secret management. Use placeholders in .env.example; never commit .env, keys, private dumps or real user data. Server credentials never use NEXT_PUBLIC variables.
- Staff auth + MFA + RBAC from first admin exposure; deny by default, resource ownership checks, secure sessions, CSRF and restricted CORS. Later customer Google OIDC uses verified provider subject/state/nonce/audience and appropriate PKCE; no assumed cross-domain SSO. No insecure default login or shared passwords.
- Mask/redact PII and secrets in logs, traces, events, job payloads and errors. Audit privileged actions and restrict exports. Retention/deletion and notices require review.
- Use reviewed dependency versions, lockfiles, secret/dependency/image scanning and security headers. No high/critical release security blockers unresolved.

## 9. Verification and release

Run commands appropriate to changed code (use actual repo scripts, never invent passes). Minimum feature verification: lint/typecheck, relevant unit/integration tests, build, E2E/realistic mobile/a11y when applicable. For integration: mock contract first, then approved partner sandbox; no real charge or production load-test without permission. For data: verify migrations, access, encryption and restoration behavior. For security: validate negative tests.

CI checks must fail correctly. Production requires approved content/licences, working supported handoff, privacy/support disclosures, authorized staff security, cache/rate-limit behavior, backups/restore and rollback, legacy URL mapping, real DNS/TLS, monitoring and staged UAT. No production changes without explicit owner approval.

## 10. Session-end reporting template

```text
Task ID(s):
Objective and scope:
Status (NOT STARTED / IN PROGRESS / IMPLEMENTED / VERIFIED / PARTIAL / BLOCKED / FAILED / DEFERRED / NOT APPLICABLE):
Files changed:
Actual validation commands and results:
User-facing behavior verified:
Security/privacy/architecture notes:
Unverified behavior or failures:
Decisions approved / assumptions still pending:
Remaining blockers:
Handoff file updated:
Tracking files updated:
Recommended next action:
```

Do not record secrets, private customer data or raw sensitive partner payloads in project docs, reports or memory.

## 11. Sole-agent ownership

On 25 December 2026 the owner transferred the whole Americco Holidays project to Cursor. Cursor owns frontend, backend, database, admin, enquiries, FastMyTrip integration, chatbot, UI, security, testing and deployment work. Codex is no longer developing this project. Do not wait for Codex or hand work back to Codex.

**Assignment.** Continue from TASKS.md in priority order. Preserve the existing architecture and tech stack. Do not restart the project, discard uncommitted work, or delete branches or worktrees without owner approval. Read `docs/handoffs/codex.md` before changing files Codex last touched.

**Before editing:**

1. Identify the task ID and its current status in TASKS.md.
2. Check `git status`, the active branch and `git worktree list`.
3. List the files and modules the task affects.
4. Read `docs/handoffs/cursor.md` and the archived Codex handoff.
5. Confirm required API contracts, migrations and dependencies exist.

**Isolation.**

- Keep the primary checkout `C:\Projects\americco` on `main` for the owner.
- Continue implementation in `C:\Projects\americco-cursor` unless the owner names another worktree.
- Use one branch per task, named as in RULES section 3.
- Never switch branches, stash, reset, clean or overwrite uncommitted files on `main` or in the retained Codex worktree.
- The Cursor worktree uses Compose project `americco-cursor` with `WEB_PORT=3200` and `API_PORT=8100`. Reserve 3100 and 8000 for the primary checkout.
- Merges, pushes, commits and deployments require owner approval.

**Ask the owner before changing:**

- `/api/v1` schemas and `packages/contracts/api.d.ts`.
- `apps/api/alembic/versions/`, which must keep a single head, and database roles. Reserve the next revision number first.
- `package-lock.json` and `apps/api/uv.lock`.
- `compose.yaml`, `infra/` and `.github/workflows/`.
- Shared foundations: `apps/api/app/core/`, `apps/web/proxy.ts`, `apps/web/app/globals.css` and `apps/web/components/ui/`.
- Destructive migrations, architecture replacements, production deploys, real bookings or live FastMyTrip calls.

The 25 December 2026 ownership transfer authorized updates to AGENTS, TASKS, MEMORY and the handoff files. The 26 December 2026 tracking instruction authorizes ongoing updates to the tracking documents listed in section 2. Later shared-doc changes to PRD, ARCHITECTURE, RULES or DESIGN still need owner review unless the owner asks for them.

**Handoff file.** Cursor writes `docs/handoffs/cursor.md`. Keep `docs/handoffs/codex.md` as an archive. Record for every task:

- Task ID and description
- Active branch and worktree
- Status (NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, PARTIAL, BLOCKED, FAILED, DEFERRED or NOT APPLICABLE)
- Files being modified
- API or database dependencies
- Design and architectural decisions
- Actual verification commands and results
- Remaining blockers

Never record secrets, credentials, customer data or raw partner payloads there. Do not fabricate commercial package or booking data.

**Completion.** Run the checks in section 9 and RULES section 7 that apply to the change and inspect the final diff for unrelated edits. Test each milestone before proceeding. Report the task and status, files changed, implementation details, test commands and results, unresolved dependencies, documentation updates and the recommended next action.
