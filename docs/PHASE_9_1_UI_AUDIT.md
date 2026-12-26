# Phase 9.1 — Website-wide UI audit · 26 December 2026

**Scope.** Visual audit and premium redesign of underdeveloped public templates on local [http://127.0.0.1:3200/](http://127.0.0.1:3200/). This is client Phase 9.1 only. Phases 9.2–9.10 were not started.

**Worktree.** `C:\Projects\americco-cursor` on `feat/M1-functional-foundation`. Primary checkout stays `main` `bc45e66`. Nothing was committed, pushed or deployed.

**Comparisons.**

- Live [https://americcoholidays.com/](https://americcoholidays.com/) still serves `main` `bc45e66`. It does not include local Phases 1–8 or this 9.1 redesign.
- Local 3200 is the Cursor worktree after the 9.1 layout pass.
- The three supplied boards were composition references only. The approved logo, Inter + Newsreader, and tokens `--navy #0C2133`, `--accent #176B6B`, `--background #F8F8F5` and `--sun #E3A461` stay in place. `apps/web/app/globals.css` was not edited.

**Scoring.** Each listed requirement is PASS, PARTIAL, FAIL, BLOCKED, NOT VERIFIED or NOT APPLICABLE. The phase percentage is PASS divided by applicable items, excluding BLOCKED and NOT APPLICABLE. PARTIAL, FAIL and NOT VERIFIED stay in the denominator.

Evidence lives under [`docs/audit/phase-9.1/`](audit/phase-9.1/). Before captures cover live and local at 1440 and 390. After captures cover the redesigned local templates at 1440 and 390.

## Summary

| Group                       |   PASS | PARTIAL |  FAIL | NOT VERIFIED | BLOCKED |   N/A |
| --------------------------- | -----: | ------: | ----: | -----------: | ------: | ----: |
| Inventory and missing pages |      2 |       0 |     0 |            0 |       4 |     0 |
| Shared system and honesty   |      6 |       1 |     0 |            0 |       0 |     0 |
| Priority templates          |     12 |       2 |     0 |            0 |       2 |     0 |
| Remaining public pages      |      8 |       1 |     0 |            1 |       0 |     0 |
| Responsive and evidence     |      3 |       1 |     0 |            1 |       0 |     0 |
| **All listed items**        | **31** |   **5** | **0** |        **2** |   **6** | **0** |

The overall figure is 31 PASS / 38 applicable items = **81.6%**. Six BLOCKED content or product-scope items stay outside that percentage.

## Live vs local

| Surface            | Live `americcoholidays.com`                | Local 3200 after 9.1                                                                                                                                  |
| ------------------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Homepage           | Approved Flights-first homepage on `main`  | Same approved homepage. Logo, preloader, hero, nav, marquees, destination stack, collections, experience carousel, dock and footer were left in place |
| `/experiences`     | 404                                        | Photographic category directory                                                                                                                       |
| `/packages/israel` | 404                                        | Empty collection with recovery actions                                                                                                                |
| Contact            | Mountain hero, nested cards, enquiries off | Navy band, split photograph and two-step form. Local test enquiries on                                                                                |
| Offices            | Static Natural Earth map                   | Country list, selectable map and selected-country panel. Addresses stay unpublished                                                                   |
| Customize          | Large photo hero, then a narrow form card  | Split photograph and destination chooser. Mobile puts the form first                                                                                  |

## Inventory

Public templates opened on local 3200: `/`, `/destinations`, `/destinations/region/[slug]`, country, city, attraction, `/holidays`, `/holidays/[slug]`, `/packages/[collection]` for israel, trending, india, international and pilgrimage, `/experiences`, `/experiences/[slug]`, `/flights`, `/our-offices`, `/our-offices/[country]`, `/about`, `/contact`, `/customize`, `/help`, `/terms`, `/newsletter/unsubscribe`, `/foundation`, 404 and staff `/staff/login`. Admin stayed out of the public redesign.

Dynamic samples: Indonesia complete country, United Arab Emirates long name, Bali complete city, Goa missing photo, New Delhi sparse, London missing photo, Louvre Museum attraction, empty Israel and pilgrimage, family experience empty, beach experience with one published sample.

Missing customer surfaces recorded, not fabricated:

- No customer login, signup, password reset, profile or enquiry-history pages. Staff `/staff/login` remains the only login.
- Saved holidays stay on the homepage session shortlist. There is no `/wishlist` route.
- `/privacy` is unpublished.
- Dock search is the site search surface. There is no standalone `/search` page.

## Shared system · 6 PASS, 1 PARTIAL

| Requirement                         | Status  | Evidence                                                                                                                                                                                                                           |
| ----------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Approved tokens, type and logo      | PASS    | Inner pages keep Inter, Newsreader, navy, accent, ivory and sun. Homepage identity unchanged                                                                                                                                       |
| Shared recovery and empty states    | PASS    | Collection, experience, 404 and missing-guide notices use `recovery-panel` or `catalog-notice`                                                                                                                                     |
| Forms and enquiry craft             | PASS    | Contact and customize reuse `HolidayEnquiryForm`. Nested form cards were removed inside the enquiry panel                                                                                                                          |
| Breadcrumbs, heroes, missing photos | PASS    | Country and city pages keep cinematic heroes when a reviewed photo exists. Goa, London, New Delhi and Louvre use the navy band rather than a stand-in image                                                                        |
| Legal measure                       | PASS    | Terms body stays within a readable measure and keeps the owner wording plus contents                                                                                                                                               |
| No second design system             | PASS    | Mockup wordmark, invented office copy and inaccurate pins were not adopted                                                                                                                                                         |
| Dock overlap on mid-page actions    | PARTIAL | Overflow is clean at 320–1920. The floating dock still covers some mid-page controls, including contact date fields at 390 and the office panel actions until the page is scrolled. Extra catalog-body padding protects the footer |

## Priority templates · 12 PASS, 2 PARTIAL, 2 BLOCKED

| Requirement                                         | Status  | Evidence                                                                                                                                                                  |
| --------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Offices country selection                           | PASS    | Choosing United Kingdom in the browser updated the list, map highlight and panel heading. GEO-01 still finds five Explore office links and five unpublished-address notes |
| Offices keep Natural Earth geometry                 | PASS    | Existing marker coordinates remain US 228,142; GB 494,100; KE 606,249; IN 719,189; SG 788,246                                                                             |
| Offices distinguish unpublished addresses           | PASS    | Panel and list state city and contact as to be confirmed. Landmark photographs are not used as FastMyTrip premises                                                        |
| Contact split enquiry                               | PASS    | Desktop: photograph and two-step form. Mobile: form before the photograph                                                                                                 |
| Customize split enquiry                             | PASS    | `/customize` and `/customize?destination=india` keep the holiday form after a country is chosen. LEAD-01 passed                                                           |
| Destination cinematic templates                     | PASS    | Indonesia, UAE, Bali and Southeast Asia keep photo heroes, breadcrumbs, draft notes and fact panels                                                                       |
| Hide empty destination facts                        | PASS    | Sparse city and attraction pages omit empty guide blocks and keep honest “no guide yet” copy                                                                              |
| Directory filters and card rhythm                   | PASS    | `/destinations` keeps search, continent, region and interest. Region pages keep photographed country cards                                                                |
| Collection identity                                 | PASS    | Israel, India, international, pilgrimage and trending listings keep distinct heroes. Collection filters now sit in four columns, including Sort                           |
| Empty collection recovery                           | PASS    | Israel and pilgrimage stay empty and offer Customize a trip plus sample holidays                                                                                          |
| Experience pages                                    | PASS    | `/experiences` keeps photographic category cards. Family stays empty and offers a customized request. Beach shows the published Krabi sample                              |
| Package detail quote                                | PASS    | Krabi detail keeps gallery, honest price notice, Request a quote and a mobile quote bar                                                                                   |
| Destination mixed city cards                        | PARTIAL | A city list uses a photo card only when that city has a reviewed photograph. Jakarta remains a text card beside photographed Bali. No stand-in images were added          |
| Customize duplicate destination fields              | PARTIAL | After a country is chosen, the GET chooser and the holiday form both show Destination. The holiday form still works                                                       |
| Published Israel and pilgrimage packages            | BLOCKED | Research drafts stay unpublished. Empty states stay honest                                                                                                                |
| Missing destination photographs and verified guides | BLOCKED | Goa, London, New Delhi and Louvre have no reviewed hero photograph. Content fill belongs to Phase 9.5                                                                     |

After: [desktop offices](audit/phase-9.1/after/desktop/local-offices.png), [mobile offices](audit/phase-9.1/after/mobile/local-offices.png), [desktop contact](audit/phase-9.1/after/desktop/local-contact.png), [mobile contact](audit/phase-9.1/after/mobile/local-contact.png), [desktop customize](audit/phase-9.1/after/desktop/local-customize.png), [desktop country](audit/phase-9.1/after/desktop/local-country.png), [desktop Israel](audit/phase-9.1/after/desktop/local-israel.png). Before: [local offices](audit/phase-9.1/before/desktop/local-offices.png), [local contact](audit/phase-9.1/before/desktop/local-contact.png), [live contact](audit/phase-9.1/before/desktop/live-contact.png).

## Remaining public pages · 8 PASS, 1 PARTIAL, 1 NOT VERIFIED

| Requirement                    | Status       | Evidence                                                                                                              |
| ------------------------------ | ------------ | --------------------------------------------------------------------------------------------------------------------- |
| About without invented history | PASS         | Editorial 01/02/03 steps. Company history, licences and awards stay unpublished                                       |
| Help grouping                  | PASS         | Topic list and FAQ accordion. Search stays on the photographic hero                                                   |
| Help still-need-help copy      | PARTIAL      | The quote invitation still says holiday quote storage is not a separate approved form. The contact route itself works |
| Terms                          | PASS         | Owner document, contents and section jumps. WEB-06 passed                                                             |
| Flights                        | PASS         | Sample-fare honesty, compact banner and existing search logic. WEB-05 passed at 320–1440                              |
| 404 recovery                   | PASS         | Branded recovery actions: destinations, holidays, customize, homepage                                                 |
| Staff login craft              | PASS         | Shared form panel. Customer accounts stay out of this preview. Admin was not redesigned                               |
| Homepage consistency           | PASS         | Homepage screenshot still shows the approved Flights-first hero, search panel and header                              |
| Unsubscribe and foundation     | PASS         | Both pages keep their existing honest copy and controls                                                               |
| Error page runtime             | NOT VERIFIED | `error.tsx` now uses the same recovery panel. This pass did not force a production error boundary                     |

After: [desktop about](audit/phase-9.1/after/desktop/local-about.png), [desktop help](audit/phase-9.1/after/desktop/local-help.png), [desktop terms](audit/phase-9.1/after/desktop/local-terms.png), [desktop 404](audit/phase-9.1/after/desktop/local-not-found.png), [desktop home](audit/phase-9.1/after/desktop/local-home.png).

## Responsive and evidence · 3 PASS, 1 PARTIAL, 1 NOT VERIFIED

| Requirement                                  | Status       | Evidence                                                                                                                                                                          |
| -------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Overflow 320–1920                            | PASS         | `after-results.json` reports no overflow on `/`, destinations, Indonesia, Bali, holidays, Krabi, Israel, experiences, flights, offices, contact, customize, about, help and terms |
| Before and after screenshots                 | PASS         | 98 before captures and 66 after captures                                                                                                                                          |
| Long names and filters                       | PASS         | United Arab Emirates hero wraps. Collection and destination filters remain usable at 390                                                                                          |
| Dock clearance on every mid-page control     | PARTIAL      | See shared-system dock note                                                                                                                                                       |
| Physical devices, Firefox and WebKit for 9.1 | NOT VERIFIED | This pass used Chromium viewports and the IDE browser                                                                                                                             |

## Missing pages · BLOCKED

| Surface                                                 | Status  | Note                                             |
| ------------------------------------------------------- | ------- | ------------------------------------------------ |
| Customer login, signup, reset, profile, enquiry history | BLOCKED | Guest-first MVP. Staff login is the only sign-in |
| `/wishlist`                                             | BLOCKED | Session Saved remains on the homepage            |
| `/privacy`                                              | BLOCKED | Unpublished pending DISC-05                      |
| Standalone `/search`                                    | BLOCKED | Dock search is the current search surface        |

## Logged for later phases, not done here

| Phase | Item                                                                        |
| ----- | --------------------------------------------------------------------------- |
| 9.2   | Motion polish. Office map selection is functional, not animated             |
| 9.3   | Scroll performance                                                          |
| 9.4   | Skeleton system                                                             |
| 9.5   | Destination photographs, verified guides, office addresses, company history |
| 9.6   | Full functional QA                                                          |
| 9.7   | Performance                                                                 |
| 9.8   | SEO                                                                         |
| 9.9   | Security audit                                                              |
| 9.10  | Production cleanup                                                          |

Also left for later: dock hide rules for the new office panel and enquiry fields; customize chooser plus form duplication; help invitation copy.

## Quality gate

| Check                                     | Result                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web lint                                  | PASS                                                                                                                                                                                                                                                                                                                                      |
| Web typecheck                             | PASS                                                                                                                                                                                                                                                                                                                                      |
| Web unit tests                            | 127/127                                                                                                                                                                                                                                                                                                                                   |
| Next production build                     | PASS, Compose web image on 3200                                                                                                                                                                                                                                                                                                           |
| API tests                                 | NOT APPLICABLE. No API, contract or migration change                                                                                                                                                                                                                                                                                      |
| Chromium Playwright, touched public flows | 69/69 destinations, enquiry, collections, experiences, catalog, terms, flights and footer. GEO-01 offices, LEAD-01 contact and customize, WEB-05, WEB-06 and footer checks passed                                                                                                                                                         |
| Staff Playwright isolated                 | 6/6. CMS-01 kept `/holidays/jerusalem-old-city-draft` at 404 while unpublished                                                                                                                                                                                                                                                            |
| Combined staff CMS-01                     | A combined 75-test run passed the 71 earlier checks, then CMS-01 saw the draft URL return 200. API logs show `/api/v1/packages/{slug}` 429 after the shared catalog quota of 240/min. Unavailable package reads render as HTTP 200, so the draft looked published. After the window reset, isolated staff passed and the draft stayed 404 |
| Overflow                                  | PASS at 320, 390, 768, 1024, 1440 and 1920                                                                                                                                                                                                                                                                                                |

Compose project `americco-cursor` is healthy on 3200. Primary `C:\Projects\americco` remains `main` `bc45e66`.

## Stop

Phase 9.2 was not started. No commit, push or deploy.
