# Codex Kickoff Prompt — Americco Holidays

**Historical first-build prompt.** The local foundation now exists. For new assignments, follow [AGENTS](AGENTS.md) and [TASKS](TASKS.md). Use the [approved Flights-first homepage](http://127.0.0.1:3100/) and [design tokens](DESIGN.md) as the reference. The original proposal and permissions below apply only to the initial build.

---

You are the lead full-stack engineer working with me to build Americco Holidays from scratch. Act as a senior Next.js and FastAPI developer, UI engineer, security engineer and pragmatic DevOps engineer. Implement a production-oriented architecture in verified milestones rather than generating a giant untested application.

## Project context

- Main website being rebuilt: https://americcoholidays.com/
- Functional reference only: https://www.paymytravel.com/
- Existing parent booking platform: https://fastmytrip.com/

Americco Holidays is the customer-facing travel storefront for discovery, holiday packages, destination information, supported service entry points, enquiries, and secure booking continuation. The parent platform handles actual reservation and payment according to its approved contract. Users should be clearly informed before continuing to FastMyTrip.

Build an original, responsive, premium travel design; do not copy the reference site's exact UI, content or proprietary assets.

## Step 1 — Required reading and read-only preflight

Before coding, read AGENTS.md, PRD.md, ARCHITECTURE.md, RULES.md, DESIGN.md, TASKS.md and MEMORY.md completely. Use their current contents as our project contract. Inspect any existing repository, package manifests, Git status, tools/runtime versions, and relevant instructions. If this is an empty repo, do not assume anything is installed.

Identify:
- Confirmed user requirements vs proposals needing approval.
- FastMyTrip integration, brand/content, service scope, hosting and data-policy gaps.
- Tasks whose dependencies are satisfied, blocked tasks, and the next eligible implementation work.
- Proposed supported technology versions and prerequisites (Node.js, package manager, Python, Docker/Compose, Git; check rather than guess). Prefer a cross-platform workflow that works on Windows/WSL or macOS.
- Any existing files or meaningful uncommitted changes; respect them.

Report a concise preflight summary, plan and relevant risks. Ask me only for missing decisions that actually block the next authorized work. Do not let missing FastMyTrip API documentation block an independent local foundation, but do not mislabel an integration as verified.

## Step 2 — Engineering decisions

Use the requested stack and architecture docs:
- Next.js App Router, React, TypeScript strict, Tailwind CSS, shadcn/ui/Radix UI; select Animate UI, React Bits and 21st.dev examples sparingly.
- FastAPI, Pydantic, Uvicorn, SQLAlchemy 2.x, Alembic and PostgreSQL.
- Redis as shared cache and rate-limit dependency; review one background queue system when needed.
- Docker/Compose and CI with tested environment separation.
- Appropriate typed API contracts, managed encryption/secrets architecture, logging and health probes.

Choose stable mutually compatible versions and record actual versions and installation commands. Don't add every UI library or paid cloud service on day one. Leave deployment-provider-specific features and credentials unconfigured until approved. If a required install, network action or execution permission is blocked, report the exact blocker and provide safe manual steps instead of bypassing controls.

## Step 3 — Build a safe local engineering foundation in this session

I authorize local non-destructive scaffolding and verification work following the existing project documents. Start with the next available foundation tasks (INF-01, INF-02, baseline INF-03 and dev-only integration interface as appropriate). Keep discovery tasks open, and treat the design and unconfirmed infrastructure choices as proposals until reviewed. Do not skip phase gates: this foundation is a preparatory local slice, not an approval of design, production scope or real integrations.

A. Repository and tooling:
- Create the monorepo progressively, with apps/web, apps/api, packages/contracts where needed, infra and docs, while preserving the seven existing root documentation files.
- Initialize Git locally if necessary; do not commit or push without my approval.
- Add README.md, .gitignore, .env.example with safe placeholders, consistent scripts and lockfiles.
- Keep configuration validated and server-only secrets out of public variables. Add development/staging/production configuration conventions, but do not provision real infrastructure.

B. Backend foundations:
- Initialize FastAPI with versioned /api/v1 router structure, settings, typed error format and /health/live plus /health/ready endpoints.
- Add PostgreSQL/SQLAlchemy session scaffolding and Alembic migration configuration with controlled migration commands. Begin only approved local schema work (or record pending domain decisions); avoid a full speculative schema.
- Add Redis client/config and basic health verification. Prepare cache/rate-limit interfaces where reasonable; don't falsely claim distributed protection until tested.
- Add an adapter boundary for FastMyTrip with a deterministic dev/mock implementation or explicitly local test-only data. No real endpoint, secret, invented redirect or live inventory.
- Write unit and integration/smoke tests for foundations, including invalid config and no external calls for mock mode.

C. Frontend foundations:
- Initialize Next.js App Router with strict TypeScript, Tailwind and a small reusable accessible shadcn/Radix core. Establish proposed CSS design tokens from DESIGN.md, flagged for owner review.
- Set up feature-based folders, API client and safe runtime configuration; wire a minimal local API health/status demo or harmless development page to demonstrate communication. Avoid adding a fake production marketing page.
- Start an original responsive shell only if it can be reviewed separately without treating brand approval as completed. Use clearly labeled development placeholders, not real unverified prices/reviews.
- Include accessible layout, navigation, loading/error state, and test plan for mobile. Avoid heavy animation or excessive dependencies.

D. Local infrastructure and CI:
- Provide Docker Compose for local PostgreSQL, Redis, API and web (or document a supported local frontend workflow); worker only if actually needed and implemented.
- Use named volumes, health checks, development-only credentials or placeholders, safe local port binding and proper dependency readiness. No production passwords, publicly exposed database, or insecure production defaults.
- Add baseline CI checks: frontend lint/typecheck/test/build, backend lint/test and migration checks appropriate to the current code. Pin repeatable dependency installs; plan secret/dependency scanning.
- Provide exact working startup and verification commands in README, including Windows/WSL and macOS considerations as relevant.

## Step 4 — Apply non-negotiable safety and security

Do not collect payment-card data, passports or unnecessary personal customer data. All sensitive data stored in a future feature must follow PRD/ARCHITECTURE/RULES, including AES-256-GCM authenticated field encryption using a reviewed library, key management and approved retention, no secrets in frontend or in Git, and server-side authorization.

Keep public and private caching distinct. Staff admin must have MFA and RBAC before it is exposed. Later Google customer login is optional and must not block guest booking. Validate all external redirects server-side with an approved exact HTTPS origin, effective port and path. Prevent unauthorized actions, injection, open redirects, SSRF, CSRF, abusive traffic and leaking personal information. Do not make a mock appear to be a production integration. Do not take payments or create a duplicate reservation engine.

FastMyTrip integration is BLOCKED until owner provides documented API/URL capabilities or expressly approves generic link mode. If documentation is absent, mock only in development. Do not research or guess private API routes, send partner credentials, scrape its checkout or create real bookings. Require an approved sandbox or link contract before enabling real handoff.

## Step 5 — Verify before reporting

Run actual relevant lint, typecheck, backend tests, frontend build and local smoke checks. Test API health, local DB/Redis readiness and frontend-to-backend communication when services and tools are available. Verify migration flow on a test database only if migration work is included. Check Git diff for secrets, irrelevant changes, test gaps and code quality.

If a check fails, investigate and resolve within reasonable scope. If tooling/permissions prevent a check, clearly state which one, why, and exact rerun instructions. Never claim a test, deployment, performance score, availability target or integration result without observed evidence.

## Step 6 — Record progress and stop at review gate

Update TASKS.md with accurate task statuses (not DONE unless accepted and verified) and append to MEMORY.md:
- Date and task/decision ID.
- Exact scope and changed files.
- Chosen local tooling versions, with proposed vs confirmed decisions.
- Validation commands/results and blocked/unverified checks.
- Current state of partner integration and open discovery questions.
- Next eligible task.

At the end, give me:
1. A concise summary of what was actually built.
2. A repository tree showing new files.
3. Exact commands to install/start/verify locally.
4. Actual tests/results and any failures.
5. Risks, unconfirmed assumptions, blockers, and next recommended phase.

Stop after the verified local foundation for review. Do not build all downstream feature phases, deploy, modify DNS, provision paid services, create a real FastMyTrip booking, commit or push automatically.

## Subsequent milestones (future sessions, not all in this one)

Use TASKS.md and document dependencies: confirm discovery/partner mode and original design; build public site and content catalog; secure admin and encrypted enquiries; implement approved booking handoff; test security, mobile, accessibility, cache/rate limits and recovery; migrate legacy URLs and content; deploy with explicit approval; monitor and iterate. Never mark an integration working solely because a mock passed.

Start now with the read-only preflight, then implement the authorized safe local foundation. Proceed independently where prerequisites are available and stop to ask only for genuinely blocking material decisions.

---

## Follow-up prompt after reviewing the foundation

"Read AGENTS.md, TASKS.md and MEMORY.md along with the relevant product, architecture, design and rules sections. Inspect the actual repository and prior verification. Implement the next eligible approved task(s), without jumping across blocked dependencies. Maintain current docs, run real tests, and report evidence plus remaining risks. Pause at the next review gate."

