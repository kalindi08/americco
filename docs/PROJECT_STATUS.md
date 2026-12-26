# Project status

**Last updated:** 26 December 2026, 21:05 IST  
**Current development phase:** Local REVIEW after compact homepage search. Client Phase 9.2 is not started.  
**Worktree:** `C:\Projects\americco-cursor` on `feat/M1-functional-foundation`  
**Latest relevant commit:** `bc45e66`. Nothing on this branch is committed.  
**Primary checkout:** `C:\Projects\americco` remains `main` `bc45e66`.

This file is the live snapshot. Task IDs live in [TASKS.md](TASKS.md). The requirement inventory lives in [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md).

## Verified completion

Rule: VERIFIED / all inventoried requirements except NOT APPLICABLE. BLOCKED, PARTIAL, IMPLEMENTED, FAILED, NOT STARTED and DEFERRED stay in the denominator.

**Overall: 114 / 255 = 44.7%**

| Module | VERIFIED / applicable | Percent |
| --- | ---: | ---: |
| Homepage | 5 / 10 | 50.0% |
| Catalog | 35 / 55 | 63.6% |
| Destinations | 8 / 14 | 57.1% |
| Flights | 1 / 5 | 20.0% |
| Enquiry | 9 / 14 | 64.3% |
| Admin | 2 / 12 | 16.7% |
| Dock and footer | 34 / 45 | 75.6% |
| Integrations | 0 / 17 | 0.0% |
| Security and operations | 2 / 16 | 12.5% |
| Production | 4 / 29 | 13.8% |

Other inventoried modules: discovery and design 0/6 = 0.0%, inner pages 14/23 = 60.9%, deferred growth 0/9 = 0.0%.

Phase 1–8 62/74 = 83.8% and Phase 9.1 31/38 = 81.6% are historical report figures. They excluded BLOCKED items and are not the project completion number.

## Deployment status

- Live site: [https://americcoholidays.com](https://americcoholidays.com) serves `main` `bc45e66` as a noindex preview.
- Local 3200 is ahead of `main` and uncommitted. It holds Milestone 1, client Phases 1–8, Phase 8.5, Phase 9.1, dock work and the compact homepage search pass.
- Production enquiries stay off. FastMyTrip stays mock or disabled. `/admin` and `/staff/login` are absent from the live site.
- No commit, push or deploy is authorized from this tracking pass.

## Completed or locally verified

These items have recorded local checks. They are not live and are not owner-accepted unless noted.

- INF-01, INF-02, COORD-01
- WEB-03 labelled sample catalogue pages
- Compact homepage search, airport-menu stacking, featured destination cards and homepage dock recheck
- Client Phase 1–8 line items that the 8.5 verification recorded as PASS
- Phase 9.1 items that the 9.1 audit recorded as PASS
- Live preview noindex and production enquiries remaining off

## Implemented, awaiting owner review

Local code exists. Owner review is still open. These items are IMPLEMENTED, not VERIFIED.

- AUTH-01 staff MFA and RBAC
- AUDIT-01 local staff audit events
- M1-REV Milestone 1
- CLIENT-P1-8 and CLIENT-P8-5
- CLIENT-P9-1
- DOCK-REDESIGN
- M3-UI compact homepage search

## Outstanding

- Destination, city and attraction create
- Blog, offers and signed image upload
- Assignment, export and deletion for the enquiry queue
- Mail provider and customer notifications
- FastMyTrip handoff, booking review and redirect
- Analytics, hosted CI, monitoring, off-site backups and restore drill
- Legacy redirects, staging UAT and owner handover
- Client Phases 9.2–9.10
- Flight URL write-back, traveller-dialog honesty, secondary nav alignment and directory loading headings

## Blocked

- DISC-01, PARTNER-POC, PARTNER-01, BOOK-04, BOOK-06, M5-FMT: FastMyTrip contract
- REL-02: further production deploy, DNS or indexing
- `/privacy`, production enquiries, verified prices, published Israel and pilgrimage packages
- Verified phones, WhatsApp, socials, affiliation logos and FastMyTrip payment methods
- Customer accounts, `/wishlist` and standalone `/search`
- Missing destination photographs and verified guides

## Known bugs and leftovers

See [BUG_TRACKER.md](BUG_TRACKER.md).

Open items include inactive Call and WhatsApp, CMS-01 catalog 429 flake, dock mid-page overlap, mixed city cards, customize duplicate destination fields, help invitation copy, `format:check` on unchanged `LogoLoop.css`, unverified production sample-mark hiding in a browser, and physical devices.

## Missing client information

The 12 publication blockers remain in [reports/client-requirements.md](reports/client-requirements.md).

## Pending integrations

See [PENDING_INTEGRATIONS.md](PENDING_INTEGRATIONS.md): FastMyTrip, mail, KMS, analytics, phones, WhatsApp, affiliations and payment marks.

## Recommended next development phase

Do not start a new phase without owner authorization.

Recommended next work, in order:

1. Owner review of the local 3200 stack, including compact homepage search.
2. Client content and FastMyTrip contract decisions that unblock publication.
3. Client Phase 9.2 motion polish, if the owner authorizes it.

Client Phase 9.2 was not started.
