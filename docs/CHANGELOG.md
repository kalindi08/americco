# Changelog

## 29 December 2026 · Footer payment logos

Removed wallets from the footer. Added the UPI logo and original colour marks for credit cards, debit cards, net banking and bank transfer. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

Released 200 comparison itineraries and three Americco group tours alongside six existing holidays. Enabled staff enquiry intake with an hourly expiry check. Extended deployment checks for pilgrimage pages and brochures. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

Added a CSS-first motion kit, reverse overlay exits, slim route progress, and polish for navigation, cards, flights, forms, itinerary and office selection. Protected homepage surfaces kept their look. [Report](PHASE_9_2_MOTION.md). Phase 9.3 was not started. No commit, push or deploy.

## 29 December 2026 · Americco pilgrimage brochures

Integrated three owner pilgrimage tours, supplied cover photographs, day schedules, programme highlights, group terms, country filters and PDF downloads in the private preview. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

Replaced both directory banners with search and photo filters, restored city photography, fixed clipped itinerary controls and moved package enquiries into a full-width section. Reused the homepage tour carousel for Holiday packages and separated the covers of all 206 preview trips. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

Updated standalone flights, destination selection, flight review, the connected quote form, destination discovery and itineraries. Corrected footer branding and removed the planning and payment copy. Added seven credited photo pairs. [Report and local evidence](UI_REFERENCE_REVIEW.md).

29 December 2026. Kept the 18-photo homepage cover and 3.5-second timing. Changed how the accordion reveals each image and added a compact phone logo and slow-network fallback. [Cover and intro evidence](handoffs/cursor.md#cover-and-mobile-intro).

28 December 2026. Replaced the four-style Plan a trip menu with six photographic links. Added the supplied arrow animation, reduced motion support and a guided enquiry option in the dock. [Picker evidence](handoffs/cursor.md#travel-style-picker).

28 December 2026 · UX-05. VERIFIED locally. The flight planner airplane follows the dotted route and stays centered with reduced motion. [Chrome evidence](handoffs/cursor.md#flight-route-motion).

28 December 2026. Updated only the four-service planner and its supporting search, review and catalogue flows. Added animated non-stop filtering, stay categories, Israel-first package search and bus journey preferences. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Refined interior typography, menus, filter controls, help topics, itinerary navigation, forms and staff review. Added catalogue search, paging and duplicate read protection. Corrected the staff preview skip target. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. Converted foreign holiday comparisons to INR, added 22 sourced per-person comparisons and showed the exchange-rate date on converted prices. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. Enabled all researched holidays in local browsing, Quick view, filters and search. Added the Jerusalem city preview and restored legible text on cards over dark backgrounds. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. Added 93 market references to the research file and 92 to unlocked local drafts. Corrected 38 galleries, added linked credits and replaced public mock artwork with five confirmed membership names. Preserved contact alternatives. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

27 December 2026. Added [Featured destination previews](handoffs/cursor.md#featured-destination-previews) to the deck and expanded grid. Removed the four homepage and footer playback buttons. [Local marquee checks](handoffs/cursor.md#marquee-controls) passed in Chrome.

## 27 December 2026 - Floating dock, local review

Measured label widths, matched the reference hover and scroll timing and fixed pointer targets during resizing. Label rotation resumes after closing a panel. The five mobile shortcuts include raised Support with Call inside. [Dock verification](handoffs/cursor.md#dock-follow-up).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** See [session evidence](handoffs/cursor.md#active-work).

Dated product and documentation changes. Live site remains `bc45e66` unless a later deploy is recorded.

## 26 December 2026 - Storefront fixes, local only

- Restored both footer loops with labelled affiliation examples and general payment options. Added pause and resume.
- Home logo returns to the top without a skeleton. Removed Preview. Featured cards open their destination and retain the flip and swipe interactions. Synchronized intro playback after image decode.
- Updated floating dock hover, keyboard and touch behavior. Added alternate contact paths while phone details are missing.
- Refined inner headers, package and destination cards, itinerary disclosure, contact and holiday forms, staff sign-in, flights and help. Fixed the repeated destination selector.
- [Verification](handoffs/cursor.md#storefront-fixes-and-inner-pages--26-dec-2026) includes the combined production build and two Chrome runs. No deployment.

## 26 December 2026 — catalogue pilot and FastMyTrip discovery

- Applied Alembic `0016` and imported 30 unpublished research drafts with 10/10/10/5 category tags.
- Added staff private preview. Public collections still show only published labelled samples. Selling prices remain absent.
- Recorded public FastMyTrip findings and kept the adapter fail-closed. Sample flights show an inactive Continue to FastMyTrip control.
- No publish, bulk catalogue expansion, live booking, commit, push or deploy. Phase 9.2 was not started.

## 26 December 2026 — permanent project tracking

- Added the requirement inventory, status snapshot, reviewer handoff, pending integrations and production checklist.
- Replaced TASKS statuses with NOT STARTED, IN PROGRESS, IMPLEMENTED, VERIFIED, PARTIAL, BLOCKED, FAILED, DEFERRED and NOT APPLICABLE.
- Recorded overall verified completion as 114 / 255 = 44.7%.
- No application change, commit, push or deploy. Client Phase 9.2 was not started.

## 26 December 2026 — compact homepage search

- Tightened the homepage search panel so Review trip stays on a 1280×720 first screen.
- Raised airport suggestions above Live offers and Discover Israel.
- Restored header and featured-card clickability after the stacking change.
- Rechecked the homepage dock. Local Playwright and browser checks passed. Owner review is open.

## 26 December 2026 — dock scroll and hover

- The dock hides while the page scrolls and returns after idle.
- Hover magnification attaches after mount and releases on leave.

## 26 December 2026 — floating action dock redesign

- Rebuilt the public floating dock as a compact white pill with six colour-coded circular actions and a readable rotating label.
- Restored Call and WhatsApp as visible but inactive actions until verified contacts are configured.
- Labels rotate every 3 seconds, pause on hover or focus, and stay readable without a pale wash or underline.
- Search, callback, plan and support keep their existing behaviour.

## 26 December 2026 — footer gap, branch flags and dock colour

- The navy footer meets the viewport bottom.
- FastMyTrip branch countries show local SVG flags.
- Dock actions keep distinct hues.

## 26 December 2026 — Client Phase 9.1

- Audited public templates on live and local 3200.
- Redesigned underdeveloped public pages on the approved tokens.
- Left the homepage identity, logo and preloader unchanged.
- Phase 9.2 was not started.

## 26 December 2026 — Client Phases 1–8 and Phase 8.5

- Package cards, collections, preview, dock, Explore by Experience, footer, recognition and payment marquees exist locally.
- Phase 8.5 added the missing Explore by Experience surface and recorded verification.
- Ratings, prices, phones, WhatsApp, socials, privacy, real affiliation logos and real payment logos stay unpublished.

## 25 December 2026 — ownership transfer and Milestone 1

- Cursor became the sole development agent.
- Local staff MFA, package review, destination review, 17 unpublished research drafts and local holiday enquiry were added in the Cursor worktree.
- None of that work is on `main` or the live site.

## 23–24 December 2026 — live noindex preview

- `americcoholidays.com` was cut over to the VPS preview.
- Destination drafts stayed unpublished.
- Featured-destination background and homepage autoplay were accepted locally and later reached `main`.

## 22 December 2026 — foundation and approved homepage

- Monorepo, Compose stack, approved Flights-first homepage, catalogue samples, flight milestone 1 and local enquiry intake.
