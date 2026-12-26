# Project handoff

**Last updated:** 26 December 2026, 21:05 IST  
**Reviewer audience:** owner or later developer. No secrets, credentials, customer data or environment values are recorded here.

## Overview

Americco Holidays is a guest-first travel storefront for [americcoholidays.com](https://americcoholidays.com). FastMyTrip remains the parent booking platform. The live site is a noindex preview on `main` `bc45e66`. Local work in `C:\Projects\americco-cursor` on `feat/M1-functional-foundation` is uncommitted and ahead of `main`.

Current phase: local REVIEW after compact homepage search. Client Phase 9.2 is not started. Overall verified completion is 114 / 255 = 44.7%. See [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Stack

- Frontend: Next.js 16 App Router, React 19, TypeScript, Tailwind, shadcn/Radix
- API: FastAPI, Pydantic, Uvicorn
- Data: PostgreSQL, SQLAlchemy, Alembic, Redis
- Local run: Docker Compose. Cursor stack uses project `americco-cursor`, web 3200, API 8100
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
| Client Phases 9.2–9.10 | Not started |
| FastMyTrip handoff | Blocked on DISC-01 |

## Client requirements

The full inventory is [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md). Missing business information is [reports/client-requirements.md](reports/client-requirements.md). Unfinished IDs stay visible in [TASKS.md](TASKS.md).

## Frontend

Live homepage: Flights-first hero, service tabs, destination deck, six labelled sample journeys, owner logo. Local 3200 also has collections, Explore by Experience, redesigned inner pages, a six-action dock and compact homepage search. Call and WhatsApp stay inactive until verified numbers exist. Sample affiliation and payment marks stay labelled locally and are coded to hide in production. A production browser pass of that hiding is not recorded.

Homepage search after the compact pass: Review trip stays on a 1280×720 first screen. Airport suggestions paint above homepage marquees. Featured destination cards open the sample itinerary or country page.

## Backend

Public catalogue reads are published-only. Enquiry intake encrypts contact fields and uses an insert-only role. Local staff auth, package review, destination review, newsletter and affiliation APIs exist only in the Cursor worktree. Production collection stays off. FastMyTrip routes stay disabled unless the development mock is configured.

## Database

Owner / `main` stack historically Alembic `0004`. Cursor worktree Alembic head is `0015` (`0001`–`0015` present). Migrations are additive. 192 countries, 85 cities and 3 attractions remain `review`. 17 research packages stay unpublished. Six labelled sample packages remain the public catalogue.

## Admin and auth

Staff MFA, sessions, RBAC, package review, destination review and a masked enquiry queue exist locally. `/staff/login` and `/admin` are 404 on the live site. Destination create, blog editor, media upload, enquiry assignment, export and deletion remain open. Customer accounts are deferred.

## Payments and booking

Americco does not take customer payments and does not implement a payment gateway. Booking review, FastMyTrip redirect and parent status are blocked. Browser return must never confirm a booking. Sample payment marks are labelled previews, not accepted methods.

## Content

Published commercial facts are absent. Ratings, discounts, verified prices, office addresses, phones, socials, affiliations, company history and most destination photographs stay unpublished rather than invented. `/privacy` is unpublished. Terms wording still needs legal-entity confirmation.

## Security and performance

Local field encryption uses AES-256-GCM with a local key. KMS, rotation, retention approval and `/privacy` remain open. Catalogue and enquiry rate limits exist. Combined Playwright can still 429 the catalog quota and then render an unavailable package as HTTP 200. Off-site backups, monitoring, OWASP audit and load testing are unfinished. Performance and full QA are Phases 9.6 and 9.7.

## Tests

Recorded local evidence lives in the Cursor handoff and the Phase 1–8 / 9.1 reports. Recent compact-homepage checks: lint, typecheck, Compose rebuild on 3200, homepage/marquee/dock Playwright 48/48, and browser confirmation of Review trip, airport stacking, featured cards and homepage dock. Physical devices remain unverified. This tracking pass ran no application tests because no application code changed.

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

## Pending work

See [PROJECT_STATUS.md](PROJECT_STATUS.md), [BUG_TRACKER.md](BUG_TRACKER.md), [PENDING_INTEGRATIONS.md](PENDING_INTEGRATIONS.md) and [TASKS.md](TASKS.md).

## Next actions

1. Owner reviews the local 3200 stack.
2. Owner supplies missing client facts and FastMyTrip contract details.
3. Only after authorization: commit, merge, deploy or start Client Phase 9.2.

Do not start Phase 9.2, commit, push or deploy from this handoff.
