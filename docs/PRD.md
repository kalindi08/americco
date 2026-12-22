# Americco Holidays — Product Requirements Document (PRD)

**Version:** 1.1 — draft for stakeholder approval

**Date:** 22 December 2026  
**Project type:** Ground-up rebuild of a travel storefront and booking gateway  
**Primary domain:** https://americcoholidays.com/  
**Parent booking platform:** https://fastmytrip.com/  
**Status:** Local homepage design approved. Discovery and production scope remain open. No production changes made.

> This document is intended to be the implementation contract for designers, developers and coding assistants. Requirements marked MUST are launch blockers; SHOULD are recommended; MAY are optional. All targets and provisional architecture decisions require stakeholder approval. Where FastMyTrip's contract is unknown, use a mock adapter only in development and do not claim integration is live.

## 1. Executive summary

Americco Holidays will be rebuilt as a branded, responsive travel discovery and conversion website. It will provide destination discovery, holiday packages, travel service entry points, transparent package information, enquiry capture, and a controlled handoff to the existing FastMyTrip platform.

FastMyTrip remains the authoritative booking engine for transactions, availability, price validation, payment, booking references, cancellation and refund processing for bookings it handles. Americco will not duplicate the reservation engine. It will manage its curated content, enquiries, analytics and approved booking handoffs.

The new product should improve mobile browsing, discoverability, trust and conversion with an original interface, brand and content. Its feature set will be guided by the business needs and by the services actually supported by FastMyTrip.

### 1.1 Business goals

- Create an identifiable, contemporary Americco Holidays brand experience.
- Convert visitors into qualified enquiries and completed FastMyTrip booking journeys.
- Make holiday and destination content easy to discover and manage.
- Reduce customer friction while keeping payment and reservation ownership clear.
- Preserve useful existing search rankings and inbound links during migration.
- Provide a secure, maintainable, observable application that can scale.
- Avoid maintaining a second booking, payment or customer identity system unnecessarily.

### 1.2 Success metrics

Establish a baseline from the existing site if analytics are available. These are proposed targets, not observed or guaranteed results.

| Metric | Definition / launch target |
|---|---|
| Search/discovery performance | Core Web Vitals at 75th percentile: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 on supported key pages; measure field data after sufficient traffic |
| API performance | Target p95 ≤ 300 ms for cached local content reads, ≤ 800 ms for uncached local reads under agreed load; parent-dependent calls separately measured |
| Handoff reliability | ≥ 99.5% eligible handoff requests successfully issue a valid approved destination, excluding parent outages; measure failures by reason |
| Website availability | Target 99.9% monthly availability for public storefront with monitoring; dependent service availability tracked separately |
| Conversion | Track service CTA click, selection review, booking handoff, enquiry conversion; booking completion measured only with authenticated parent feedback |
| Accessibility | WCAG 2.2 AA target on core flows, tested manually and automatically |
| Data integrity | No duplication of booking ownership or payment records; no unauthorized exposure of customer data |
| SEO | Approved redirects for all valuable legacy URLs; indexed canonical pages, valid sitemap, no broken high-priority links |

## 2. Discovery and evidence

### 2.1 Public-facing assessment

- **Americco Holidays:** existing site includes destination and package listings, package prices/durations, fare and visa links, blog, gallery, contact and company information. Existing copy, images, pricing and claims must be inventoried and verified before reuse.
- **FastMyTrip:** public pages show travel offers, customer login, booking lookup, enquiry and hotel/flight-related offerings. Public pages alone do not establish an integration API, exact booking URLs, inventory coverage, real-time prices, payment contract or webhook capability.
- Verified company details may be migrated only after owner approval. Do not reproduce unverified reviews, certifications, offers, sale counters or affiliations.

### 2.2 Required discovery deliverables

1. Legacy URL crawl and content inventory (title, canonical URL, content owner, image rights, redirect target, last verified date).
2. Brand asset inventory (logo SVG if owned, photography, colours, typography, registered company details).
3. Product/service ownership matrix across Americco and FastMyTrip.
4. FastMyTrip integration documentation, access credentials through a secure channel, and staging/sandbox environment if available.
5. Current hosting, DNS, email records, analytics and Search Console access inventory.
6. Privacy/data-processing review and content retention decisions.
7. Stakeholder sign-off on M0 feature scope and visual direction.

**Critical assumption:** the team is authorized to integrate with FastMyTrip and use the Americco brand/content.
## 3. User personas and roles

| Role | Primary needs |
|---|---|
| Guest traveler | Find destinations, compare options, see conditions, request assistance or continue booking without registration |
| Returning traveler | Find saved preferences or use FastMyTrip booking management; local customer accounts deferred |
| Corporate/group traveler | Submit qualified tailor-made travel request and receive human assistance |
| Content editor | Manage destination pages, packages, offers, banners and blog posts |
| Support/sales agent | Access assigned enquiries with minimal necessary personal data; update statuses |
| Administrator | Manage authorized staff, content approvals, integration settings and audit records |

Launch without mandatory public accounts. Staff authentication and authorization MUST be present from day one. Use least privilege and enforce authorization server-side, not merely in UI.

## 4. Scope and priorities

### M0 — Production MVP

- Original responsive home page; destination and holiday package listing/detail pages.
- Search/filter curated local destinations and packages with shareable, validated search parameters.
- Flight, hotel and bus entry points (supported search handoff only after integration approval). Until then the homepage Hotels and Bus tabs are preview-only planning forms: they keep the city, dates and party on the page, show no rates, rooms or seats, and send nothing.
- Configurable service cards for supported services: e.g. visa, cruises, transfers, corporate/group travel; unsupported services lead to approved enquiry flows or remain hidden.
- Booking review and secure FastMyTrip redirect, with a failure/retry experience.
- Contact/enquiry forms and accessible support channels.
- About, FAQs, booking platform disclosure, privacy, terms, cancellation/refund information approved by the owner.
- Blog and existing high-value content migration.
- Admin dashboard and content management; secured enquiry handling and audit logs.
- Analytics instrumentation, SEO, accessibility, deployment and monitoring.
- Guest-first flow; no new payment gateway on the storefront.

### M1 — Conditional enhancements

- Real-time flight/hotel search, date/pax/room selection, fare options and results ONLY when a supported partner API and price/availability contract are supplied.
- Booking status or return page only when validated parent integration exists.
- Google login/signup, customer preferences, wishlists, saved searches and local account deletion.
- Notifications about enquiries and optionally parent booking status through approved APIs.
- Multi-currency, timezone and localization with agreed pricing/rounding rules.

### M2 — Future growth

- Personalized offers, business travel account tools, CRM integration, richer analytics and additional travel verticals.
- More regions/languages and loyalty features subject to business approval.
- Higher-availability infrastructure and independently scaled background workers as load warrants.

### Explicitly out of scope (M0)

- Rebuilding the FastMyTrip reservation engine, PNR/ticket generation or inventory system.
- Storing payment cards, CVV, payment credentials, passports, passport scans or identity documents.
- Collecting payment or falsely displaying a confirmed booking before parent verification.
- Screen scraping FastMyTrip or reverse-engineering undocumented checkout routes.
- Copying third-party websites' protected assets, text or visual layouts.
- Mandatory customer login or synchronized cross-domain account sessions.

## 5. Design and UX

### 5.1 Approved homepage direction (UX-03, D-08)

On 22 December 2026 the owner selected the [Flights-first homepage](http://127.0.0.1:3100/) as the reference for future pages. Use the [approved palette, typography and spacing](DESIGN.md): deep navy and ink, warm off-white, white panels, teal actions, Inter for controls and Newsreader for editorial headings. Keep the photo-led header and manual destination deck. Final logo and photography rights still need confirmation.

The [working prototype and captures](design/REVIEW.md) are the homepage design reference. Extend these tokens and accessible component states as the remaining screens are approved. This decision does not approve the launch service list, live search, booking or partner access.

### 5.2 Information architecture

The table describes the target product. Only `/` and the development-only `/foundation` connection check run locally. The four homepage tabs (Flights, Hotels, Holidays and Bus) are not standalone service pages.

| Route | Page/function | Priority |
|---|---|---|
| / | Photo header, Flights, Hotels, Holidays and Bus panel, featured destinations, holiday packages, guide and footer | M0 |
| /holidays | Filterable holiday packages | M0 |
| /holidays/[slug] | Itinerary, duration, images, inclusions/exclusions, price basis, policies and CTA | M0 |
| /destinations | Search and filter countries by continent, region and interest | M0 |
| /destinations/region/[slug] | Continent or region with its countries | M0 |
| /destinations/[country], /[country]/[city], /[country]/[city]/[attraction] | Place overview, sourced guides, airports, relevant packages (GEO-01, see [DESTINATIONS](DESTINATIONS.md)) | M0 |
| /our-offices | FastMyTrip branch countries, kept apart from the destination catalogue | M0 |
| /flights | Flight search/entry or approved redirect/enquiry | Conditional M0 |
| /hotels | Hotel search/entry or approved redirect/enquiry | Conditional M0 |
| /buses | Bus search/entry or approved redirect/enquiry | Conditional M0 |
| /services/[slug] | Approved visa, cruise, transfer, group or corporate service | M0 where supported |
| /offers | Valid, dated, approved offers | M0 if content supplied |
| /booking/review/[intentId] | Review selected item and disclose parent platform | M0 |
| /blog, /blog/[slug] | Editorial pages | M0 |
| /about, /contact, /faq | Company and assistance | M0 |
| /privacy, /terms, /booking-policy | Reviewed policies and responsibility | M0 |
| /booking/return | Validated status / handoff return | Conditional M1 |
| /admin/* | Secure admin/CMS interface | M0 |
| /account/* | Local customer account | M1 |

### 5.3 Responsive layouts and components

- Header: brand mark and navigation over the cover photograph, Saved, Plan a trip and a keyboard-accessible mobile drawer. Add verified support channels before launch.
- Home: white panel with Flights selected by default and Holidays second. Preserve edits on tab switches. Stack cities and pair round-trip dates on phones. Keep one centred action per tab.
- Local preview only: **Review trip** validates one-way, round-trip or multi-city plans and opens an editable summary. **Search holidays** filters six samples. Trip choices and Saved stay in memory; no quote, availability check, booking intent or partner request is created.
- Featured destinations: navy band with manually selected layered photos and a **View all** grid. Keep the deck free of autoplay and animation pending an approved motion reference.
- Production service controls must match documented capabilities. Show dates, travellers, live results and handoff actions only as allowed by sections 4 and 6.
- Destination cards and package cards with verified images, duration, price basis and badges only when factual.
- Package details: summary, itinerary timeline, inclusions/exclusions, pricing conditions, terms, related destinations, booking/enquiry action.
- Review: selected package/service, travel dates/pax when supported, non-guaranteed indicative pricing, explicit handoff label, clear continuation CTA.
- Footer: verified business info, support, legal pages, services.
- Desktop/mobile loading skeleton, empty states, offline/timeout/retry states, keyboard focus management, accessible dialogs/toasts.
- No horizontal overflow at 320 px; touch targets and readable text; reduced-motion preference; no scroll hijacking.
- Preserve semantic HTML and server-rendered content; progressive enhancement. Optimize hero imagery with responsive sizing, lazy-load below fold, avoid oversized JS bundles. Test on a modest Android device and slow connection, not just desktop Chrome.

### 5.4 UI library strategy

- **shadcn/ui** = default components and owned source code.
- **Radix UI** = accessible low-level primitives underlying chosen components; check primitive usage to avoid redundant packages.
- **Animate UI** = selected transitions and interactions only.
- **React Bits** = occasional tasteful visual effects only; profile and disable costly effects on constrained devices.
- **21st.dev** = component discovery; vet licensing, accessibility, dependency footprint and security before adapting.
- **Tailwind CSS** = centralized styling/token system; **Lucide** = consistent icon family.
- Use a single motion approach where possible, and a single Button, Select, Dialog, Calendar and design-token system. Avoid installing every library's full catalog or conflicting primitives.

Deliverables: sitemap, user journey maps, low-fidelity wireframes, mobile/desktop high-fidelity designs, interactive prototype, component states and approved design tokens before page-wide development.

## 6. Functional requirements and acceptance criteria

| ID | Requirement | Acceptance criteria |
|---|---|---|
| FR-01 | Responsive homepage | Main service CTA is accessible at 320–1920 px, critical assets load efficiently, navigation works with keyboard and touch |
| FR-02 | Destination discovery | Search/filter returns relevant published destinations; empty state visible; invalid/unsupported filters safely rejected |
| FR-03 | Package catalog | Published packages have unique slug, destination links, photos, currency, pricing basis, duration and status. Drafts never appear publicly |
| FR-04 | Package detail | Required itinerary and inclusion/exclusion information shown; CTA routes to verified booking flow or enquiry, never an invented reservation |
| FR-05 | Service configuration | Unsupported services hidden or explicitly enquiry-only; admin can publish/unpublish approved offerings |
| FR-06 | Search forms | Dates, pax/rooms and supported criteria validated on server; past/invalid date combinations rejected; fields vary with service capability |
| FR-07 | Review and handoff | User understands transition to FastMyTrip and authoritative price/payment ownership; server validates selected item and allowed destination |
| FR-08 | Handoff idempotency | Repeated submission/retry does not duplicate intent or create multiple partner sessions where partner API supports idempotency |
| FR-09 | Handoff failure | Expired or unavailable selection shows retry, search alternative or enquiry; no fabricated live data or booking confirmation |
| FR-10 | Enquiry | Name/contact and relevant trip preferences collected minimally; valid submission is stored securely, spam controls applied, success/error states visible |
| FR-11 | CMS | Editors can manage content, images, metadata, drafts and publish permissions; unauthorized updates rejected, mutations audited |
| FR-12 | Enquiry admin | Sales can access only authorized enquiries, update lifecycle and see masked contact fields by default; export requires explicit permission |
| FR-13 | SEO | Legacy priority URLs permanently redirected once; canonical URLs, metadata, sitemap, robots controls and social previews verified |
| FR-14 | Analytics | Search, CTA, enquiry and handoff events correctly recorded without raw contact data; booking completion separate and parent-verified |
| FR-15 | Privacy and security | Personal data encrypted as applicable, no credentials or PII in logs/URLs; privacy controls and retention process tested |
| FR-16 | Staff access | Admin MFA, secure sessions, per-role server authorization, account disablement and audit trail |
| FR-17 | Google customer login (M1) | Optional account flow with approved OAuth/OIDC configuration, account-linking safeguards and deletion; guest booking remains possible |
| FR-18 | Parent status (conditional) | Authenticated callback/status fetch validated and deduplicated; unverified browser return never renders confirmed |
| FR-19 | Content integrity | Prices and claims have owner and last verified date; expired offers automatically excluded; licensed/owned imagery only |
| FR-20 | Operational health | Health probes, alerting, backup/restore drill, rollout and rollback tested before production traffic |

## 7. FastMyTrip integration: the central design decision

### 7.1 Integration modes

| Mode | Parent capability | Americco behavior |
|---|---|---|
| A — Approved link fallback | Only stable, permitted service or package URLs | Redirect to approved route; disclose that users may need to re-enter selection; no claimed data synchronization |
| B — Parameterized deep link | Documented URL schema for non-sensitive search data | Transmit validated service/date/location/partner item ID only as allowed; parent revalidates pricing and availability |
| C — Server-to-server checkout session (preferred) | Documented authenticated session API and accepted redirect contract | Create intent, request partner session, obtain a short-lived opaque reference/approved checkout URL, direct browser to parent |
| D — Full discovery + status | Discovery APIs plus Mode C and authenticated status/webhooks | Render real availability under SLA, revalidate at handoff, receive authoritative booking status |

Each service can have a different mode. Start in development with a mock adapter and contract tests; do not enable Modes B–D in production without actual documentation, test credentials and owner consent.

### 7.2 Proposed end-to-end flow (Mode C)

1. Visitor selects a published package or partner search result.
2. Storefront presents review, price basis, conditions, operator/booking platform disclosure.
3. Visitor clicks **Continue to FastMyTrip** (not "Booking confirmed").
4. FastAPI validates input, publication status, partner item mapping, intent ownership and rate limits.
5. Create or reuse opaque booking intent for the same idempotency key; state = created.
6. If supported, revalidate availability/quote and create parent checkout session using a backend-only credential. On changed pricing require renewed confirmation, not silent substitution.
7. Validate partner redirect against exact allowed HTTPS origin, effective port and permitted paths verified with FastMyTrip. Reject userinfo, arbitrary domains, malicious encodings and unsafe nested redirects.
8. Return an approved destination or issue a 303 redirect to it from a server route. The browser never receives partner secret keys.
9. Do not put raw PII or customer details in query strings. Prefer transient opaque session references, short expiration and server-side exchange per partner documentation. Use no-store and an appropriate Referrer-Policy on handoff pages.
10. FastMyTrip collects necessary passenger/payment details and handles transaction/confirmation.
11. Record handoff attempted/issued/failed in Americco. A redirect alone is not proof of partner arrival or booking success.
12. If the parent offers signed/authenticated webhooks or verified status APIs, process status idempotently and reconcile. No such requirement is claimed available until verified.

### 7.3 Required partner contract checklist (P0)

- Technical contact, test environment, allowed domains (apex vs www), supported services and exact endpoints.
- Authentication mechanism, credential rotation, outbound IP/mTLS requirements and allowed traffic.
- Search, availability, item IDs, package mapping, fare rules, currency/date/timezone semantics, rate limits and pricing freshness.
- Session creation, expiry, idempotency, approved redirect paths and required URL parameters.
- Data sharing fields, retention, security and responsibility for retrieval, support, cancellations/refunds and chargebacks.
- Callback signing, replay defense, event identifiers, retry behavior and reconciliation endpoint where supported.
- Parent fallback during downtime, customer support escalation and whether co-branded return is supported.
- Attribution mechanism (campaign/affiliate identifiers and verified conversion if supported).

**Go/no-go:** if parent integration lacks documented deep linking, launch only the approved service link/enquiry flow. Do not fabricate API endpoints or claim seamless checkout.

### 7.4 Handoff state model

Local intent states = created → validated → handoff_issued, or expired / failed. Partner booking status is a separate field, initially unknown. Set booked/cancelled/failed only from a verified parent source; retain provenance and observed timestamp. Never infer payment success from a redirect or user-controlled return parameter.

### 7.5 Flight discovery milestones

Americco owns flight search, results, itinerary and fare review; FastMyTrip owns passengers, payment, ticketing and confirmation. [Flight discovery](FLIGHT-DISCOVERY.md) defines the journey, provider capabilities, internal contracts, data design, intent lifecycle and approval gates. Milestone 1 (WEB-05, in review) adds a development-only `/flights` search with one synthetic example per sample route. Results, filters, intents and the local handoff (milestones 2 and 3) need further approval; a real handoff (milestone 4) needs the DISC-01 contract.

## 8. Recommended technical stack

| Layer | Choice |
|---|---|
| Frontend | Next.js App Router, TypeScript (strict), React, supported stable releases |
| Styling | Tailwind CSS, shadcn/ui + Radix primitives, selectively Animate UI/React Bits/21st.dev, Lucide |
| Forms and validation | React Hook Form + Zod for client UX; Pydantic for authoritative server validation; generated API schemas/types where practical |
| Backend | FastAPI, Python supported stable version, Pydantic v2, ASGI runtime Uvicorn |
| API/contract | REST /api/v1, OpenAPI, typed errors/request IDs; service and repository layers |
| Database | PostgreSQL, SQLAlchemy 2.x async where beneficial, asyncpg, Alembic migrations; parameterized queries |
| Pooling | Bounded connection pools; PgBouncer or managed pooling when warranted |
| Redis | Shared cache, distributed rate limiting, short-lived session/intent support where required; separate logical workloads or instances for reliability |
| Jobs | Redis-compatible queue worker (e.g. RQ or Dramatiq, choose one) for email, scheduled content jobs, verified webhook processing |
| Storage | S3-compatible object storage or approved Cloudinary plan for public media; CDN; signed/admin-authorized uploads |
| Edge | Cloudflare or equivalent CDN, DNS, TLS, WAF and DDoS controls |
| Reverse proxy/LB | Managed load balancer or Nginx/Caddy for self-hosted ingress; health-aware balancing when multiple replicas |
| Admin identity | Managed OIDC identity provider or securely implemented staff session auth with mandatory MFA; RBAC |
| Optional customer identity | Google OAuth/OIDC via vetted library/provider, add after guest flow launch |
| Encryption/secrets | Managed KMS + secrets manager, application-level AEAD encryption, encrypted DB/storage/backups |
| Email | Approved transactional email provider with SPF/DKIM/DMARC; queue with retries |
| Observability | Structured logs, OpenTelemetry traces, metrics dashboards, exception tracking, uptime probes and alerts |
| Quality | ESLint, TS checks, formatter, Ruff, mypy/pyright as appropriate, pytest, Vitest, Playwright, axe, load testing |
| Delivery | GitHub, GitHub Actions, Docker/Compose local, staging + production environments, IaC where practical |

Pin versions and lock dependencies at implementation time. Do not rely on unstable/pre-release library versions. Use one maintained dependency for each function wherever possible.

## 9. System architecture

```mermaid
flowchart TD
    U[Guest or staff browser] --> E[CDN / WAF / TLS]
    E --> N[Next.js App Router]
    E --> G[Same-origin API ingress / health-aware load balancer]
    N --> G
    G --> A1[FastAPI replica 1]
    G --> A2[FastAPI replica 2 when needed]
    A1 --> D[(Private PostgreSQL)]
    A2 --> D
    A1 --> R[(Private Redis)]
    A2 --> R
    A1 --> K[Secrets manager / KMS]
    A2 --> K
    A1 --> F[FastMyTrip approved API if available]
    A2 --> F
    A1 --> Q[Job queue]
    A2 --> Q
    Q --> W[Background worker]
    W --> M[Email / approved integrations]
    A1 --> S[Media storage]
    N --> S
    A1 -. Approved checkout destination .-> U
    U -->|Customer continues booking| FMT[FastMyTrip website]
    FMT -. Authenticated status callback if available .-> G
```

Browser-facing calls should preferably use a same-origin /api/v1 route through a supported host routing layer or ingress (avoids unnecessary cross-origin exposure). If a separate API subdomain is needed, CORS must be explicitly configured; credentialed requests must never allow arbitrary origins. Server-only code and API credentials must stay out of client bundles.

Use a modular monolith instead of premature microservices. Keep integration, content, enquiry, auth, audit and admin models separated; introduce independent services only when justified. Never share a writable booking database with FastMyTrip without an approved architectural contract.

## 10. Proposed monorepo structure

```text
americco-holidays/
  apps/
    web/
      app/                  # public, booking and admin route groups
      components/           # owned UI and feature components
      features/
      lib/                  # client, schema, analytics, design tokens
      public/
      tests/
    api/
      app/
        main.py
        core/               # config, logging, security, dependencies
        api/v1/             # route modules and schemas
        modules/
          catalog/
          destinations/
          enquiries/
          booking_handoff/
          partner/
          content/
          admin/
          auth/
          audit/
        db/                 # sessions and models
        integrations/       # FastMyTrip adapter, KMS, mail, storage
        workers/
      alembic/
      tests/
  packages/
    contracts/              # generated OpenAPI types / shared contracts
  infra/
    docker/
    nginx/                  # only if self-hosted
    terraform/              # optional managed infra definitions
  docs/
    PRD.md
    architecture.md
    threat-model.md
    api-contracts/
    runbooks/
    migration-map.csv
  .github/workflows/
  compose.yaml
  .env.example
  AGENTS.md                 # coding conventions, guardrails, test commands
  README.md
```

## 11. Data model (logical)

PostgreSQL is authoritative for published content, local enquiries and booking handoff state, not partner bookings. Use UUIDs for public references, UTC timestamptz for events, unique slugs, foreign keys, indexes for actual query patterns, and fixed-point money (integer minor units or NUMERIC with explicit currency; never float).

| Entity | Main fields (illustrative) |
|---|---|
| countries, cities, attractions | Destination hierarchy with editorial status, sources and verification dates; see [DESTINATIONS](DESTINATIONS.md) |
| packages | id, country_id, city_id, slug, title, duration_days, overview, starting_price_minor, currency, price_basis, valid_until, status, verified_at |
| package_itinerary_days | id, package_id, day_number, title, description |
| media_assets | id, storage_key, alt_text, dimensions, source/licence, status |
| package_media | package_id, media_id, sort_order |
| services | id, slug, kind, display_name, enabled, capability_mode |
| partner_item_mappings | id, service_id, package_id nullable, partner_item_id, approved_route_key, active |
| booking_intents | id, service_id, package_id/partner_ref, sanitized criteria, state, quote_fingerprint, expires_at, session_ref (protected when sensitive), idempotency_key, created_at |
| partner_events | id, provider, unique event_id, intent_id, status, observed_at, processing_state; sanitized payload or minimal metadata only |
| enquiries | id, service_id, encrypted name/contact fields, limited trip requirements, consent record/ref, status, assigned_staff_id, created_at, retention_until |
| blog_posts | id, slug, title, body, author, status, published_at, SEO |
| offers | id, linked_package/service, terms, valid_from/until, status |
| staff_users / roles | id, external identity subject, role associations, status, timestamps |
| customer_users (M1) | id, provider, provider_subject, minimal profile, status, consent |
| audit_events | id, actor, action, target_type/id, request_id, timestamp, redacted metadata |
| outbox/jobs | id, event_type, payload_ref, state, attempts, retry_at (if transactional outbox selected) |

Use constraints for unique valid mappings, publication lifecycle, status transitions and webhook deduplication. Do not store raw card data, passwords from Google, passport information or full parent checkout payloads. Record only non-sensitive external reference identifiers required for reconciliation. Tenant/business segregation, if required, needs explicit design and row-level authorization tests.

## 12. API requirements (proposed internal contract, NOT FastMyTrip API)

| Method and route | Responsibility |
|---|---|
| GET /api/v1/destinations/... | Published regions, categories, countries, cities and attractions, search and featured places (GEO-01, see [DESTINATIONS](DESTINATIONS.md)) |
| GET /api/v1/offices | Published FastMyTrip branch countries |
| GET /api/v1/packages | Published packages, bounded pagination and validated filters |
| GET /api/v1/packages/{slug} | Public package details |
| GET /api/v1/services | Supported capabilities and service metadata |
| GET /api/v1/flights/capabilities, GET /api/v1/airports/search, POST /api/v1/flights/preview | Implemented for development only (WEB-05). Search sessions, offers and revalidation are proposed in [flight discovery](FLIGHT-DISCOVERY.md#3-americco-internal-api) |
| GET /api/v1/offers | Currently valid public offers |
| GET /api/v1/blog | Published editorial list |
| POST /api/v1/enquiries | Validate, spam-check, securely persist, queue acknowledgement |
| POST /api/v1/booking-intents | Create selection intent, no booking confirmation |
| GET /api/v1/booking-intents/{id} | Owner/session-authorized review, no-store |
| POST /api/v1/booking-intents/{id}/handoff | Validate, idempotently request/issue approved destination |
| POST /api/v1/webhooks/fastmytrip | Conditional authenticated partner events, deduplication |
| GET/POST/PATCH /api/v1/admin/... | Role-authorized CRUD, publication, enquiries and audit |
| GET /health/live | Process liveness; no sensitive details |
| GET /health/ready | Dependency readiness with safe response |

Use appropriate status codes (400/422 input, 401 auth, 403 unauthorized role, 404 inaccessible resource, 409 conflict/price change, 429 throttled, 502/503 partner unavailable). Public errors use a stable code, human-safe message and request ID, not stack traces. Enforce maximum request sizes, pagination caps, schema validation and per-route timeout.

Illustrative handoff request: intent ID obtained from authorized session + Idempotency-Key header. Response: intent_id, state, approved redirect URL and expires_at if supported. Never pass a user-supplied arbitrary redirect destination through to the browser.

Generate TypeScript client from FastAPI OpenAPI where practical and test compatibility in CI. Add a dedicated server-to-server FastMyTrip adapter with timeouts, error mapping and capability flags; same interface supports mock mode, approved link mode and documented API mode.

## 13. Performance, caching, rate limiting and scaling

### 13.1 Cache strategy

- CDN: public immutable static assets with versioned keys and long TTL; public pages only, using documented Next.js revalidation/purge behavior.
- Next.js: cache or prerender public destination, package and blog content; revalidate on publish; coordinate shared cache/invalidation if multiple Next.js replicas.
- Redis: shared cache-aside for public catalog/filter aggregates (initial TTL 5–15 minutes); destination/blog reads may use longer TTL after content-owner approval.
- Version cache keys by schema, normalized query, locale, and currency where applicable. Invalidate after committed publish/update; use explicit bounded keys and prevent stampedes via bounded single-flight/locks with jittered TTL.
- Never treat live flight fare/inventory cache as a guaranteed price. Apply parent-defined short freshness limits or do not cache if prohibited; revalidate before handoff.
- Admin, enquiry, auth, booking intent and handoff responses default to private/no-store. Exclude raw PII, credentials and session tokens from public caches and cache keys. Protect any necessary short-lived private session data.
- Graceful degradation: public catalog cache miss may fall back to DB with concurrency bounds; rate-limiting/security and session dependencies fail safe rather than silently bypass protection. Document outage behavior.

### 13.2 Rate limiting

Use edge WAF plus atomic, distributed Redis token-bucket/sliding-window limits in FastAPI. Tune to traffic and upstream quotas. Initial suggested limits (not service guarantees):

| Endpoint class | Initial limit |
|---|---|
| Public content reads | 120/min per IP or trusted client bucket |
| Travel search | 20/min per session + IP; upstream quota enforced globally |
| Enquiry submissions | 5/15 min per IP and appropriate privacy-preserving contact identifier |
| Handoff creation | 10/min per session + IP; idempotency and duplicate protection |
| Admin/login | Stricter per account + IP limits, progressive cooldown and MFA |

Return 429 with Retry-After; use trusted proxy configuration for forwarded client IP and resist spoofing. Use CAPTCHA/challenge selectively for abuse, with accessibility consideration, not universally. Admin and webhook routes require authentication even if rate limited; webhook verification before expensive processing. Measure false positives for NAT/mobile users.

### 13.3 Load balancing and capacity

- Initial deployment can use one backend replica with health checks and restart policy on managed compute; add multiple replicas when measured demand or availability targets require them.
- Load balancer routes to healthy stateless FastAPI instances; no in-memory-only session or rate limit.
- Use external database, Redis and media storage; bound per-replica connection pools to fit total DB capacity; cap concurrency and worker count.
- Scale on CPU, latency, error rate, request rate and queue depth, not only CPU.
- Nginx/Caddy on one VPS provides ingress/reverse proxy, not true high availability. Replicas on distinct hosts/availability zones plus managed data layer are required for failure tolerance.
- Load test proposed baseline: 100 concurrent browsing users with realistic think time and a separate burst of enquiries/handoffs against mock or approved staging only. Adjust to forecast and budget; never load-test production partner without permission.

## 14. Security, privacy and governance

### 14.1 Data protection baseline (MUST)

1. Data minimization: only collect what is required to provide an enquiry or handoff. Let FastMyTrip collect passenger identification/payment details.
2. TLS for browser, database/Redis connections where applicable and partner traffic; HSTS after HTTPS/subdomain validation. Set Secure, HttpOnly, SameSite cookies and host-scoped sessions.
3. Encryption at rest on storage, DB, replicas, backups and object storage. Add application-layer **AES-256-GCM authenticated encryption** for necessary sensitive contact fields via vetted libraries; use unique nonces under each key, authenticated context, versioned ciphertext and key identifiers.
4. **Envelope encryption:** generate data-encryption keys, protect them with KMS-managed key-encryption keys, restrict key access by service identity, never store plaintext keys in PostgreSQL or Git. Rotate keys with a planned re-encryption/key version migration and tested recovery. Where exact contact lookup is genuinely needed, use separately keyed HMAC blind indexes with normalization and acknowledge equality leakage; restrict access and never use unsalted plain hashes as protection.
5. If passwords are later supported, hash using Argon2id with tuned parameters, not reversible encryption. Prefer managed identity/OIDC to avoid passwords.
6. Secrets manager for parent credentials, DB URLs, signing secrets and access tokens; separate dev/staging/prod; rotate and restrict; no secrets in NEXT_PUBLIC variables, commits, screenshots, CI logs or Docker images.
7. Private DB/Redis network endpoints, firewall, least-privilege service DB roles, separate migration role; no public administrative ports.
8. Strict server-side validation, parameterized queries, encoded/sanitized user-authored content, safe upload MIME/size checks and random keys; scan/quarantine untrusted uploads. Avoid raw HTML without sanitizer.
9. Security headers: CSP tailored for authorized scripts/media, frame-ancestors, X-Content-Type-Options, appropriate Referrer-Policy and Permissions-Policy. CSRF protection for cookie-based mutations; session fixation, expiration and revocation protections.
10. Explicit CORS (if cross-origin), authorization on every protected resource, safe redirect allowlist, SSRF prevention with outbound allowlist where possible, timeouts and restricted metadata/private network access.
11. Audit security events and privileged actions, redact contact info, tokens and sensitive query strings from telemetry. Separate access and retention for audit logs.
12. CI dependency and image scanning, secret detection, SBOM/license review, prompt patching; threat model and OWASP-based verification before launch.
13. Backups encrypted and access-restricted; restore tests include cryptographic recovery and retention/deletion behavior. Keys and backup recovery must be coordinated.
14. Document incident response: containment, credential revoke/rotate, evidence preservation, customer/authority notification evaluation with qualified counsel.

Encryption protects stored data, not an already-compromised permitted application process. Strong key management, access controls, logs hygiene and minimum collection are equally important.

### 14.2 Identity and authorization

- Local customer signup intentionally absent from M0; no shared cookie across Americco and FastMyTrip's separate domains.
- Admin authentication required from first admin deployment. Managed staff OIDC or audited session implementation with MFA and role checks.
- Suggested roles: superadmin (restricted sensitive configuration), admin (operations), editor (content), sales/support (authorized enquiries), viewer (read-only non-sensitive reports).
- Deny by default; authorize each enquiry, intent, export and mutation, test horizontal/vertical privilege escalation.
- In M1 Google OIDC use Authorization Code flow through vetted library, PKCE where appropriate, state and nonce, exact allowed callback URIs and issuer/audience checks. Account identity based on issuer + subject, not email alone. Prevent automatic insecure account merging.
- Reauthentication for risky staff actions; session rotation, revoke on disable or changed role. Don’t expose ID/access tokens to logs/localStorage. SSO with FastMyTrip requires separate documented federation; local Google login does not log the user into the parent.

### 14.3 Privacy and retention

Draft a privacy data inventory (field, purpose, lawful basis/consent where applicable, recipient, storage, access, retention, deletion). Obtain counsel/owner review of the applicable Indian DPDP regime and any other jurisdictional requirements where business operates. This document is not legal advice and sets no legal conclusion.

Proposed operational retention pending approval: ephemeral intent/session references 15–30 minutes as agreed with partner; unsuccessful intent metadata 30 days; enquiries 90–180 days if no longer needed, subject to approved business/legal basis; security logs 30–90 days subject to policy; backups retained on a defined rolling schedule. Support access/deletion/correction workflows where applicable, anonymize aggregate analytics, and ensure deletion propagates in normal backup expiry/restore procedures. Disclose partner data sharing and responsibility before handoff. Obtain required consent for optional analytics/marketing independently of required service requests.

Do not implement a payment gateway or store card data for M0. Confirm actual merchant of record and cancellation/refund operator before publishing claims. If scope changes to payments or identity documents, require separate security/privacy/compliance review.

## 15. Content administration and operations

- Admin UI shows content inventory, publish state, expired offers, enquiry status and handoff metrics by non-sensitive category.
- Draft/review/publish flow; support image alt text, SEO metadata and slug change redirect creation.
- Enquiry lifecycle: new → contacted → in_progress → resolved/closed, with ownership, minimal notes and audit record.
- Transactional email sends receipt/notification without exposing sensitive details unnecessarily; queued retries with deduplication and dead-letter handling.
- Media uploads to object storage using short-lived signed authorization; publish only approved images; cleanup unused files.
- Avoid letting admins configure unrestricted checkout URLs. Use restricted route keys/allowlisted integration configuration and audited changes.
- Marketing analytics: anonymized events and attribution, avoid customer names/email/phone in event properties.
- Support team runbook: storefront enquiry vs booking-related issue, parent contact/escalation, verification rules.

## 16. SEO and legacy migration

1. Export/crawl current URLs and relevant page content. Identify traffic, backlinks and keyword rankings from owner tools.
2. Map each valuable legacy .php/detail URL to most relevant new canonical URL; preserve existing slugs if practical.
3. Implement 301/308 permanent redirects via Next.js/edge routing with no unnecessary chains. Keep unsupported pages mapped appropriately or intentional 404/410 after review; do not redirect every page to home.
4. SSR/SSG or suitable revalidation for public pages; unique titles, descriptions and proper headings.
5. XML sitemap for published canonical content, robots rules; noindex admin/auth/review/search variants as appropriate. Robots exclusion is not authorization.
6. Truthful structured data (Organization, BreadcrumbList, Article; applicable offers only where valid); do not embed false ratings/availability.
7. Responsive images with alt attributes, social Open Graph previews, internal linking and accessible navigation.
8. Validate analytics consent setup, Search Console ownership and sitemap after cutover; monitor coverage, errors and redirects.
9. Protect existing mail/DNS records (MX, SPF, DKIM, DMARC, verification records) through the migration. Do not overwrite DNS zone.

## 17. Testing and quality gates

| Level | Coverage |
|---|---|
| Unit | Input validation, date/pax rules, price conversion, intent transitions, caching keys, URL parsing/allowlist, encryption wrapper behavior |
| Component | Search, filters, image cards, review and form states; keyboard/focus/reduced motion |
| API integration | PostgreSQL/Redis, migrations, publication workflow, idempotency, role protection, rate limits, encryption round-trip, no-store |
| Partner contract | Approved staging schema, mapping, timeout, pricing change, expired session, duplicate request, error fallback; mock contract until available |
| E2E | Guest discovery → review → approved redirect, enquiry, CMS publication, admin permissions, legacy redirects; no real charge/reservation unless explicitly approved |
| Security | XSS, injection, CSRF, CORS, IDOR, open redirect, SSRF, brute force, secret leakage, webhook replay (if integrated), privilege escalation |
| Accessibility | axe tests, keyboard, screen reader smoke tests, real mobile touch targets and reduced motion |
| Performance | Lighthouse / real-user monitoring, realistic device/mobile network, load tests, Redis failover/outage handling, DB pool limits |
| Recovery | DB restore, queue retry behavior, secret rotation, rollback rehearsal, parent outage/fallback |

CI must pass lint, types, tests, builds, migration checks and secret/dependency scans before promotion. Security severity blockers resolved before production. Give each phase an acceptance sign-off and record any approved exception; do not use placeholder data or fake reviews on the public site.

## 18. Hosting and deployment plan

### 18.1 Recommended launch deployment

Option A (recommended to start): managed Next.js hosting (e.g. Vercel), managed regional FastAPI container hosting, managed PostgreSQL + Redis, object storage/CDN, managed secrets/KMS and CI. Confirm networking, secrets, DB/Redis private access, per-region latency and same-origin API routing behavior on chosen plans. Use a region near target users and compatible data governance requirements.

Option B (if existing VPS budget/ownership favors it): Dockerized Next.js + FastAPI behind Nginx/Caddy, managed PostgreSQL/Redis preferred off that VPS, external encrypted backups, firewall, secret manager, uptime alerts, OS patching and documented failover. Single-host deployment is lower cost but a single point of failure; add separate replicas/managed LB for HA.

If availability requirement demands HA from day one, choose managed health-aware LB with at least two compute replicas across failure domains and HA data services. Evaluate vendor costs, egress, backup/PITR, log retention, rate limits, WAF and support; get owner approval before purchasing. Keep staging isolated; production data must not be copied into dev without approved anonymization.

### 18.2 Environments

- Local: Docker Compose PostgreSQL + Redis, frontend/backend services, mock FastMyTrip, local dummy data, .env.example with placeholders.
- Preview: PR previews with isolated/applicable test backend and no production credentials.
- Staging: production-like config, separate data and credentials, protected access/noindex, partner sandbox.
- Production: only signed-off build, production-only secrets, real DNS/TLS, backups/monitoring, strict access controls.

### 18.3 CI/CD workflow

1. PR validation: lint, format, typecheck, unit/integration tests, API types check, dependency/secrets/license/container scans.
2. Build immutable container/frontend artifacts, attach commit identifier, record SBOM and artifacts.
3. Deploy staging, run backward-compatible schema migration as a controlled single job (not every replica on startup), smoke tests and E2E.
4. Manual production approval and backup/checkpoint. Apply expand/contract migrations; avoid destructive schema changes until old version no longer needs columns.
5. Deploy production gradually or with rolling/blue-green strategy where supported; health-check, verify metrics and smoke test.
6. Roll back app to last tested artifact on failures; database rollback only through reviewed reversible procedure or recovery plan, not blind migration downgrade.

### 18.4 Domain and cutover checklist

- Back up legacy website files/database and document rollback/restore.
- Verify customer ownership of americcoholidays.com and FastMyTrip-approved destination origins; preserve email DNS.
- Set up production environment and certificates; choose canonical apex or www, redirect duplicate host.
- Lower DNS TTL in advance when applicable; verify staging, migrations, routes, canary/smoke checks, privacy and support.
- Change only required DNS records after owner approval; verify TLS, redirect chain, mail, forms, parent handoff, content, sitemap, analytics and monitoring.
- Keep old site recoverable for agreed rollback window. Monitor 404s, 5xx, DNS, cert expiry, handoff and enquiries closely after launch.
- Submit updated sitemap and monitor Search Console. Publish approved customer/support information.

### 18.5 Reliability and maintenance

- Health probes, dashboards for 5xx, p95, CPU/memory, cache hit, DB/Redis connections, queue backlog, partner timeout/handoff error, backup success and certificate expiry.
- Alert owner and developer on actionable thresholds; runbooks for partner outage, DB outage, queue errors, security incident and cutover rollback.
- Initial proposed RPO ≤ 1 hour and RTO ≤ 4 hours for local business records, contingent on selected managed backup/PITR and cost; test restore before advertising target.
- Daily encrypted backups/PITR if available and required; restore test regularly (proposed monthly), patch routine, key rotation, dependency updates and quarterly permission review.
- Avoid recording individual customer contact data in logs, analytics, traces or error monitoring.

## 19. Step-by-step delivery roadmap

Estimated 5–8 working weeks for a small experienced team with content and integration access, with additional time for parent API approval, live inventory, compliance review or complex migration. Dates are planning estimates rather than commitments; parallelize independent approved tasks.

| Stage | Approx. duration | Implementation tasks | Exit gate |
|---|---:|---|---|
| 0. Discovery | 2–4 days | Obtain partner docs, service matrix, legacy crawl, business policies, hosting/data decisions | Scope + handoff mode approved |
| 1. UX/UI design | 4–7 days | Sitemap, flows, wireframes, brand tokens, prototypes, accessibility states | Mobile + desktop design approval |
| 2. Engineering foundation | 3–4 days | Monorepo, environments, Next/FastAPI, Postgres/Redis, Compose, migrations, CI, tests/secrets | Clean local start + CI/staging skeleton |
| 3. Content + frontend | 6–9 days | Home, destination/catalog, detail, services, blog, enquiry, legal, SEO, components, responsiveness | M0 discovery flow passes tests |
| 4. Backend + CMS | 5–8 days | Catalog models/APIs, admin RBAC/MFA, encrypted enquiry, media, queue, audit | CRUD, access control, encryption tested |
| 5. Booking handoff | 4–7 days after access | Partner adapter, intent lifecycle, safe URLs, idempotency, fallback, attribution, conditional callback | Actual approved staging handoff verified |
| 6. Production hardening | 4–6 days | Cache/invalidation, rate limits, load test, WAF, security/QA, backup/restore, performance | No critical/high unresolved release blockers |
| 7. Migration + deployment | 2–4 days | Import validated content, legacy redirects, staging/UAT, DNS, TLS, smoke tests | Owner approves cutover; rollback proven |
| 8. Post-launch | 5–10 days overlapping ops | Observe real telemetry, resolve regressions, SEO monitoring, conversion baseline | Handover docs and monitoring owners |

Plan build vertical slices: approved mock/real handoff proof-of-concept should be done early in Stage 2 rather than left until after a large UI implementation. The partner remains a gating dependency for integrated booking, not for work on the public content experience.

## 20. Initial implementation backlog

### P0 (before launch)

- [ ] DISC-01: Confirm partner owner, capability matrix, URL/API contract, sandbox and responsibility split.
- [ ] DISC-02: Crawl/import inventory and confirm approved assets, support details, terms and verified offers.
- [x] UX-03 / UX-04 / UX-05 (homepage only): Approve responsive Flights-first preview, palette and type.
- [ ] UX-01 through UX-05: Confirm assets, sitemap and remaining detail, review, enquiry, service and admin screens.
- [ ] INF-01: Initialize monorepo, environment schemas, Compose, DB/Redis, baseline CI/CD, protected branches.
- [ ] INF-02: Provision staging, private network/configuration, KMS/secrets and health probes.
- [ ] DATA-01: Implement catalog/destination/content schema, constraints, migrations, seed dev only.
- [ ] WEB-01: Build design tokens/components, accessible navigation and public pages with loading/error/empty states.
- [ ] API-01: Implement typed catalog API and test coverage.
- [ ] AUTH-01: Secure staff auth/MFA and resource-level role enforcement.
- [ ] CMS-01: Publish workflow, approved media, SEO editing and audit trail.
- [ ] LEAD-01: Enquiry capture, field encryption, retention workflow, anti-spam, queue and staff triage.
- [ ] PARTNER-01: Mock and authorized partner adapter with supported fallback.
- [ ] BOOK-01: Booking intent, review, idempotent validated handoff, errors and safe redirect tests.
- [ ] CACHE-01: Public-only cache, Redis invalidation/rate limiter, edge controls.
- [ ] SEC-01: Threat model, security checks, secret scanning, key recovery/rotation and no-PII telemetry.
- [ ] SEO-01: Legacy redirect map, metadata, crawl and sitemap.
- [ ] OBS-01: Dashboards, alerts, backup/PITR, restore and rollback rehearsal.
- [ ] QA-01: E2E, accessibility, mobile, load, partner downtime, privacy and UAT.
- [ ] REL-01: Approved DNS cutover, smoke tests, monitor and handover.

### P1/P2

- [ ] Implement provider-authorized live search/results if not available at MVP.
- [ ] Add Google customer login/OIDC, account preferences and deletion.
- [ ] Verified status webhooks/reconcile if available; parent-authorized conversion reporting.
- [ ] Wishlist, localization, expanded travel verticals and CRM only after measurable need.

## 21. Definition of done (feature and release)

A feature is done when requirements and validation are implemented; types, tests, accessibility and security checks pass; errors/loading/empty states exist; mobile and desktop are reviewed; documentation and observability are updated; no secrets, placeholders or customer PII leak; relevant owner approves.

Production release requires: approved branding/content; proven parent handoff within documented scope; reviewed policy/support disclosures; secure staff access; encryption + key recovery; cache/rate-limit behavior; tested backup and rollback; legacy URL migration; staging sign-off; live TLS/DNS; monitoring/alert owners; verified smoke test. If only Mode A is approved, the UX must clearly disclose that booking continues separately and may require re-entering travel details.

## 22. Outstanding decisions and risk register

| Risk / unanswered decision | Severity | Mitigation / owner decision |
|---|---|---|
| No documented parent API or stable deep link | Critical | Obtain docs/sandbox first; use approved generic link/enquiry if no integration |
| Different pricing/inventory between sites | High | Indicative price labels, timestamps, parent revalidation, consent to changes |
| Sensitive data shared across domains incorrectly | High | Data minimization, explicit disclosure, backend-only API exchange, no PII in URL |
| Scope creep across every travel service | High | Capability matrix, prioritize holidays/flights/hotels and approved enquiry services |
| Existing SEO lost after relaunch | High | Crawl, legacy redirect map, Search Console, phased monitoring |
| Mobile motion/performance regressions | Medium/high | Component budget, reduced motion, real device and field measurements |
| Single VPS failure / DB connection exhaustion | High | Managed data services, pooled connections, backups, HA as required |
| Partner outage / timeout | High | Timeouts, circuit breaker, safe retries, retry/enquiry fallback |
| Unknown legal/privacy/cancellation responsibility | High | Verify business ownership, merchant/operator and counsel-approved policies |
| Duplicate customer accounts / failed SSO expectation | Medium | No customer auth at M0, explicitly designed federation only later |
| Content or imagery rights unclear | High | Owner verification and licensed assets; original visual system |
| Unknown production traffic/cost budget | Medium | Baseline current analytics, choose hosting limits and monitoring after approval |

### Questions for stakeholder before coding the integration

1. Does FastMyTrip have a documented API, integration credentials and sandbox? Can we obtain the owner/developer's API/booking-route documentation?
2. What products must launch: holidays, flights, hotels, visa, cruise, forex, transfers, corporate travel? Which are booking-enabled vs enquiry-only?
3. Must Americco show live listings/prices, or curated packages plus parent redirect? Can customers continue with exact selection at FastMyTrip?
4. Is parent payment/booking ownership definitive? Who supports cancellations/refunds and customer enquiries?
5. Which existing content, URLs, images, domain/DNS and admin accounts can be accessed/migrated?
6. What is deployment budget and expected traffic? Managed services or existing VPS? Is HA required on day one?
7. Who approves the visual brand, data retention, privacy terms and marketing consent?
8. What languages/currencies and which customer regions are required at launch?

## 23. Reference material

Public sites reviewed on 22 December 2026 (public indexed evidence; not an API audit):
- https://americcoholidays.com/
- https://www.americcoholidays.com/contact.php
- https://www.americcoholidays.com/terms-conditions.php
- https://fastmytrip.com/

Technical guidance:
- Next.js deployment: https://nextjs.org/docs/app/getting-started/deploying
- Next.js self-hosting: https://nextjs.org/docs/app/guides/self-hosting
- FastAPI deployment concepts: https://fastapi.tiangolo.com/deployment/concepts/
- OWASP cryptographic storage: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
- OWASP key management: https://cheatsheetseries.owasp.org/cheatsheets/Key_Management_Cheat_Sheet.html
- OWASP redirect validation: https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html

---

**Next action:** confirm M0 services, content rights and the remaining screens against the approved homepage. Obtain authorized FastMyTrip documentation before a handoff proof of concept. Follow [TASKS.md](TASKS.md) for current status and dependencies. Do not enable payments or change production DNS.
