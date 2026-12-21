# Americco Holidays · Homepage review

**22 December 2026 · Proposed direction · Owner review pending**

[Try the homepage](http://127.0.0.1:3000/) · [Compare the six layouts](layouts.html) · [Desktop](home-desktop.jpg) · [Tablet](home-tablet.jpg) · [Mobile](home-mobile.jpg) · [Menu](menu.jpg) · [Itinerary](itinerary.jpg)

Open the layout HTML directly from the working copy. The first pair links to full-page screenshots. The other five pairs are static wireframes using local photos and system type. Use the running homepage to judge final font rendering and interaction. [Startup and test commands](../../README.md) cover the existing Compose project.

## What to review

1. Decide whether the sun and mountain mark, warm white surfaces and serif headlines feel right for Americco. Compare the hero at 390 and 1440 px. This is a proposal under D-08, including the larger headline experiment.
2. Try **Plan a trip → Beach**. Then search for **Bali + City**, recover with **Show all holidays** and save an itinerary. Open **Saved**, then refresh. The shortlist lives in memory for this page only.
3. Review the order of destination, style and duration. Dates and passenger counts would suggest a live search the site cannot yet offer. Confirm which products should be discoverable, enquiry-only or absent at launch.
4. Confirm the content owner, target market, languages, currency, support contact, terms and photograph rights before turning the examples into a catalog. Identify the FastMyTrip contact who can authorize the transition and specify each service.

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
| Flights and hotels | FastMyTrip describes these products publicly. Americco has a fare link. The wireframes show the unavailable state only. | Per-service approval, documented link or session contract. Search fields, fare rules, occupancy and results require matching documented capabilities. |
| Visa, rail and other assistance | Visa appears in Americco navigation. FastMyTrip mentions rail. No enabled service or supported data exchange is established. | Confirm business owner, scope and process. Keep hidden without an approved route or protected enquiry path. |
| Cruise, forex, bus, cars, activities and other reference categories | A menu label or itinerary theme cannot establish a separately bookable product. | Require explicit scope, supplier, terms and approved mode for each. |
| Contact, guides and enquiries | Local guide explains the preview. No contact data or enquiries are collected. | Verify contact details and support responsibility. Review purpose, consent, retention, encryption, access and abuse controls before capture. |
| Payments, amendments, refunds, returns and status | Proposed parent responsibility for its reservations. No verified handoff or authenticated status source. | Confirm merchant, support, reconciliation and callback responsibilities. No confirmation from a browser return alone. |

[Draft migration map](../migration-map.csv) records paths and review candidates. Priority is a proposed review order. Analytics, canonicals, duplicate URLs, query mappings, complete exports, editorial owners, legal pages, historic image rights, domain, email and hosting access remain unverified. No redirects were configured.

## Visual system · UX-01 and UX-04

Carry the original A, mountain and sunrise symbol from the foundation into the header and footer. Use the [SVG mark](../../apps/web/app/icon.svg) with the two-line Inter wordmark. Keep one sun diameter clear around the symbol. Use the mark alone for the browser icon. Keep sentences short and direct. Prefer named stops, duration and a concrete next action to claims about quality, scarcity or savings.

| Role | Proposal |
| --- | --- |
| Surface | White #FFFFFF for the header, finder and cards. Warm #F8F8F5 for the guide and quiet backgrounds. Use #DCE4E7 dividers and a single soft shadow for the raised finder. |
| Text | Ink #132638 and muted #52616B. Inter Variable at 16 px for reading, 14–15 px for metadata and key labels. Aim for 65 characters per line of body copy. |
| Brand and actions | Navy #123D54, deep teal #176B6B and a small decorative sun #E3A461. White on dark primary controls. Success #17643D, warning #9A5300 and error #B42318 always paired with words. |
| Editorial type | Locally bundled Newsreader Variable for hero, section headings and destinations. Italic only on the second hero line. The prototype tests 46–64 px mobile, 72 px tablet and 76–102 px desktop heroes, larger than the [design draft](../DESIGN.md). Section titles are 26–46 px. Approve this exception or reduce the scale before broad use. |
| Geometry | 4 px base. Prefer 8, 12, 16, 24 and 32 px internal gaps and 48–80 px section spacing. Frame up to 1248 px, fluid 16–64 px gutters. Use 9 px button and 16 px card corners. Round only compact icon controls. |
| Focus and feedback | A 3 px #006D77 outline with 4 px offset, or white backed by navy over photos. Aim for 44 px targets. Use explicit field names, pressed and expanded states, polite result count, visible reset and keyboard return. |
| Motion | User-controlled photos with no timer. 150 ms icon response, 180 ms dialog entrance and 300 ms, 1.035× photo enlargement on hover-capable devices only. Reduced motion removes transitions, entrance and enlargement. No motion package was needed. |

Use the existing shadcn/ui Button and Radix Slot, a shared Radix Dialog wrapper for drawers and details, Lucide icons, native selects and native expandable guide rows. The finder gives each select the entire visible field as a target. Shared pieces live in `apps/web/components/ui`. The finder, cards, spotlight, photography and in-memory filters stay in `apps/web/features/home`. Preserve native keyboard behavior and avoid collecting or persisting travel data in the preview.

## Layout and interaction · UX-02, UX-03 and UX-05

| Width | Home behavior |
| --- | --- |
| 320–479 px | Single column, drawer, compact hero, full-width destination, style and length side by side, full-width action. |
| 480–767 px | Two cards when space permits. Keep stacked search and compact header. |
| 768–1023 px | Two-column cards, drawer and visible planning button. Put search on one row. Hide field icons where needed. |
| 1024–1439 px | Full navigation, four destinations and three packages per row. |
| 1440 px and up | Center the same grid at the width cap. Use a wider hero source above 1600 px. |

**Routes and flows** are proposals except for the two running local pages.

- `/` takes a guest from a photo or filter to a sample itinerary and temporary shortlist. An empty result offers a direct reset. The **Preview** control, itinerary text and footer identify the demo. The travel guide is a preview FAQ. The connection test, fictional coastline, mock notice and retry remain at [the foundation page](http://127.0.0.1:3000/foundation). Remove the development entry points and fixtures before public launch. Keep noindex while reviewing.
- Destinations → individual place → relevant holidays. Proposed listings use a search field, geographic and style filters, and a mobile drawer. Future catalog routes should preserve non-sensitive filter selections and back navigation. The current search stays in memory.
- Holidays → package → day-by-day itinerary, inclusions, exclusions, cancellation policy and eligibility. Show the summary alongside on desktop and inline on mobile. Show enquiry or review only where enabled. Retain a way back to discovery.
- Flights, hotels and services remain hidden. If approved, expose only the relevant service fields. Use a clear unavailable state with another path to browse during outages. Support, company, guides, policy pages and verified contact channels belong in secondary navigation once ready.
- Review → show verified terms, explain the transition and request explicit continuation. Validate the intent and allowlisted destination server-side. Disable repeated submissions while pending and use idempotency on the server. Revalidate a price where supported. On change, show the previous and current quotes and require fresh agreement. On expiry, restart selection. On failure, allow a safe retry or return to browsing. Show an unverified state until authenticated evidence arrives.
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

Chromium against the production-mode Compose web build on loopback. Three fresh browser contexts per condition, cache disabled, no interaction. The table uses median largest contentful paint and maximum observed cumulative layout shift over the initial load. The final row uses 4× CPU slowdown, 80 ms latency and 4 Mbit/s downstream. PerformanceObserver collected paint and shift entries through network idle plus 450 ms. Transfer sizes include browser-reported response overhead.

| Viewport | Pixel ratio | Median LCP | Max CLS | Cover |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 2 | 120 ms | 0 | 135 KiB |
| 768 × 1024 | 2 | 168 ms | 0 | 319 KiB |
| 1440 × 930 | 1 | 152 ms | 0.0020 | 319 KiB |
| 390 × 844 throttled | 2 | 1640 ms | 0.00044 | 135 KiB |

The first throttled median was 2428 ms. The smaller mobile cover and low priority on cards brought the second median to 1640 ms. Scripts transferred about 179 KiB. Initial transfers including nearby lazy images reached about 1.7 MiB at tablet density. Revisit card budgets with real catalog assets.

Playwright exercised seven widths between 320 and 1920 px, keyboard skip navigation, focus containment and return, Escape, the photo controls, card expansion, shortlist reset, no-match recovery, reduced motion, select size, responsive image selection and same-origin requests. Automated axe checks covered the homepage at 320, 768 and 1440 px and an open itinerary. The six foundation checks also ran. All 12 layout frames loaded without horizontal overflow at 320, 390, 768, 821 and 1440 px. Automated checks do not establish WCAG compliance. Physical Android and iOS, screen readers, other browser engines, field LCP, CLS and INP remain open.
