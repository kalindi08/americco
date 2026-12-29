# Project status

## 29 December 2026 · Arabic preloader greeting

VERIFIED locally. The introduction now shows six greetings with unchanged total duration. [Evidence](handoffs/cursor.md#arabic-preloader-greeting).

## 29 December 2026 · Back navigation and morphing carousel arrows

VERIFIED locally at port 3104. Returning to a package or destination preserves the selected card, filters, pagination, sorting and carousel position. Homepage controls are unchanged. Physical Android hardware remains untested. [Evidence](handoffs/cursor.md#back-navigation-and-morphing-carousel-arrows).

## 29 December 2026 · Footer payment logos

CP8-01 through CP8-06 · VERIFIED on the public site. Five colour marks replace the six previous footer icons. Wallets removed. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

VERIFIED on the public site at 741ab82. The holiday directory shows 209 trips and the pilgrimage collection includes all three Americco brochures. Enquiries go to the staff inbox. Online purchase and live fares remain unavailable. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

CLIENT-P9-2 is IMPLEMENTED locally. Chrome checked menus, reverse exits, cards, flights, itinerary, reduced motion and overflow 56/56. Owner review remains open. [Report](PHASE_9_2_MOTION.md). Phase 9.3 was not started.

## 29 December 2026 · Americco pilgrimage brochures

Three owner tours added to the local preview with 31 itinerary days, adult and under-12 INR rates, downloads and enquiry links. Verified in desktop and emulated phone Chrome. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

VERIFIED locally. Chrome displayed 206 distinct package covers and loaded 378 gallery files. Both directory filters, the homepage carousel and package forms were exercised on desktop and emulated mobile. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

Implemented nine approved responsive views and both footer edits locally. Verified the affected routes with Chrome, axe, the local mock API and the production build. Physical-device and production acceptance remain open. [Report and local evidence](UI_REFERENCE_REVIEW.md).

29 December 2026. WEB-02 cover transitions and the branded phone intro passed local Chrome checks including rotation, stalled images and reduced motion. [Cover and intro evidence](handoffs/cursor.md#cover-and-mobile-intro).

28 December 2026. The [local homepage](http://127.0.0.1:3100/) has a six-style travel picker. [Desktop](audit/plan-1440.png) and [mobile](audit/plan-390.png) are verified in Chrome. [Picker evidence](handoffs/cursor.md#travel-style-picker).

28 December 2026. The [local homepage](http://127.0.0.1:3100/) includes the new flight, stay, holiday and bus forms. Review the [Chrome captures](audit/widget-review.html). [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Interior routes and the local staff approval overview are available on [port 3100](http://127.0.0.1:3100/holidays). Homepage and Featured Destinations unchanged in this pass. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. The local website displays 265 INR comparisons across 206 itineraries. The protected Jerusalem record and public API remain unchanged. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. The [local directory](http://127.0.0.1:3100/holidays) shows 206 listings. Verified 200 research detail pages and nine Jerusalem trips. Public API visibility is unchanged. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. All 200 research drafts now have sourced market evidence. 199 have database observations and one locked record has separate evidence. The five owner-confirmed memberships now appear as text. The six public samples are unchanged. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

27 December 2026. Added [Featured destination previews](handoffs/cursor.md#featured-destination-previews) to the deck and expanded grid. Removed the four homepage and footer playback buttons. [Local marquee checks](handoffs/cursor.md#marquee-controls) passed in Chrome.

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** Unpublished research drafts and a fail-closed partner adapter on local `main`. See [session evidence](handoffs/cursor.md#active-work).

**Last updated:** 29 December 2026<br>
**Current development phase:** Local REVIEW after Client Phase 9.2 motion polish. CLIENT-P9-2 is IMPLEMENTED locally. Phase 9.3 is not started.<br>
**Worktree:** `C:\Projects\americco` on `main`<br>
**Latest relevant commit:** `d7f35d0`, matching `origin/main`. Phase 9.2 motion changes are uncommitted.<br>
**Primary checkout:** `C:\Projects\americco` remains `main` `d7f35d0`.

This file is the live snapshot. Task IDs live in [TASKS.md](TASKS.md). The requirement inventory lives in [CLIENT_REQUIREMENTS.md](CLIENT_REQUIREMENTS.md).

## Verified completion

Rule: VERIFIED / all inventoried requirements except NOT APPLICABLE. BLOCKED, PARTIAL, IMPLEMENTED, FAILED, NOT STARTED and DEFERRED stay in the denominator.

**Overall: 126 / 255 = 49.4%**

| Module | VERIFIED / applicable | Percent |
| --- | ---: | ---: |
| Homepage | 5 / 10 | 50.0% |
| Catalog | 35 / 55 | 63.6% |
| Destinations | 9 / 14 | 64.3% |
| Flights | 2 / 5 | 40.0% |
| Enquiry | 10 / 14 | 71.4% |
| Admin | 2 / 12 | 16.7% |
| Dock and footer | 37 / 45 | 82.2% |
| Integrations | 0 / 17 | 0.0% |
| Security and operations | 2 / 16 | 12.5% |
| Production | 7 / 29 | 24.1% |

Other inventoried modules: discovery and design 0/6 = 0.0%, inner pages 17/23 = 73.9%, deferred growth 0/9 = 0.0%.

Phase 1–8 62/74 = 83.8% and Phase 9.1 31/38 = 81.6% are historical report figures. They excluded BLOCKED items and are not the project completion number.

## Deployment status

- Live site: [https://americcoholidays.com](https://americcoholidays.com) serves the public catalogue release `741ab82`. This Phase 9.2 pass did not re-deploy.
- Local Compose project `americco-local` uses web `127.0.0.1:3200` and API `127.0.0.1:8100`. Local `main` is `d7f35d0` with uncommitted Phase 9.2 motion work.
- FastMyTrip stays mock or disabled. Live handoff is off.
- No commit, push or deploy is authorized from this tracking pass.

## Dock follow-up on 27 December

[Desktop recording](audit/dock-desktop.webm) and [mobile recording](audit/dock-mobile.webm) are local to this checkout. The revised preview on port 3100 passed 19 Chrome dock tests and all 30 pointer transitions. Below 992 px the five shortcuts include a raised Support button with Call inside. Physical device checks and verified phone numbers remain open. [Dock verification](handoffs/cursor.md#dock-follow-up).

## Local storefront review on 26 December

Chrome passed 41 dock, footer and home checks plus 26 inner-page checks. The production build, lint, formatting, type checks, 129 web unit tests and 211 non-integration API tests passed. [Local comparisons](audit/storefront-review.html) and [evidence](handoffs/cursor.md#storefront-fixes-and-inner-pages--26-dec-2026) cover the 3100 review build. Owner-confirmed names have since replaced sample associations.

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
- CLIENT-P9-2
- DOCK-REDESIGN
- M3-UI compact homepage search
- Unpublished catalogue with 200 research drafts, Alembic `0016`, staff preview
- FastMyTrip public discovery and fail-closed adapter foundation

## Outstanding

- Destination, city and attraction create
- Blog, offers and signed image upload
- Assignment, export and deletion for the enquiry queue
- Mail provider and customer notifications
- FastMyTrip handoff, booking review and redirect
- Analytics, hosted CI, monitoring, off-site backups and restore drill
- Legacy redirects, staging UAT and owner handover
- Client Phases 9.3–9.10
- CLIENT-P9-2 owner review, physical devices, Firefox and WebKit
- Flight URL write-back, traveller-dialog honesty, secondary nav alignment and directory loading headings

## Blocked

- DISC-01, PARTNER-POC, PARTNER-01, BOOK-04, BOOK-06, M5-FMT: FastMyTrip contract. Public pages were reviewed; no authorized API or sandbox exists
- REL-02: further production deploy, DNS or indexing
- `/privacy`, production enquiries, verified prices, published Israel and pilgrimage packages
- Verified phones, WhatsApp, socials, affiliation logos and FastMyTrip payment methods
- Customer accounts, `/wishlist` and standalone `/search`
- Missing destination photographs and verified guides

## Known bugs and leftovers

See [BUG_TRACKER.md](BUG_TRACKER.md).

Open items include verified phone and WhatsApp numbers, real affiliation marks, channel-specific payment evidence, CMS-01-429 under load, broader navigation alignment and physical device checks.

## Missing client information

The 12 publication blockers remain in [reports/client-requirements.md](reports/client-requirements.md).

## Pending integrations

See [PENDING_INTEGRATIONS.md](PENDING_INTEGRATIONS.md): FastMyTrip, mail, KMS, analytics, phones, WhatsApp, affiliations and payment marks.

## Recommended next development phase

Do not start a new phase without owner authorization.

Recommended next work, in order:

1. Owner review of the local 3200 stack, including the unpublished catalogue pilot and FastMyTrip discovery.
2. Owner content, licence review and FastMyTrip contract decisions that unblock publication.
3. Owner review of Client Phase 9.2 motion polish. Do not start Phase 9.3 or the remaining catalogue bulk set without a new assignment.

Client Phase 9.2 is IMPLEMENTED locally. Phase 9.3 was not started.
