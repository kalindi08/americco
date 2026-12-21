# Americco Holidays — Engineering and AI Coding Rules

**Version:** 1.0 | **Date:** 22 December 2026 | **Status:** Project working rules, proposed  
This file is designed for developers and AI coding agents. Follow PRD.md, ARCHITECTURE.md, DESIGN.md, TASKS.md and MEMORY.md as one project contract.

## 1. Operating agreement

- Read all six project documents at the start of a new session. Review current Git status, repository structure, existing implementation and relevant task before editing.
- PRD.md controls product scope/acceptance; ARCHITECTURE.md controls technical boundaries; DESIGN.md controls UX; TASKS.md controls sequence/status; MEMORY.md records confirmed decisions and unresolved issues. RULES.md defines implementation discipline. If documents conflict, stop and resolve the conflict instead of guessing.
- Treat user-confirmed decisions as authoritative. Unconfirmed items remain proposals. Do not turn assumptions into facts. Seek approval for significant new requirements, destructive migration, payment changes, production/DNS or material cost.
- Work on one focused, testable task at a time; list anticipated files and tests for substantial changes. Do not introduce unrelated rewrites, change frameworks or reformat the entire repository.
- Do not fabricate integration access, completed tests, results, production status, screenshots, customer reviews, prices or booking confirmations.
- No production DNS edits, external bookings, charge/payment tests or deployment with real credentials without explicit authorization.
- Never call undocumented FastMyTrip endpoints, scrape checkout pages, bypass login or reverse-engineer reservation flows. Use approved links or a local mock until provided an authorized integration contract.
- Keep external service actions within approved sandbox. Don't send private real customer data to development, AI or external test tools.
- Use original Americco design and licensed/owned content. PayMyTravel serves as functional inspiration only.

## 2. Task execution protocol

1. Read relevant PRD requirement, task ID, design specs and existing code.
2. Verify current branch, files, dependencies, and existing tests; respect uncommitted user changes.
3. Implement smallest complete vertical slice, including error/empty/loading states and security rules.
4. Write or update tests; run targeted checks and later full checks appropriate to task.
5. Confirm actual behavior, ideally on desktop/mobile for UI; do not claim a check was run if unavailable.
6. Review diff for scope, leakage, regressions, unnecessary dependencies and accessibility.
7. Update TASKS.md progress only with evidence; append meaningful decisions/blockers to MEMORY.md (date, task, rationale, verification).
8. Report changed files, results, remaining risks and next task; don't hide unverified issues.

Status vocabulary: TODO, IN_PROGRESS, BLOCKED, REVIEW, DONE. DONE requires applicable acceptance tests and review; code generation alone is not completion. Do not silently mark integration complete from mocks or a successful redirect.

## 3. Git and repository hygiene

- Use a protected main branch; feature branches such as feat/BOOK-01-handoff or fix/WEB-01-mobile-nav. Small reviewable commits; conventional descriptive messages recommended.
- Do not reset, force-push, amend unrelated history, delete user files or overwrite uncommitted changes. Ask before destructive actions.
- Keep .env, secrets, actual credentials, private dumps, generated build output, node_modules and Python environments excluded.
- Commit package locks, migrations, source, meaningful tests and .env.example placeholder keys. Do not commit machine-specific absolute paths.
- Pin compatible supported runtime/library versions in project config, reconsider dependency additions, licenses and bundle cost. If an existing component suffices, use it.
- Avoid making every doc update a code rewrite. Only revise facts that changed.

## 4. Frontend standards

- Next.js App Router + TypeScript strict. Server components by default for public content; client components only for interactivity. Never expose secret config through client bundling, NEXT_PUBLIC or browser logs.
- Define typed API schemas from FastAPI OpenAPI and central API/error wrappers. No ad hoc duplicate request wrappers and no hardcoded production environment URLs in components.
- Single source of UI tokens in Tailwind/CSS variables. shadcn/Radix for accessible primitives; selected Animate UI, React Bits and vetted 21st.dev components as needed. No overlapping dialog/select/button systems.
- Use semantic HTML, heading hierarchy, labels, real buttons/links, keyboard navigation, focus rings, alt text, text-based status and aria-live feedback where appropriate.
- Use responsive images, aspect-ratio reservation, font optimization, lazy-load lower sections and avoid unnecessary global providers. Limit large animation bundles, scroll effects and repeated layout work. Respect reduced motion.
- Mobile-first layout; validate 320, 375/390, 768, 1024, 1440+ widths; test real low/modest-end Android. No horizontal overflow, buried CTA or scroll hijacking.
- Every screen has loading, empty, success/failure and validation states where relevant. Real conditions, dates and price basis shown. No fabricated reviews, fake scarcity or availability.

## 5. Backend standards

- FastAPI routers stay thin; services contain business logic; repository/data access separated as appropriate. Use Pydantic validation and explicit response models; never expose full ORM objects with private columns.
- Use Python typing, async for suitable I/O and no blocking work in async request path. External I/O uses bounded timeouts, controlled concurrency and retries only where safe/idempotent.
- Use one structured error schema: code, safe message, request_id (plus safe field errors when useful). Never return traceback, credentials or sensitive partner bodies.
- API is versioned /api/v1. Validate input, date ranges, service capability, file size/type, publication state, pagination, IDs and resource access on server.
- PostgreSQL via SQLAlchemy 2.x, parameterized queries, transactions, FK/unique constraints, UTC timestamps, fixed point amounts with currency. Avoid N+1 and unlimited reads.
- Only Alembic handles schema changes; provide migration and meaningful tests. No drop/reset DB commands on staging/prod. Compatible deploy and reviewed backup/recovery when migrations are risky.
- Redis cache-aside and atomic shared rate limiting. Cache public safe data only and invalidate after committed content changes. Do not cache private auth/admin/handoff/enquiry responses publicly. Fail closed/safely for security-critical dependency failures.
- Background jobs: minimal reference payloads, deduplication, retry cap, structured failure review/dead-letter path, visibility, and no sensitive data in logs. Use transactionally recorded outbox where lost side effects are unacceptable.

## 6. Mandatory security and privacy requirements

### Data and secrets
- Collect only necessary enquiry and handoff data. No payment card/CVV, passports, IDs or raw parent checkout details at M0.
- TLS, approved encryption at rest, AES-256-GCM AEAD for sensitive stored fields, unique nonce per key and KMS envelope key management with version/rotation/recovery. Use vetted library, not homemade crypto.
- Passwords, if ever needed, use tuned Argon2id hashing (not reversible encryption). Prefer managed identity.
- Keep secrets in approved secret store, scoped per service/environment; never in Git, screenshot, error, log, analytics, frontend bundles or raw URL parameters. Use placeholder .env.example; do not request secrets in chat.
- PII is private; mask where appropriate, avoid logging bodies and private queries, enforce reviewed retention/deletion. Restrict export and audit.

### Auth and access
- Staff MFA + RBAC required from first admin deployment, even with guest public booking. Validate every request's role and resource access.
- Sessions use Secure/HttpOnly cookies, appropriate SameSite, session rotation, expiry and revocation. Implement CSRF protection for cookie mutations; explicit CORS only where needed.
- Optional Google OIDC is M1: validated issuer/audience, state/nonce, exact redirect URI, stable provider subject, PKCE where appropriate; no automatic unsafe email linking or cross-domain cookie sharing.
- Deny by default. Hidden admin UI is not authorization. Tests must cover IDOR, role escalation and disabled account.
- Verify authenticated webhook signatures/credentials and replay protection per actual parent contract; browser callback is not proof of reservation.

### External links and data
- Use server-controlled route keys or exact parsed HTTPS origin/port/path allowlists for booking redirects; reject arbitrary destination, userinfo and ambiguous encodings.
- Do not carry PII, secret keys or long-lived reusable tokens in query strings. Use approved opaque short-lived references, no-store and restrictive referrer behavior for handoff.
- Treat parent response as untrusted until validated. Never show live price/booking confirmation from mock or stale unverified parent data.
- Secure outbound requests against SSRF; restrict approved origins, timeouts, unsafe redirects and untrusted URLs, including media imports.
- Sanitize rich text; validate file content/size/authorization; scan/quarantine untrusted uploads. Configure CSP and security headers without broad unsafe bypasses.
- Rate limits must be shared across replicas and safe under forwarded-header spoofing; don't remove security controls merely to make tests pass.

## 7. Testing gates

| Check | Required scope |
|---|---|
| Format/lint | Modified Python/TS/Markdown; resolve meaningful errors |
| Type check | Strict frontend and backend typed contracts |
| Unit | Business rules, validation, URL parsing, transitions, currency, encryption wrapper |
| Integration | Real test DB/Redis, migrations, RBAC, encryption, cache/limits, idempotency |
| E2E | Guest journey, enquiry, admin publish, review to approved destination, errors |
| Accessibility | Keyboard, focus, screen reader smoke, axe and reduced motion |
| Performance | Image/layout/bundle, slow mobile, expected load; parent mock or approved sandbox only |
| Security | Injection, XSS, CSRF, CORS, IDOR, open redirect, SSRF, secret leakage, replay if relevant |
| Operations | Build, health probes, backup/restore, rollback, monitoring |

Set consistent project scripts during INF-01 and document actual commands in README. Until scaffolding exists, commands/results are not assumed. Do not introduce fake passing tests, skip failures silently or mark TODOs DONE without verification.

## 8. Deployment and release

- Isolated prod/staging/dev credentials and data. No staging access to production DB by default.
- CI validates, scans, builds immutable artifacts, deploys staging and runs smoke tests; controlled migration then owner-approved production promotion.
- Preserve legacy content and URL mappings, email DNS and rollback path before cutover. Review privacy/support disclosures, authorized content, certs and backup recovery.
- Never disable TLS verification, WAF, auth or rate controls to work around integration errors.
- Monitor errors, p95, cache/DB pressure, parent failures, queue and backup. Security incident secrets are rotated through approved procedure; no sensitive incident details in public channel.
- No production release with unresolved critical/high findings or unverified required parent handoff. If only approved link mode exists, UX must explicitly say booking continues separately.

## 9. Definition of finished work

The code is scoped, maintainable, tested and reviewed; security/accessibility/mobile states accounted for; updated docs accurately reflect implementation; no unapproved assumptions, secrets or new blockers. Record exact tests/limitations and unresolved partner or owner decisions in MEMORY.md.

For Codex, create a short repository-root AGENTS.md entrypoint referencing these six files once the repo is initialized. RULES.md remains the detailed project rulebook; a filename alone does not guarantee automatic agent discovery.
