# Project handoff

## 29 December 2026 · Footer payment logos

Live release 1021d87 contains only the footer payment update on top of 741ab82. Separate motion and navigation work remains outside this release. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

Production is running release 741ab82. Use /staff/login for first-time authenticator setup and /admin/enquiries to handle requests. There are no automatic email alerts. Keep private catalogue exports off the server. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

Review motion on [port 3100](http://127.0.0.1:3100/). Check menu reverse close, Plan a trip, office country selection, holiday cards and itinerary days. Homepage identity should look unchanged. [Report](PHASE_9_2_MOTION.md). Phase 9.3 was not started.

## 29 December 2026 · Americco pilgrimage brochures

Open /packages/pilgrimage on port 3100. The first three cards use owner brochures. Website booking remains off. The dated price references for research packages are separate. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

The rebuilt preview runs at http://127.0.0.1:3100. Check /destinations, /holidays, /destinations/india and the embedded Bali trip planner. Keep local research data restricted to the preview. Route image choices are keyed by package slug. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

Local preview uses port 3100 and development_mock. Review the desktop and phone gallery, then check the selection sheets and itinerary on physical devices. Keep the existing homepage widget separate from the dedicated flights page. [Report and local evidence](UI_REFERENCE_REVIEW.md).

29 December 2026. Review the WEB-02 cover on [localhost](http://127.0.0.1:3100/). To see the intro, use a fresh session without a URL fragment or reduced motion. The mobile artwork and desktop original are separate files. [Cover and intro evidence](handoffs/cursor.md#cover-and-mobile-intro).

28 December 2026. The Plan a trip picker is ready for local review. The dock opens the six choices and offers Customize your trip for the existing enquiry. Footer links still lead to /customize. [Picker evidence](handoffs/cursor.md#travel-style-picker).

28 December 2026 · UX-05. VERIFIED locally. The flight planner airplane follows the dotted route and stays centered with reduced motion. [Chrome evidence](handoffs/cursor.md#flight-route-motion).

28 December 2026. Use [the local planner](http://127.0.0.1:3100/) for the four approved reference designs. Test flight filters on the development mock. Travel month and group size are preferences. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Use [the review storefront](http://127.0.0.1:3100/holidays) and the authenticated staff overview for the approved display scope. See [before and after](audit/interior-review.html) and [68 passing Chrome checks](audit/verified-control.log). Keep direct contact alternatives. Check distinct-request quota exhaustion before release. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. Keep the generated preview snapshot current with the exporter. Its format now includes both research rows and per-person sample references. Local API 8000 and web 3100 were restarted. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. Local customer review is enabled on port 3100. The website merges a display-only snapshot with published holidays. Regenerate the file after research edits. Keep it out of deployments. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. The searchable review includes the protected Jerusalem reference and 800 gallery credits. The ordinary startup seed is insert-only for research. Local review uses the americco-review-api container on port 8000 and the web production build on port 3100. The regular Compose API remains stopped. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

27 December 2026. Removed the four homepage and footer playback buttons. [Local marquee checks](handoffs/cursor.md#marquee-controls) passed in Chrome.

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** Unpublished research drafts and a fail-closed partner adapter on local `main`. See [session evidence](handoffs/cursor.md#active-work).

**Last updated:** 29 December 2026<br>
**Reviewer audience:** owner or later developer. No secrets, credentials, customer data or environment values are recorded here.

## Overview

Americco Holidays is a guest-first travel storefront for [americcoholidays.com](https://americcoholidays.com). FastMyTrip remains the parent booking platform. The live site serves the public catalogue release `741ab82`. Local checkout `C:\Projects\americco` is `main` `d7f35d0` with uncommitted Phase 9.2 motion work.

Current phase: local REVIEW after Client Phase 9.2 motion polish. CLIENT-P9-2 is IMPLEMENTED locally. Overall verified completion remains 126 / 255 = 49.4% until owner review. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Dock follow-up on 27 December

[Desktop recording](audit/dock-desktop.webm) and [mobile recording](audit/dock-mobile.webm) are local to this checkout. The revised preview on port 3100 passed 19 Chrome dock tests and all 30 pointer transitions. Below 992 px the five shortcuts include a raised Support button with Call inside. Physical device checks and verified phone numbers remain open. [Dock verification](handoffs/cursor.md#dock-follow-up).

## Storefront review on 26 December

The local comparison used Next on 3100 against the Compose baseline on 3200. [Screenshot review](audit/storefront-review.html) and logs are local only. [Handoff evidence](handoffs/cursor.md#storefront-fixes-and-inner-pages--26-dec-2026) covers the recorded intro overlap, same-page logo, destination links, dock, footer and inner pages. Replace mock affiliations before launch. The live preview has not changed.

## Stack

- Frontend: Next.js 16 App Router, React 19, TypeScript, Tailwind, shadcn/Radix
- API: FastAPI, Pydantic, Uvicorn
- Data: PostgreSQL, SQLAlchemy, Alembic, Redis
- Local run: Docker Compose project `americco-local`, web 3200, API 8100
- Production: Hostinger VPS, Compose behind Caddy, TLS

Exact local commands are in [README.md](../README.md). Production steps are in [DEPLOY.md](DEPLOY.md).

## Architecture

Modular monolith. Next.js is presentation. FastAPI owns validated business data. PostgreSQL holds catalogue, enquiries and later local staff data. Redis is used for cache and rate limits. FastMyTrip is reached only through a capability adapter. Until an owner-approved contract exists, the adapter stays a development mock and handoff is blocked. See [ARCHITECTURE.md](ARCHITECTURE.md).

## Phases

| Phase | Local state |
| --- | --- |
| PRD M0 foundation and homepage | Homepage approved and live as a labelled preview |
| Catalogue, destinations, flights milestone 1 | Sample catalogue and destination drafts exist. Zero countries are published |
| Milestone 1 admin and local holiday enquiry | Implemented locally. Not on `main` |
| Client Phases 1–8 and 8.5 | Implemented locally on 3200 |
| Client Phase 9.1 | Public-page audit and redesign implemented locally. Homepage identity unchanged |
| Compact homepage search | Local checks passed. Owner review open |
| Catalogue | 200 unpublished research drafts. Staff preview verified locally. Owner review pending |
| Client Phase 9.2 | Motion polish implemented locally. Owner review open |
| Client Phases 9.3–9.10 | Not started |
| FastMyTrip handoff | Blocked on DISC-01. Public discovery recorded. Adapter remains fail-closed |

## Client requirements

The full inventory is [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md). Missing business information is [reports/client-requirements.md](reports/client-requirements.md). Unfinished IDs stay visible in [TASKS.md](TASKS.md).

## Frontend

Live homepage: Flights-first hero, service tabs, destination deck, six labelled sample journeys, owner logo. The local development build also has collections, Explore by Experience, redesigned inner pages, six desktop dock actions and compact homepage search. Call and WhatsApp offer alternate contact paths until verified numbers exist. Local production mode shows owner-confirmed membership names and general payment categories.

Homepage search after the compact pass: Review trip stays on a 1280×720 first screen. Airport suggestions paint above homepage marquees. Featured destinations open a compact [preview](handoffs/cursor.md#featured-destination-previews) first. Only View destination opens the corresponding page.

## Backend

Public catalogue reads are published-only. Enquiry intake encrypts contact fields and uses an insert-only role. Local staff auth, package review, destination review, newsletter and affiliation APIs exist only in the Cursor worktree. Production collection stays off. FastMyTrip routes stay disabled unless the development mock is configured.

## Database

Local `main` Alembic head is `0016`. Live site remains earlier. Migrations are additive. 192 countries, 85 cities and 3 attractions remain `review`. 200 research packages stay unpublished drafts. Six labelled sample packages remain the public catalogue.

## Admin and auth

Staff MFA, sessions, RBAC, package review, destination review and a masked enquiry queue exist locally. `/staff/login` and `/admin` are 404 on the live site. Destination create, blog editor, media upload, enquiry assignment, export and deletion remain open. Customer accounts are deferred.

## Payments and booking

Americco does not take customer payments and does not implement a payment gateway. Booking review, FastMyTrip redirect and parent status are blocked. Browser return must never confirm a booking. The six categories describe general options. Availability by channel, brand and currency is unverified.

## Content

Published commercial facts are absent. Ratings, discounts, verified prices, office addresses, phones, socials, affiliations, company history and most destination photographs stay unpublished rather than invented. `/privacy` is unpublished. Terms wording still needs legal-entity confirmation.

## Security and performance

Local field encryption uses AES-256-GCM with a local key. KMS, rotation, retention approval and `/privacy` remain open. Catalogue and enquiry rate limits exist. Combined Playwright can still 429 the catalog quota and then render an unavailable package as HTTP 200. Off-site backups, monitoring, OWASP audit and load testing are unfinished. Performance and full QA are Phases 9.6 and 9.7.

## Tests

Recorded local evidence lives in the Cursor handoff and the Phase 1–8 / 9.1 reports. Recent compact-homepage checks: lint, typecheck, Compose rebuild on 3200, homepage/marquee/dock Playwright 48/48, and browser confirmation of Review trip, airport stacking, featured cards and homepage dock. Physical devices remain unverified. The subsequent storefront pass passed 41 and 26 targeted Chrome checks across two runs.

## Deployment

Live preview is `bc45e66`, noindex, enquiries off. Local 3200 is uncommitted. Further deploy, DNS or indexing needs owner authorization. Production is not ready. See [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md).

## Limitations

- Live site does not include Milestone 1, Phases 1–8, 9.1, dock redesign or compact homepage search.
- FastMyTrip is unverified.
- Destination drafts are unpublished.
- Production enquiries are off.
- Call, WhatsApp, socials, affiliations and payment methods are unverified.
- Customer accounts and chatbot are deferred.

## Recent changes

1. Client Phases 1–8 and Phase 8.5 local verification
2. Phase 9.1 public-page audit and redesign
3. Footer gap, branch flags and dock colour
4. Floating dock redesign, then scroll/hover fixes
5. Compact homepage search, airport stacking and featured-card checks
6. Permanent tracking documents
7. Unpublished catalogue pilot with staff preview
8. Public FastMyTrip discovery and fail-closed adapter foundation

## Pending work

See [PROJECT_STATUS.md](PROJECT_STATUS.md), [BUG_TRACKER.md](BUG_TRACKER.md), [PENDING_INTEGRATIONS.md](PENDING_INTEGRATIONS.md) and [TASKS.md](TASKS.md).

## Next actions

1. Owner reviews the local 3200 stack.
2. Owner supplies missing client facts and FastMyTrip contract details.
3. Owner reviews Phase 9.2. Only after authorization: commit, merge, deploy or start Client Phase 9.3.

Do not start Phase 9.3, commit, push or deploy from this handoff.
