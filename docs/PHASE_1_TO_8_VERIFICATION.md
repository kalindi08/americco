# Phase 1–8 verification — 26 December 2026

**Scope.** Client revision Phases 1–8 on local [http://127.0.0.1:3200/](http://127.0.0.1:3200/). These labels are not the TASKS.md PRD Phase 1–8 rows. Completeness is judged from browser evidence, Playwright, and the quality gate below.

**Worktree.** `C:\Projects\americco-cursor` on `feat/M1-functional-foundation`. Primary checkout stays `main` `bc45e66`. Nothing was committed, pushed or deployed. Phase 9 was not started.

**Comparisons.**

- Live [https://americcoholidays.com/](https://americcoholidays.com/) still serves `main` `bc45e66`: Flights-first homepage, six sample holiday cards with days only, old footer, homepage Pause controls, no collections, dock, experience carousel, recognition marquee or payment marquee.
- Local 3200 has Phases 1–8, including the missing Phase 5 Explore by Experience surface.
- Namaste India Trip was used only as an interaction reference. No enquiry or payment was submitted. Americco identity, logo, tokens, legal copy and published catalogue stay original.

**Scoring.** Each listed requirement is PASS, PARTIAL, FAIL, BLOCKED, NOT VERIFIED or NOT APPLICABLE. The phase percentage is PASS divided by applicable items, excluding BLOCKED and NOT APPLICABLE. PARTIAL, FAIL and NOT VERIFIED stay in the denominator so they remain visible. BLOCKED items are listed separately and are not treated as complete.

Evidence lives under [`docs/audit/`](audit/). Recordings are Playwright WebM files because ffmpeg is not on PATH.

## Summary

| Phase | PASS | PARTIAL | FAIL | NOT VERIFIED | BLOCKED | N/A | Verified |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 Package cards | 10 | 3 | 0 | 1 | 1 | 0 | 71.4% |
| 2 Collections | 7 | 0 | 0 | 1 | 2 | 0 | 87.5% |
| 3 Preview and forms | 7 | 1 | 0 | 0 | 1 | 1 | 87.5% |
| 4 Travel dock | 11 | 2 | 0 | 0 | 1 | 0 | 84.6% |
| 5 Explore by Experience | 10 | 0 | 0 | 0 | 1 | 0 | 100% |
| 6 Footer | 9 | 0 | 0 | 0 | 1 | 0 | 100% |
| 7 Recognition marquee | 4 | 1 | 0 | 1 | 1 | 0 | 66.7% |
| 8 Payment marquee | 4 | 1 | 0 | 1 | 1 | 0 | 66.7% |
| **All listed items** | **62** | **8** | **0** | **4** | **9** | **1** | **83.8%** |

The overall 83.8% is 62 PASS / 74 applicable items. Nine BLOCKED content items and one NOT APPLICABLE mail item stay outside that percentage.

## Live vs local

| Surface | Live `americcoholidays.com` | Local 3200 |
|---|---|---|
| Homepage holiday cards | Six samples, days only, session Saved | Same finder cards, now with nights; shared `TourPackageCard` is used on `/holidays` and collections |
| Collections | Absent | Five bands after Featured destinations |
| Explore by Experience | Absent | Homepage carousel plus `/experiences` and `/experiences/[slug]` |
| Dock | Absent | White pill: Search trips, Request callback, Plan a trip, Travel support |
| Footer | Old Plan / Explore / Company columns | Navy footer, experience links, newsletter, sample affiliation and payment strips |
| Pause | Homepage marquees still show Pause | Footer strips have no visible Pause; accessible pause remains |

## Phase 1 — Package cards · 71.4%

Shared cards on `/holidays`, collection listings and experience matches. Homepage finder still uses `features/home/cards.tsx`.

| Requirement | Status | Evidence |
|---|---|---|
| Gallery dots | PASS | `/holidays` Photograph 2 of 2 became current in the browser |
| Pointer swipe | NOT VERIFIED | Gallery implements pointer drag; this pass used dots, next and keyboard |
| Wishlist persistence | PASS | Save survived reload; Krabi stayed saved after later navigation |
| Share | PASS | Chromium WEB-03 share live region |
| Duration and nights | PASS | `5 days · 4 nights` on cards, Quick View and homepage finder |
| Route | PASS | Card and preview show published stops |
| Inclusions | PARTIAL | Icon list renders only when inclusion strings exist. Current samples have none, so no icons appear |
| Quote CTA | PASS | Request a quote is present; no live price is shown |
| Quick View | PASS | Dialog opened with gallery, itinerary and quote form |
| Itinerary | PASS | Five Krabi days listed in Quick View and detail accordion tests |
| Enquire | PASS | `/contact?destination=.+&package=` |
| Skeletons | PARTIAL | Route loading exists; this pass did not freeze a skeleton frame |
| Equal heights and overflow | PASS | Overflow JSON is clean at 320–1920; cards keep a shared geometry |
| Ratings, discounts, verified prices | BLOCKED | Hidden until approved data exists. None were invented |
| Homepage shared `TourPackageCard` | PARTIAL | Homepage finder keeps the approved holiday grid and session Saved |

After: [desktop holidays](audit/phase-1/after-desktop-1440-holidays.png), [mobile holidays](audit/phase-1/after-mobile-390-holidays.png). Recording: [card-gallery.webm](audit/phase-1/card-gallery.webm).

## Phase 2 — Collections · 87.5%

| Requirement | Status | Evidence |
|---|---|---|
| Israel first | PASS | Homepage Israel band is the first collection after Featured destinations |
| Five homepage bands | PASS | Israel, Featured journeys, India, International, Pilgrimage |
| Carousel arrows | PASS | International next-packages Playwright check |
| Drag | NOT VERIFIED | Track supports pointer drag; this pass used arrows |
| View all | PASS | Band links open the matching `/packages/...` listing |
| Listing URL filters | PASS | Collection search `Krabi` updates the listing URL |
| Empty states | PASS | Israel and pilgrimage stay empty and offer Customize a trip |
| Published counts | PASS | Non-empty bands can show published holiday counts; empty bands do not invent counts |
| Published Israel packages | BLOCKED | Research drafts stay unpublished |
| Published pilgrimage packages | BLOCKED | Research drafts stay unpublished |

After: [desktop collections](audit/phase-2/after-desktop-1440-home-collections.png), [desktop Israel](audit/phase-2/after-desktop-1440-israel.png), [mobile collections](audit/phase-2/after-mobile-390-home-collections.png), [mobile Israel](audit/phase-2/after-mobile-390-israel.png).

## Phase 3 — Preview, detail and forms · 87.5%

| Requirement | Status | Evidence |
|---|---|---|
| Quick View gallery, itinerary and form | PASS | Krabi dialog: nights, thumbs, five days, two-step form, unconfirmed price |
| Dock hidden while Quick View is open | PASS | Landmark `is-blocked` / `aria-hidden` while the dialog is open |
| Detail page | PASS | `/holidays/island-days-in-krabi` and WEB-04 tests |
| Two-step form persistence | PASS | Holiday type and city stay when moving between steps |
| Date and checkbox styling | PASS | Quick View uses the shared form controls |
| Local enquiry reference | PASS | LEAD-01 stores a reference and keeps PII out of the URL |
| Staff retrieval | PASS | LEAD-02 opens `/admin/enquiries` with contact details masked |
| More than one package previewed in this browser pass | PARTIAL | Browser opened Krabi; Playwright covers listing actions. A second named package was not opened by hand |
| Production enquiries | BLOCKED | Production `ENQUIRIES` stays disabled |
| Customer email | NOT APPLICABLE | No mail provider is configured |

After: [desktop Quick View](audit/phase-3/after-desktop-1440-quick-view.png), [mobile Quick View](audit/phase-3/after-mobile-390-quick-view.png), [desktop detail](audit/phase-3/after-desktop-1440-detail.png), [mobile detail](audit/phase-3/after-mobile-390-detail.png). Recording: [quick-view-enquiry.webm](audit/phase-3/quick-view-enquiry.webm).

## Phase 4 — Travel action dock · 84.6%

| Requirement | Status | Evidence |
|---|---|---|
| Global on public pages, hidden for staff | PASS | Phase 4 Playwright |
| Idle label rotation and hover pause | PASS | `no-preference` motion test |
| One expanded label | PASS | Same rotation test |
| Pointer magnification | PARTIAL | Adopted-stylesheet magnification is implemented; this pass did not remeasure scale values |
| Search, Ctrl/Cmd+K, Escape | PASS | Overlay opens, finds Bali, closes |
| Experience hits and interest hrefs | PASS | Search lists the twelve experiences; interest chips use `/destinations?interest=` |
| Empty and loading search states | PARTIAL | Empty copy exists; this pass did not force an empty query |
| Call and WhatsApp hidden | PASS | No `tel:` or WhatsApp links |
| Plan a trip and support stay honest | PASS | Guided customize; support says no live agent is available |
| Hide for open dialogs | PASS | Quick View hides the dock |
| Mobile Enquire clearance | PASS | 390 px Enquire bottom 442, dock top 773, width 390 |
| Detail quote clearance | PASS | At 390 px the Krabi Request a quote stays clear; the dock is hidden while that action sits in the dock zone |
| Homepage marquee and search clearance | PASS | Dock stays hidden until Featured destinations |
| Verified phone and WhatsApp | BLOCKED | Contacts stay unpublished |


On desktop listings the dock can still sit over the lower edge of a card photograph. Enquire and Quick View stay reachable. Mobile listing actions and the detail quote stay clear.

After: [desktop dock](audit/phase-4/after-desktop-1440-dock.png), [mobile dock](audit/phase-4/after-mobile-390-dock.png). Recording: [dock-motion.webm](audit/phase-4/dock-motion.webm).

## Phase 5 — Explore by Experience · 100%

Implemented in this pass. Matching uses existing package `style`, the pilgrimage category and published destination interests. No new taxonomy, prices or tour counts.

| Requirement | Status | Evidence |
|---|---|---|
| Homepage photographic carousel | PASS | Explore by experience sits after the collection bands |
| `/experiences` index | PASS | Twelve categories |
| `/experiences/[slug]` | PASS | Family, Honeymoon, Adventure, Pilgrimage, Wildlife, Beach, Luxury, Culture, Wellness, Cruises, Group, Solo |
| Catalogue matching | PASS | Beach lists Island days in Krabi |
| Honest empty state | PASS | Family: no published packages, no invented count |
| Prefill customize | PASS | `/customize?experience=family` opens the holiday form without requiring a country first |
| Footer and search links | PASS | Footer experience links and dock search open these pages |
| Unknown slug | PASS | `/experiences/not-an-experience` is not found |
| Sitemap | PASS | `/experiences` and the twelve slugs |
| No fabricated packages or counts | PASS | Empty pages say so |
| Published matches for empty categories | BLOCKED | Family, wellness, cruises, group, solo and pilgrimage have no published tagged inventory |

After: [desktop carousel](audit/phase-5/after-desktop-1440-experiences.png), [desktop index](audit/phase-5/after-desktop-1440-index.png), [mobile carousel](audit/phase-5/after-mobile-390-experiences.png), [desktop family](audit/phase-5/after-desktop-1440-family.png), [mobile family](audit/phase-5/after-mobile-390-family.png). Recording: [experience-carousel.webm](audit/phase-5/experience-carousel.webm).

## Phase 6 — Footer · 100%

| Requirement | Status | Evidence |
|---|---|---|
| Logo and navy footer | PASS | About and listing pages |
| Published catalogue and experience links | PASS | Footer crawl returns under 400, including `/experiences/honeymoon` |
| Newsletter | PASS | Validation, save and duplicate handling |
| Mobile accordion | PASS | 390 px footer uses disclosure buttons |
| Presence countries | PASS | India, United States, United Kingdom, Singapore, Kenya |
| Legal links | PASS | Terms and cancellation |
| Dock clearance | PASS | Footer padding keeps legal links reachable |
| Staff routes omit the footer | PASS | `/staff/login` |
| Visible Pause removed | PASS | No Pause control on the About footer |
| Socials, phones, WhatsApp, privacy | BLOCKED | Copy states they will be listed when verified |

After: [desktop footer](audit/phase-6/after-desktop-1440-about-footer.png), [mobile footer](audit/phase-6/after-mobile-390-about.png). Recording: [footer-accordion.webm](audit/phase-6/footer-accordion.webm).

## Phase 7 — Recognition marquee · 66.7%

| Requirement | Status | Evidence |
|---|---|---|
| Labelled sample marks on local preview | PASS | Fixture A–E and the preview note |
| No real affiliation claim | PASS | IATA and Ministry of Tourism are absent |
| Opposite or independent motion | PASS | Recording shows the recognition row moving |
| Hover, focus, hidden tab, reduced motion | PARTIAL | CSS and earlier Phase 7 checks cover pause; this pass recorded motion and confirmed there is no visible Pause |
| Dock clearance | PASS | Payment and legal rows remain visible above the dock zone on About |
| Production hides samples | NOT VERIFIED | Unit tests hide samples when `APP_ENV=production`. Local Compose stays `development`. A production browser pass was not run |
| Verified affiliation logos | BLOCKED | No authorized marks exist |

After: [desktop](audit/phase-7/after-desktop-1440-recognition.png), [mobile](audit/phase-7/after-mobile-390-recognition.png). Recording: [recognition-marquee.webm](audit/phase-7/recognition-marquee.webm).

## Phase 8 — Payment marquee · 66.7%

| Requirement | Status | Evidence |
|---|---|---|
| Labelled sample payment marks on local preview | PASS | Pay A–F and the preview note |
| No Visa, PayPal or RuPay claim | PASS | Those names are absent |
| Opposite direction from recognition | PASS | Recording of the payment row |
| Hover, focus, reduced motion | PARTIAL | Same accessible pause model as Phase 7; motion was recorded, not remeasured |
| Heading | PASS | Payment options via FastMyTrip |
| Production hides samples | NOT VERIFIED | Unit tests hide samples in production. Local preview still shows labelled marks |
| Verified FastMyTrip methods | BLOCKED | Americco does not take customer payments; no verified methods exist |

After: [desktop](audit/phase-8/after-desktop-1440-payments.png), [mobile](audit/phase-8/after-mobile-390-payments.png). Recording: [payment-marquee.webm](audit/phase-8/payment-marquee.webm).

## Responsive, motion and browsers

Overflow capture: 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 on `/`, `/holidays`, `/packages/israel`, `/experiences`, `/experiences/family` and `/about`. Every row has `ok: true`. See [`overflow.json`](audit/overflow.json).

Playwright default `reducedMotion: reduce`. Motion checks use `no-preference` where rotation or marquees must move. Keyboard: gallery dots and arrows, dock search, Escape, footer accordion.

| Engine | Result |
|---|---|
| Chromium | Full suite 144/144 |
| Firefox | Phase 1–8 subset 58/58 |
| WebKit | Phase 1–8 subset 58/58 |
| Physical phones | NOT VERIFIED |

WebKit needed two test and product fixes: gallery controls now keep focus on the track after a photograph change, and clipboard permission grants run only on Chromium. Collection search and enquiry city fields use sequential typing because WebKit `fill()` did not update those React fields reliably.

## Quality gate

| Check | Result |
|---|---|
| Web lint | PASS |
| Web typecheck | PASS |
| Web unit tests | 127/127 |
| `contracts:check` | PASS |
| Next production build | PASS, including `/experiences` and `/experiences/[slug]` |
| API ruff format and lint | PASS |
| API mypy | PASS |
| API unit tests | 207 passed, 5 deselected |
| Alembic | `0015 (head)`, check clean |
| Compose integration | 5/5 |
| Chromium Playwright | 144/144 |
| Firefox Phase subset | 58/58 |
| WebKit Phase subset | 58/58 |
| `format:check` | FAIL only on unchanged `apps/web/components/LogoLoop.css` |

Compose web on 3200 was rebuilt after the gallery focus fix and the detail-quote dock hide, and is healthy.

## Remaining blockers

- Verified package prices, ratings, discounts and inclusions
- Published Israel and pilgrimage packages
- Published matches for empty experience categories
- Verified phones, WhatsApp, socials and a privacy page
- Verified affiliation and FastMyTrip payment logos
- Production enquiry collection
- Production browser confirmation that sample marks stay hidden
- Physical-device motion
- Homepage finder still uses the older holiday grid

Stop. Phase 9 was not started.
