# Americco Holidays — Technical Architecture

**Version:** 1.0 | **Date:** 22 December 2026 | **Status:** Proposed for approval  
**Companion files:** [PRD.md](PRD.md), [RULES.md](RULES.md), [DESIGN.md](DESIGN.md), [TASKS.md](TASKS.md), [MEMORY.md](MEMORY.md)

This is the engineering blueprint for rebuilding americcoholidays.com. It refines the PRD without expanding approved scope. FastMyTrip is the existing parent booking platform. Its API, supported checkout URLs and callback contracts are not yet verified. No live integration or infrastructure exists as a result of this document.

## 1. Architecture decisions

| Decision | Proposed choice | Rationale |
|---|---|---|
| Application style | Modular monolith, separate web/API and worker processes | Lower complexity and clear module boundaries |
| Frontend | Next.js App Router + TypeScript strict | Server rendering, SEO, responsive public experience |
| Backend | FastAPI + Pydantic + Uvicorn | Typed REST API, OpenAPI, integration orchestration |
| Persistence | PostgreSQL + SQLAlchemy 2.x + Alembic | Relational constraints, migration tracking |
| Cache and rate limiting | Shared Redis | Consistent across replicas |
| Assets | S3-compatible object storage or Cloudinary | Keep photographs out of database and app disks |
| Queue | One chosen Redis-backed job system, e.g. Dramatiq or RQ | Durable background processing with retry controls |
| Security | Managed secrets/KMS, TLS, field-level AES-256-GCM, RBAC | Minimize sensitive data and protect necessary data |
| Deployment | Managed hosting preferred; VPS alternative | Cost/availability tradeoff still open |
| Identity | Staff MFA required at M0; optional Google OIDC at M1 | Guest-first booking, protected administration |
| Partner | Dedicated FastMyTrip adapter with capability modes | Prevent coupling to undocumented APIs |

Use stable supported versions and lock them at project initialization; do not infer compatibility between arbitrary current releases. No provider or paid hosting plan is approved yet.

## 2. Production topology

```mermaid
flowchart TD
  B[Customer or staff browser] --> E[DNS / CDN / WAF / TLS]
  E --> W[Next.js public and admin UI]
  E --> I[API ingress / health-aware load balancer]
  W -->|Server-rendered reads| I
  I --> A[Stateless FastAPI replicas]
  A --> P[(Private PostgreSQL)]
  A --> R[(Private Redis)]
  A --> K[Secrets and KMS]
  A --> O[Object storage]
  A --> Q[Queue]
  Q --> J[Background workers]
  J --> M[Transactional email]
  A -->|Only documented server API| F[FastMyTrip API if available]
  A -. Approved destination .-> B
  B -->|Booking continues| FT[FastMyTrip website]
  FT -. Verified callback if supported .-> I
```

- Browser-facing app uses the canonical Americco origin. Prefer same-origin /api/v1 through host routing/ingress; evaluate supported proxy configurations at deployment. Never expose internal DB, cache or signing secrets.
- Next.js server components fetch public read models, cache appropriately and deliver HTML. Interactive search, forms, calendars and motion use client components only as needed.
- FastAPI owns validation, authorization and data changes. Next.js is a presentation layer, not a second conflicting business backend.
- Private network connects API/worker to database/cache where infrastructure supports it. Ingress terminates TLS; backend links use protected networks and TLS where required.
- A managed load balancer distributes requests only to healthy replicas. One VPS with Nginx is a reverse proxy, not high availability; scaling and redundancy require multiple failure domains and resilient data services.
- PostgreSQL is authoritative for local catalog, content, enquiries and handoff state. FastMyTrip remains authoritative for reservations and payments.

## 3. Repository structure

```text
americco-holidays/
  PRD.md
  ARCHITECTURE.md
  RULES.md
  DESIGN.md
  TASKS.md
  MEMORY.md
  AGENTS.md                    # optional generated entrypoint referencing rules
  README.md
  .env.example
  .github/workflows/
  compose.yaml
  apps/
    web/
      app/
        (public)/
        (admin)/
        booking/
      components/
        ui/
        shared/
      features/
        destinations/
        holidays/
        services/
        enquiries/
        booking/
        admin/
      lib/
        api/
        validation/
        analytics/
      styles/
      public/
      tests/
    api/
      app/
        main.py
        core/                   # configuration, logging, auth, encryption
        api/v1/                 # routers and public contracts
        modules/
          catalog/
          destinations/
          content/
          enquiries/
          booking_handoff/
          partner/
          auth/
          admin/
          audit/
        db/                     # ORM models, sessions, repository utilities
        integrations/           # FastMyTrip, secrets, mail, media
        workers/
      alembic/
      tests/
  packages/contracts/           # generated TypeScript API types
  infra/
    docker/
    nginx/                      # if self-hosted
    terraform/                  # if approved
  docs/
    adr/                        # architecture decision records
    threat-model.md
    runbooks/
    migration-map.csv
```

Use feature boundaries. Each backend module keeps schemas, service logic and repository functions together when appropriate. Route handlers coordinate dependencies and service calls rather than contain core logic. Avoid circular imports and cross-module raw DB access. Keep test contracts near code and generated client types synchronized with OpenAPI.

## 4. Frontend architecture

**Current local implementation (UX-03 / INF-02).** The primary Next.js preview is [http://127.0.0.1:3100/](http://127.0.0.1:3100/). Compose forwards loopback port 3100 to the web container's internal port 3000. FastAPI stays on loopback port 8000. The development `/foundation` route checks the API server-side; it is not a second storefront.

The server renders the [approved homepage](DESIGN.md) and supplies the initial calendar day. `apps/web/features/home` keeps the Flights and Holidays drafts, local validation, sample filters, deck selection and Saved list in React state. The two tabs share one page. No trip data goes into URLs, persistent storage, API calls or partner requests. Production catalog search and booking review below are separate requirements.

**Flight discovery milestone 1 (WEB-05, review).** `/flights` is a separate dynamic route with a capability-driven one-way and return form, an accessible airport combobox and shared date and traveller fields. A same-origin server action sends validated criteria to FastAPI through `lib/api/client.ts` and returns a display-only projection of one synthetic offer. Criteria stay out of URLs and storage. See [flight discovery](FLIGHT-DISCOVERY.md).

- App Router route groups separate public and protected layouts. Public catalog, destination and blog pages render server-side or pre-render/revalidate when supported. Admin and booking routes are dynamic/private.
- Feature modules own search filters, cards, review widgets, forms and domain UI. Shared UI components wrap accessible primitives with project tokens.
- State: URL query parameters for public search/filter criteria; component state for transient UI; server state from typed API. Add TanStack Query only if repeated client-side server-state needs justify it; do not create unnecessary global store.
- Forms: React Hook Form/Zod where useful for UX; FastAPI/Pydantic remain authoritative. Never duplicate booking decisions in JavaScript.
- Device performance: responsive optimized images, local/optimized fonts, lazy loading below the fold, limited motion. Respect reduced motion. No heavy animation in critical search.
- Handle loading, empty, validation, upstream failure, timeout, expired quote and error boundary states consistently. Hide unsupported booking services rather than create dead-end pages.

## 5. Backend modules and contracts

| Module | Responsibilities |
|---|---|
| catalog / destinations | Published package content, destination filters, itinerary and valid offer read models |
| content | Draft/publish, SEO metadata, media associations, content moderation |
| enquiries | Input validation, encryption, retention, agent assignment and background notifications |
| newsletter | Consented holiday-update subscriptions, sealed email, duplicate handling and unsubscribe |
| affiliations | Verified recognition marks; public reads hide drafts, expired rows, evidence and FastMyTrip entities. The footer shows labelled sample marks until a verified Americco record exists. |
| payments | Informational FastMyTrip payment marks from local configuration. No gateway, card data or checkout. The footer shows labelled sample marks until a verified method exists. |
| booking_handoff | Local intent lifecycle, idempotency, review, expiry, safe redirect |
| partner | FastMyTrip capability resolution and approved link/API adapter |
| auth | Staff identity, session/role enforcement; optional customer OIDC later |
| admin | Privileged content and enquiry APIs; no arbitrary external URL editor |
| audit | Redacted privileged/security events |
| integrations / workers | Private media upload, key operations, mail, optional webhook/reconciliation jobs |

API conventions:

- Versioned /api/v1; JSON with explicit schemas and sanitized error envelope.
- Resource-level authorization before read/write; public endpoints filter published/supported state.
- Paginate/bound list requests; normalize/filter query parameters; stable sort and IDs.
- Use HTTP status codes and request correlation IDs. Do not expose stack traces.
- Use idempotency keys on handoff creation/issuance with uniqueness and transaction semantics.
- Expose /health/live and /health/ready without secrets; readiness should reflect required dependencies.
- Generate and check OpenAPI contract in CI; mock parent adapter in automated tests.

### API surface

| Method | Path | Notes |
|---|---|---|
| GET | /api/v1/destinations/regions, /categories, /countries, /countries/{country}, /countries/{country}/cities/{city}, .../attractions/{attraction}, /search, /featured | Implemented (GEO-01); published content only, see [DESTINATIONS](DESTINATIONS.md) |
| GET | /api/v1/offices | Implemented (GEO-01); FastMyTrip branch countries |
| GET | /api/v1/packages, /api/v1/packages/{slug} | Published catalogue only. Filters include `country`, `category`, `q`, `featured`, `sort`, duration and price. A package may belong to several categories. `featured` is an editorial flag. Responses include `featured` on each summary and `priced` on the page. Drafts stay unpublished. Public collection pages are `/packages/{israel,trending,india,international,pilgrimage}`. |
| GET | /api/v1/services, /api/v1/offers, /api/v1/blog | Enabled/valid/published entries |
| GET | /api/v1/flights/capabilities, /api/v1/airports/search | Implemented; development provider only, otherwise disabled |
| POST | /api/v1/flights/preview | Implemented; stateless synthetic example; the only accepted request body (≤ 2048 bytes JSON) |
| POST | /api/v1/enquiries | Spam controls, encrypted persist, job enqueue. Holiday kinds include `callback` for the travel dock. |
| POST | /api/v1/newsletter, /api/v1/newsletter/unsubscribe | Consented newsletter subscribe and token unsubscribe. Gated on `ENQUIRIES`. No mail is sent until a provider is configured. |
| GET | /api/v1/affiliations | Published, verified, logo-authorized and unexpired Americco marks only. Evidence references stay on the staff API. Logo files are served from `/affiliations/` after authorization. |
| POST | /api/v1/booking-intents | Create an intent, not a reservation |
| GET | /api/v1/booking-intents/{id} | Owner/session-authorized review (no-store) |
| POST | /api/v1/booking-intents/{id}/handoff | Revalidate and issue approved redirect |
| POST | /api/v1/webhooks/fastmytrip | Conditional on verified partner contract |
| GET/POST/PATCH | /api/v1/admin/... | Staff RBAC and audit |

## 6. Database and consistency

```mermaid
erDiagram
  COUNTRIES ||--o{ CITIES : contains
  CITIES ||--o{ ATTRACTIONS : contains
  COUNTRIES ||--o{ PACKAGES : contains
  PACKAGES ||--o{ ITINERARY_DAYS : includes
  PACKAGES ||--o{ PACKAGE_MEDIA : displays
  MEDIA_ASSETS ||--o{ PACKAGE_MEDIA : links
  SERVICES ||--o{ BOOKING_INTENTS : selected
  PACKAGES o|--o{ BOOKING_INTENTS : optional_selection
  SERVICES ||--o{ PARTNER_ITEM_MAPPINGS : maps
  PACKAGES o|--o{ PARTNER_ITEM_MAPPINGS : optional_mapping
  BOOKING_INTENTS ||--o{ PARTNER_EVENTS : receives
  SERVICES ||--o{ ENQUIRIES : relates
  STAFF_USERS o|--o{ ENQUIRIES : assigned
  STAFF_USERS o|--o{ AUDIT_EVENTS : acts
```

See PRD.md section 11 for proposed columns. Model blog_posts, offers, roles, outbox/jobs and optional customer_users separately. UUID public IDs; stable unique slugs; foreign keys; explicit publication and expiry state; UTC timestamptz; fixed point money with currency and price basis. Index slug/status, destination/package associations, retention deadline and event/idempotency uniqueness after reviewing query plans.

- Use PostgreSQL transactions for intent creation, deduplication, publish and state transitions. Prefer a transactionally recorded outbox for side effects that must not be lost; consumers deduplicate.
- Use bounded connection pools; calculate total per-replica pool size against database limits and leave capacity for workers/migration.
- Alembic migrations are reviewed and executed as one controlled deployment job. Use expand/contract changes for rolling deploys; do not destroy fields while old code needs them. No auto-migration from each startup.
- Sensitive fields: store versioned authenticated ciphertext and associated key metadata. Keep encryption keys in approved KMS. Where lookup is genuinely necessary, separately keyed HMAC blind index requires privacy review.
- Minimum retention and deletion processes per approved policy. Do not store customer payment cards, passports or raw FastMyTrip checkout payloads.

## 7. FastMyTrip integration boundary

**Most important dependency:** actual owner-provided documentation and staging access. Implement a provider interface with capability discovery (configured, not guessed), search only when supported, quote validation, handoff generation and optional verified event processing. The flight `FlightProvider` protocol and development provider live in `apps/api/app/flights`; see [flight discovery](FLIGHT-DISCOVERY.md#2-provider-capabilities). Mock and link-only implementations do not imply access to live inventory.

| Mode | Supported contract | Behavior |
|---|---|---|
| A | Approved destination link | User may re-enter criteria; disclose; no invented integration |
| B | Documented deep link | Pass validated non-sensitive allowed fields only |
| C | Authenticated checkout session | Backend receives opaque session reference/approved URL; preferred if available |
| D | Documented inventory + session + status | Display appropriately fresh data, revalidate, reconcile verified parent statuses |

### Handoff sequence (Mode C, conditional)

```mermaid
sequenceDiagram
  participant U as Browser
  participant A as Americco API
  participant D as PostgreSQL
  participant F as FastMyTrip (if API available)
  U->>A: Create/review intent
  A->>D: Persist local intent
  U->>A: Continue, with idempotency key
  A->>D: Validate ownership and state
  A->>F: Request validated session
  F-->>A: Session and approved redirect
  A->>A: Validate exact HTTPS origin/path
  A->>D: Record handoff issued
  A-->>U: Approved destination
  U->>F: Navigate to booking
  Note over F: Parent owns reservation/payment
  F-->>A: Authenticated event (if supported)
  A->>D: Dedupe and record verified status
```

State: created → validated → handoff_issued or expired / failed. Parent status begins unknown; never infer confirmed from redirect or browser return. On price changes show new terms for consent. On parent timeout use safe retry with idempotency where supported; avoid duplicate session creation; show retry or approved enquiry.

Use exact canonical origin, HTTPS, approved effective port and allowed path. Avoid arbitrary URL arguments, PII in URLs, reusable sensitive tokens; no-store and restrictive referrer policy on private handoff responses. Parent credentials server-only. Authenticated webhook verification, event freshness/deduplication and status checks required if the contract supports them. Never reverse-engineer undocumented payment/checkout endpoints.

## 8. Caching, traffic and reliability

| Layer | Policy |
|---|---|
| CDN | Versioned public media/assets; no private response caching |
| Next.js | Public HTML/data revalidation, coordinated invalidation after publish |
| Redis cache | Normalized public read keys, schema/locale/currency dependent; initial catalog TTL 5–15 min |
| Live prices | Cache only within explicit parent freshness contract; revalidate before continuation |
| Private routes | no-store for enquiries, intent, auth/admin and customer-specific responses |

Cache-aside: fetch on miss, bound concurrency, invalidate after committed update, jitter expiry and protect against stampedes. Avoid storing PII in public cache or keys.

Two-layer rate controls (edge and atomic distributed Redis) with bounded retries. Initial limits: public reads 120/min per IP; search 20/min per session + IP; enquiries 5/15 min; newsletter 10/15 min; handoff 10/min per session + IP; tune after traffic. Honor Retry-After, prevent forwarded-IP spoofing and measure NAT false positives. Fail safely if security-dependent Redis unavailable.

Timeouts, circuit breaker, bounded exponential backoff only for safe/idempotent calls; queue jobs have retry cap, dead-letter or failed-job review. Parent outages degrade to clear messaging or approved enquiry.

Proposed measurable targets: p95 cached reads ≤ 300 ms, uncached local reads ≤ 800 ms under agreed load; field LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1; 99.9% storefront target if selected hosting supports it. Parent measurements separate.

## 9. Security trust model

- Trust boundaries: public browser ↔ edge/API; staff ↔ admin; API ↔ DB/Redis/KMS; API ↔ FastMyTrip; worker ↔ external services.
- Browser is untrusted. Every private API verifies authenticated owner/role and validates payload. Admin MFA at M0. Local customer accounts and SSO deferred; Google OIDC does not imply parent login.
- TLS in transit; encrypted data volumes/backups; AES-256-GCM application-level encryption for necessary PII via vetted libraries and unique nonces, KMS envelope protection, versioned keys and tested rotation.
- Scope credentials by environment and service. Use workload identity/secret manager where supported. Never expose server secrets via NEXT_PUBLIC variables.
- Secure HttpOnly cookies, session renewal/revocation, CSRF protection for cookie mutations, approved origins, CSP/security headers, sanitized content and media upload validation.
- Prevent IDOR, injection, malicious redirect, SSRF and token leaks. Avoid accepting remote image URLs or arbitrary callback paths; outbound destinations restricted.
- Log request ID, endpoint, timing and generic error category; never names, phones, emails, secrets, query tokens or unredacted request bodies. Audit privileged actions.
- Privacy counsel and owner approve data processing/retention, disclosures, partner responsibilities and rights workflow before launch.

See RULES.md for enforceable engineering guardrails and PRD.md section 14 for security scope. Technical references are listed in PRD.md; implementation must review current official docs for pinned versions.

## 10. Environments and configuration

Local Compose: web, api, PostgreSQL, Redis, worker; mock FastMyTrip; sample non-PII seed. Staging uses isolated credentials and sanitized test data, protected/noindex. Production uses separate secrets, DB, Redis and buckets, private access, real domain and approval gates.

Illustrative environment contract (names to finalize; .env.example values empty/placeholders):

| Key | Scope |
|---|---|
| APP_ENV, APP_ORIGIN, API_BASE_URL | Environment routing |
| DATABASE_URL, REDIS_URL | Server/worker only |
| SESSION_SECRET / STAFF_OIDC_* | Server only; provider-specific keys chosen later |
| KMS_KEY_ID, KMS_REGION | Server only; no plaintext key in config |
| FASTMYTRIP_MODE, FASTMYTRIP_ALLOWED_ORIGINS | Server-only approved integration settings |
| FASTMYTRIP_API_BASE_URL, FASTMYTRIP_API_CREDENTIAL | Only when documented |
| MEDIA_BUCKET, MEDIA_REGION, MEDIA_ENDPOINT | Asset backend config |
| EMAIL_PROVIDER_* | Worker/server only |
| OTEL_EXPORTER_* | Observability; avoid user data |

Startup validates config and fails clearly rather than silently replacing missing prod secrets with insecure defaults.

## 11. Delivery and operating model

- Protected main branch, PR checks, immutable builds, CI scans, staging deploy/UAT, reviewed migration, production approval and smoke tests. No production or DNS changes until owner approves.
- Managed Next.js + API containers + managed Postgres/Redis/object storage is the recommended starting option, subject to cost/network review. VPS alternative uses Docker behind Nginx/Caddy, external backups, firewall and patching; single-host limitations disclosed. HA requires multiple compute/data failure domains.
- Dashboard: 5xx, p95, cache hit, latency by dependency, DB connections, queue backlog, handoff issue/failure, expiry, uptime and certificate. Set error budgets after baseline.
- Recovery: encrypted backups and PITR as appropriate; initial RPO ≤ 1 h, RTO ≤ 4 h target only after provider approval; restore drill including keys. Roll back immutable app version, handle DB migrations via reviewed compatible recovery.
- Legacy migration: backup, URL mapping, permanent relevant redirects, canonical root/www decision, preserve email DNS, verified sitemap, post-cutover monitoring.

## 12. Architecture decision gates

1. Partner direct/link vs session vs live search (owner documentation).
2. Exact MVP service list and pricing/content ownership.
3. Deployment provider/region/budget, availability and private-network requirements.
4. KMS, identity provider, Redis queue technology and storage vendor.
5. Domain canonical host, support escalation, approved data policies.
6. Brand design acceptance and legacy asset rights.

Record accepted decisions in MEMORY.md and formal ADRs if significant. Update related documents before changing scope.
