# AGENTS.md — Americco Holidays

> Repository-level instructions for Codex and other coding agents. Apply to all files in this repository unless a more specific, compatible instruction applies. Do not treat this document as evidence that a proposed design or external integration has been approved.

## 1. Project mission and scope

Rebuild **americcoholidays.com** from scratch as an original, premium travel discovery and booking storefront. **fastmytrip.com** is the existing parent booking platform; use PayMyTravel (https://www.paymytravel.com/) for functional inspiration, not as a visual template or source of proprietary assets. The storefront owns local content, enquiries and approved booking handoffs. FastMyTrip owns final reservation/payment in the proposed scope; actual operator responsibilities must be verified before launch.

Guest-first MVP; prioritize curated holiday and destination discovery, approved travel services, transparent package details, enquiries, secure partner handoff and a protected admin CMS. Staff MFA and RBAC are mandatory at MVP. Optional customer Google OIDC is deferred. Do not duplicate the booking engine or build a payment gateway without separately approved scope.

**Current state:** local foundation and [approved Flights-first homepage](DESIGN.md) on [port 3100](http://127.0.0.1:3100/). Flights is an in-memory planner, Holidays uses samples and `/foundation` checks the local API. See [TASKS](TASKS.md), [MEMORY](MEMORY.md) and current Git history before work. Homepage approval does not enable partner access or production deployment.

## 2. Required repository context

Read these documents in `docs/` at the beginning of a development session, using their current contents rather than stale summaries:

| File | Authority |
|---|---|
| PRD.md | Product goals, scope, requirements, acceptance and launch gates |
| ARCHITECTURE.md | Implementation boundaries, topology, data, APIs and integration modes |
| RULES.md | Detailed mandatory engineering, privacy and security rules |
| DESIGN.md | Approved homepage, palette and typography; proposed routes, UX states and accessibility |
| TASKS.md | Task IDs, dependencies, phase gates, status and acceptance evidence |
| MEMORY.md | Confirmed user facts, approved vs proposed decisions, unresolved blockers and session handoff |
| FOUNDATION.md | Current trust boundaries and the gates before customer or staff features |
| handoffs/codex.md, handoffs/cursor.md | Each agent's active tasks, files in progress and proposed shared-doc changes (section 11) |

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

1. **Orient:** inspect repository root, Git status, existing source, lockfiles, applicable instructions, environment/runtime availability and docs. Preserve user changes; never assume a clean or blank repo.
2. **Plan:** work on the task the owner assigned (section 11). Use TASKS.md for its dependencies and acceptance criteria, then identify files, migration/security risks and proposed checks. Ask only when a missing material decision blocks the task. If an external dependency is blocked, mark it honestly and propose an independent authorized task to the owner instead of starting it or inventing answers.
3. **Implement:** make the smallest complete vertical slice of the approved scope. Avoid unrelated refactors, dependency bloat, alternate frameworks or fake placeholders deployed to customers.
4. **Verify:** run relevant actual commands and record outcomes, including failure and unavailable tooling. Test normal, empty, unauthorized, invalid, boundary and outage paths. Inspect diff and user-facing mobile/accessibility behavior where relevant.
5. **Document:** record evidence, decisions and blockers in your own handoff file first. Integrate them into TASKS.md (status only from observed evidence) and MEMORY.md after owner review. Update controlling specs if a change is approved. README must accurately describe setup/test commands.
6. **Handoff:** summarize work, changed files, tests, limitations, security/data considerations, remaining blockers and next eligible task. Stop at requested review/phase gate instead of deploying or broadening scope.

Status vocabulary: TODO, IN_PROGRESS, BLOCKED, REVIEW, DONE. A mock, plan, screenshot or generated code alone is not proof of integration or feature completion.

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
Status (TODO / IN_PROGRESS / BLOCKED / REVIEW / DONE):
Files changed:
Actual validation commands and results:
User-facing behavior verified:
Security/privacy/architecture notes:
Unverified behavior or failures:
Decisions approved / assumptions still pending:
Potential conflicts with the other agent:
Handoff file updated:
TASKS.md and MEMORY.md updates (made or proposed):
Recommended next action:
```

Do not record secrets, private customer data or raw sensitive partner payloads in project docs, reports or memory.

## 11. Multi-agent collaboration

Codex and Cursor both work on this repository. Neither owns a layer: either may be assigned frontend, backend, data, integration, security, infrastructure or testing work, and one assignment may span several layers.

**Assignment.** Work only on tasks the owner explicitly assigns. Never claim a task the other agent is developing. When finished or blocked, propose the next task and wait. When ownership changes, read the previous agent's handoff entry and diff before continuing, and do not assume that work is absent, complete or correct.

**Before editing:**

1. Identify the task ID and its current status in TASKS.md.
2. Check `git status`, the active branch and `git worktree list`.
3. List the files and modules the task affects.
4. Read the other agent's handoff file and compare its files in progress with yours.
5. Confirm required API contracts, migrations and dependencies exist.

**Isolation.**

- Use one branch per task, named as in RULES section 3 (for example `feat/LEAD-01-enquiry-api`), and one worktree per agent. Keep the primary checkout on `main` for the owner.
- Never switch branches, stash, reset, clean or overwrite uncommitted files in a working tree another agent may be using.
- Each worktree needs its own dependency install, `.local/` secrets (`python infra/init_local.py`) and Compose project, for example `docker compose -p americco-cursor` with its own `WEB_PORT` and `API_PORT`. Reserve 3100 and 8000 for the primary checkout; see [CONTRIBUTING](../CONTRIBUTING.md#branches-and-worktrees).
- Merges, pushes and commits to `main` require owner approval. Never resolve a conflict by deleting the other agent's functionality.

**Coordinate with the owner before changing:**

- `/api/v1` schemas and `packages/contracts/api.d.ts`.
- `apps/api/alembic/versions/`, which must keep a single head, and database roles. Reserve the next revision number first.
- `package-lock.json` and `apps/api/uv.lock`.
- `compose.yaml`, `infra/` and `.github/workflows/`.
- Shared foundations: `apps/api/app/core/`, `apps/web/proxy.ts`, `apps/web/app/globals.css` and `apps/web/components/ui/`.
- AGENTS.md, this file, PRD, ARCHITECTURE, RULES, DESIGN, TASKS and MEMORY.

Do not perform unrelated refactoring, dependency upgrades, migrations or architecture changes outside the assigned scope.

**Handoff files.** Codex writes only `docs/handoffs/codex.md` and Cursor writes only `docs/handoffs/cursor.md`. Both agents read both files. Record for every assigned task:

- Task ID and description
- Agent responsible
- Active branch and worktree
- Status (TODO, IN_PROGRESS, BLOCKED, REVIEW or DONE)
- Files being modified
- API or database dependencies
- Design and architectural decisions
- Actual verification commands and results
- Remaining blockers
- Work requiring coordination

Draft proposed TASKS.md and MEMORY.md entries in the handoff file and integrate them after owner review. Never record secrets, credentials, customer data or raw partner payloads there.

**Completion.** Run the checks in section 9 and RULES section 7 that apply to the change and inspect the final diff for unrelated edits. Report the task and status, files changed, implementation details, test commands and results, potential conflicts with the other agent, unresolved dependencies, documentation and handoff updates, and the recommended next action. Then stop and wait for the next assignment.
