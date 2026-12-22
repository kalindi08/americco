# Americco Holidays · Homepage review

**22 December 2026 · Owner-approved Flights-first homepage, palette and typography (D-08)**

[Try the homepage](http://127.0.0.1:3100/) · [Compare the six layouts](layouts.html) · [Desktop](home-desktop.jpg) · [Tablet](home-tablet.jpg) · [Mobile](home-mobile.jpg) · [Menu](menu.jpg) · [Itinerary](itinerary.jpg)

Start the [primary checkout](../../README.md#start-locally) and use the [design specification](../DESIGN.md) for new work. The first pair on the layout board shows this homepage. The other five pairs are static proposals for destinations, holiday listings, details, service availability and booking handoff. They are not additional running pages.

## Try the approved flow

1. **Flights** opens on a round trip from New Delhi to Bali. Choose from 16 sample airports, swap cities, change dates or try one way and multi-city (up to four flights). Set the cabin and up to nine travellers. Each infant needs an adult.
2. Choose **Review trip**. Invalid input focuses the first problem. A valid plan opens a summary with **Edit trip** and, for matching destinations, a link to sample holidays. This is a local plan, not a quote or booking request.
3. Switch to **Holidays**, try **Bali + City** and recover with **Show all holidays**. Switch tabs to check that both drafts survive. **Plan a trip** also filters packages by travel style.
4. Browse **Featured destinations** with arrows, dots or a side card. Open the centre itinerary or choose **View all** for all six places. Select a heart, open **Saved** and reload. The shortlist and drafts live only in page memory.

**Still needed:** confirm the logo, photograph rights, content owner, market, languages, currency, support contact and terms before publication. Establish the service matrix and named FastMyTrip contact before enabling any handoff.

## Discovery evidence · DISC-01 to DISC-03 and DISC-06

The review covered public pages and [PRD §2](../PRD.md). No checkout, private account, credential or partner endpoint was tested. Public mentions establish what visitors can see. **Zero services have a verified booking contract for this storefront.**

| Public source | Observed structure | Proposed use |
| --- | --- | --- |
| [Americco Holidays](https://americcoholidays.com/) and [destination directory](https://americcoholidays.com/destination.php) | Trip categories, destination and package navigation, duration and price displays, trip criteria, fare and visa links, company information, blog, gallery and contact | Lead with places and holiday ideas. Review every existing rate, image, claim, link and policy before reuse. |
| [PayMyTravel](https://www.paymytravel.com/) | Service navigation, thematic and geographic discovery, shortlist, account, trips and support | Let guests start with either a place or a style. Keep the initial navigation short. No reference text, assets or layout were imported. |
| [FastMyTrip](https://fastmytrip.com/) | Tours, guides, flight destinations, rail and hotel references, account and booking-related links | Request a written service matrix, exact permitted destinations, sandbox, price and status semantics, and operational responsibilities. Public links supply no allowlist. |

| Service | Supported evidence and current state | Condition for enabling |
| --- | --- | --- |
| Destinations and holiday packages | Americco publishes these categories. Six original local examples demonstrate browsing only. | Owner-approved records, media, dates and terms. Require verified currency, unit, validity and source before showing a price. A booking action also needs a parent mapping. |
| Flights and hotels | Flights is an in-memory planner only. Hotels are absent. The service-page study illustrates a future outage, not the homepage tab. | Require per-service approval and a documented link or session contract. Live fields, fare rules, occupancy and results require matching capabilities. |
| Visa, rail and other assistance | Visa appears in Americco navigation. FastMyTrip mentions rail. No enabled service or supported data exchange is established. | Confirm business owner, scope and process. Keep hidden without an approved route or protected enquiry path. |
| Cruise, forex, bus, cars, activities and other reference categories | A menu label or itinerary theme cannot establish a separately bookable product. | Require explicit scope, supplier, terms and approved mode for each. |
| Contact, guides and enquiries | Local guide explains the preview. No contact data or enquiries are collected. | Verify contact details and support responsibility. Review purpose, consent, retention, encryption, access and abuse controls before capture. |
| Payments, amendments, refunds, returns and status | Proposed parent responsibility for its reservations. No verified handoff or authenticated status source. | Confirm merchant, support, reconciliation and callback responsibilities. No confirmation from a browser return alone. |

[Draft migration map](../migration-map.csv) records paths and review candidates. Priority is a proposed review order. Analytics, canonicals, duplicate URLs, query mappings, complete exports, editorial owners, legal pages, historic image rights, domain, email and hosting access remain unverified. No redirects were configured.

## Visual system · UX-01 and UX-04

Use the [approved tokens and type scale](../DESIGN.md#2-approved-visual-foundation). The header overlays the cover photo with white navigation and the sunrise [mark](../../apps/web/app/icon.svg). The white panel uses teal `#176B6B` for selection and the centred action. The layered destination cards sit on navy `#0C2133` with light teal `#8FD0C6` accents. White package cards lead into the warm `#F8F8F5` guide.

Inter Variable is the interface face. Newsreader Variable is reserved for the headline, section titles and destination names. Both are local. Keep the 1248 px frame, 16 px corners on panels and cards, visible focus on light and dark surfaces and descriptive field errors.

The homepage uses the shared Button and Radix Dialog, Lucide icons, native airport and date controls, keyboard tabs and expandable guide rows. Shared components live in `apps/web/components/ui`; the planner, filters, deck and cards live in `apps/web/features/home`. Photos change only on request. The deck changes instantly; animation awaits the owner's reference. Respect reduced motion for all other feedback.

## Layout and interaction · UX-02, UX-03 and UX-05

| Width | Home behavior |
| --- | --- |
| 320–479 px | Drawer, stacked cities, paired dates, travellers below and centred action. The deck shows one card with neighbouring edges. Single-column grids. |
| 480–767 px | Same search and deck; two-column grids. |
| 768–1023 px | Drawer and visible planning button. Route above dates and travellers, Holidays in one row, five layered photos and two-column grids. |
| 1024–1439 px | Full navigation, one row per flight, five layered photos and three-column grids. |
| 1440 px and up | Centre the same layout at the width cap. Use a wider hero source above 1600 px. |

**Routes and flows** are proposals except for the two running local pages.

- `/` contains both tabs, the manual deck, sample packages, guide and shortlist. The [connection check](http://127.0.0.1:3100/foundation) is a development diagnostic on the same server. Remove development fixtures and notices before launch. Keep noindex while reviewing.
- Destinations → individual place → relevant holidays. Proposed listings use a search field, geographic and style filters, and a mobile drawer. Future catalog routes should preserve non-sensitive filter selections and back navigation. The current search stays in memory.
- Holidays → package → day-by-day itinerary, inclusions, exclusions, cancellation policy and eligibility. Show the summary alongside on desktop and inline on mobile. Show enquiry or review only where enabled. Retain a way back to discovery.
- Live flights, hotels and other service pages require verified capabilities. Use a clear unavailable state with an alternative during outages. Add verified support and policy links when ready.
- Future booking review is separate from **Review trip**. Show verified terms, explain the transition and request explicit continuation. Validate the intent and allowlisted destination server-side. Disable repeated submissions while pending and use idempotency on the server. Revalidate a price where supported. On change, show the previous and current quotes and require fresh agreement. On expiry, restart selection. On failure, allow a safe retry or return to browsing. Show an unverified state until authenticated evidence arrives.
- Future enquiries need minimal fields and server acknowledgment before success. Future staff tools need a separate protected layout with MFA, server authorization and audit. Enquiry and staff screens fall outside this review.

## Photography ledger

Original photographs from the linked creators were available under the [Unsplash License](https://unsplash.com/license) at review. Confirm suitability and any additional rights with the owner before publication. The filenames below identify all responsive variants in [the photo folder](../../apps/web/features/home/photos/). No remote image fetch is required at runtime.

| Asset stem | Photographer and source |
| --- | --- |
| islands | [Mulberry Digital](https://unsplash.com/photos/boats-on-turquoise-maya-bay-water-TejFa7VW5e4) |
| mountains | [Jake Kling](https://unsplash.com/photos/matterhorn-peak-in-zermatt-Xjc0dlFdMKo) |
| valley | [Yasin Onus](https://unsplash.com/photos/hot-air-balloons-flying-over-cappadocias-unique-landscape-at-sunrise-HqwxB80Mzjw) |
| bali | [Guillaume Marques](https://unsplash.com/photos/brown-and-green-temple-near-body-of-water-under-blue-and-white-cloudy-sky-during-daytime-bnMPFPuSCI0) |
| jaipur | [Digvijay Tiwari](https://unsplash.com/photos/hawa-mahal-facade-in-jaipur-hoYdNJdamBY) |
| switzerland | [poli_graphy](https://unsplash.com/photos/snow-capped-matterhorn-reflecting-in-a-tranquil-alpine-lake-dcbzsDTWNBw) |
| dubai | [zarlinaa](https://unsplash.com/photos/burj-khalifa-towers-over-the-dubai-skyline-at-sunset-9n7rZJLWY7o) |
| thailand | [Margo Evardson](https://unsplash.com/photos/a-traditional-thai-boat-floats-in-clear-turquoise-water-6b5IMhP0uIc) |
| cappadocia | [john_cameron](https://unsplash.com/photos/hot-air-balloons-float-over-a-mountainous-landscape-at-sunrise-ihu2T3dzRkA) |
| krabi | [Pratyush Joshi](https://unsplash.com/photos/a-beautiful-beach-scene-with-rock-formations-and-boats-P0I_K9GweNg) |
| temple | [Arya Krisdyantara](https://unsplash.com/photos/pura-ulun-danu-bratan-temple-bali-WbDevcvGhMs) |
| alpine | [Jakub Vavra](https://unsplash.com/photos/a-scenic-view-of-a-valley-with-mountains-in-the-background-oKiAWVJX49w) |

Keep natural color, visible landmarks and readable overlay text. Use portrait or near-square mobile hero crops and panoramic desktop crops. The browser selects one 900, 1600 or 2200 px WebP hero. Cards use 480 and 840 px source widths, fixed geometry, descriptive alternatives and low-priority lazy loading. Load the visible hero first. No automatic slideshow, video or third-party image scripts.

## Local measurements · FR-01, FR-15 and FR-20

Flights-first preview, 22 December 2026. Chromium against the production-mode Compose build on loopback. Three fresh contexts per condition with cache disabled, normal lazy loading and no interaction. PerformanceObserver recorded the initial load through network idle, font readiness and two frames. Results show median largest contentful paint, maximum cumulative layout shift and browser-reported cover transfer size. The last row uses 4× CPU slowdown, 80 ms latency and 4 Mbit/s downstream.

| Viewport | Pixel ratio | Median LCP | Max CLS | Cover |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 2 | 128 ms | 0.0020 | 135 KiB |
| 768 × 1024 | 2 | 136 ms | 0.0019 | 319 KiB |
| 1440 × 930 | 1 | 132 ms | 0.0012 | 319 KiB |
| 390 × 844 throttled | 2 | 748 ms | 0.0184 | 135 KiB |

These are local lab readings, not field results or a direct comparison with the earlier homepage.

Playwright passed 11 homepage and six foundation tests. Checks covered 320–1920 px, Flights selected on entry, keyboard focus, tab drafts, trip validation and review, no submissions, holiday recovery, deck controls, Saved, reduced motion and responsive images. Axe found no violations on Flights at 320, 768 and 1440 px, Holidays at 390 px or the traveller, trip review and itinerary dialogs. All 12 layout frames loaded without horizontal overflow at 320, 390, 768, 821 and 1440 px.

Automated checks do not establish WCAG compliance. Physical Android and iOS, screen readers, other browser engines and field LCP, CLS and INP remain open.
