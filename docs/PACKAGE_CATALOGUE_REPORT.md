# Package catalogue review

## INR per person on 28 December 2026

All [206 holidays](http://127.0.0.1:3100/holidays) have indicative per-person amounts. The site shows 265 comparisons across the 200 researched itineraries and six samples. The research archive retains all 289 original observations. We excluded 45 entries of unknown basis and one group total from display. The [22 supplemental sources](../apps/api/app/catalog/preview_comparisons.json) give per-person amounts for the 16 affected routes and all six samples. Their prices may depend on dates, occupancy, inclusions, taxes or group size.

Converted 91 comparisons using the [European Central Bank table](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html) from 24 December 2026. One euro equalled 99.3505 INR, 1.0695 USD, 1.5362 CAD and 0.83718 GBP. Conversion divides by the source currency rate, multiplies by the rupee rate and rounds once to the nearest rupee. The five-day [Jerusalem Old City comparison](https://myisraeltours.com/group-tours-israel/jerusalem-and-dead-sea-city-break-5-days/) is historical. USD 958 converts to ₹88,993 per person. A current quote requires confirmation.

[Before](audit/visible-homepage-390.png) · [After](audit/inr-homepage-390.png) · [Jerusalem desktop](audit/inr-jerusalem-1440.png) · [Swiss rail mobile](audit/inr-swiss-390.png) · [Verification](handoffs/cursor.md#per-person-inr-comparisons)

## Customer website preview

27 December 2026. [Browse all 206 local holidays](http://127.0.0.1:3100/holidays) including six samples and all 200 research itineraries. The [Israel collection](http://127.0.0.1:3100/packages/israel) opens with [Jerusalem Old City](http://127.0.0.1:3100/holidays/jerusalem-old-city-draft). The [Jerusalem city page](http://127.0.0.1:3100/destinations/israel/jerusalem) links to nine trips. All 289 price references are indicative comparisons. See [verification and refresh instructions](handoffs/cursor.md#local-storefront-catalogue).

[Desktop](audit/visible-homepage-1440.png) · [Mobile](audit/visible-homepage-390.png) · [Jerusalem](audit/visible-city-390.png) · [Itinerary](audit/visible-jerusalem-1440.png)

27 December 2026. Local PostgreSQL on main at 9120313, schema 0016. [Search the local import file](audit/catalogue-review.html) or [review drafts as staff](http://127.0.0.1:3100/admin/packages?status=draft). The local HTML contains internal research and must stay out of public assets. The editor is authoritative for later changes.

## Final review on 27 December

The owner authorized the remaining research and confirmed five affiliations. All 200 drafts now have public market evidence in the [searchable review](audit/catalogue-review.html). The local database holds references for 199. The [Jerusalem Old City comparison](audit/catalogue-review.html#jerusalem-old-city-draft) remains outside the locked staff record. The [public listing](https://myisraeltours.com/group-tours-israel/jerusalem-and-dead-sea-city-break-5-days/) was for a past December departure.

| Collection | Drafts | Drafts with file evidence | Drafts with database evidence | File observations |
| --- | ---: | ---: | ---: | ---: |
| Israel | 25 | 25 | 24 | 34 |
| India | 75 | 75 | 75 | 118 |
| International | 100 | 100 | 100 | 137 |
| Total | 200 | 200 | 199 | 289 |

### Pricing decisions

Added 93 observations from indexed listings. The file contains 249 unique source URLs, with some listings used for multiple nearby routes. The database contains 288 observations from 248 distinct URLs. References are in INR, USD, CAD and EUR. The [market file](../apps/api/app/catalog/market_references.json) records individual URLs and conditions. The original two pilot references remain in the pilot generator. The check date records when a public listing was reviewed. Indexed results can lag live inventory.

Examples include [Delhi city sightseeing](https://travelxamp.com/packages/delhi-old-and-new-3-days/), [Haifa and Akko on an Israel circuit](https://www.touristisrael.com/tours/5-day-classical-israel-tour/), [Wahiba in Oman](https://experiencesportal.com/things-to-do-in-muscat/5-days-package-tour-dina) and [Luang Prabang](https://www.expatsholidays.com/tour-item/5-day-cultural-luang-parbang-tour/). Compare duration, occupancy, itinerary, route direction and date before using a reference. Several routes use a regional comparison. No rates were converted, averaged or approved for sale. All selling prices remain blank. Supplier costs, inventory, taxes, validity, cancellation terms and the exact Americco offers still need commercial sign-off.

### Photo review

38 gallery lists changed. The source check identified 20 original galleries that used different crops of one source. Removed four source records flagged for additional restrictions from the package galleries. Replaced cross-country pilot fillers and checked that all 200 galleries now have four distinct originals. The 420 keys in the [credit map](../apps/web/features/catalog/photo-credits.json) represent 416 distinct source URLs across the catalogue. The check matched 407 Commons records and nine Unsplash photos to the stored credits. The public and private package detail views now link the image title, creator and individual licence and identify the WebP crops. The [Commons reuse guide](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia), [ShareAlike terms](https://creativecommons.org/licenses/by-sa/4.0/) and [Unsplash licence](https://unsplash.com/license) describe relevant conditions. Release checks for people, property, artwork and local restrictions remain open. Several views illustrate the wider region.

All 840 mapped files decoded. Ordered database gallery keys match the file. Some older media rows have a generic Unsplash source label. The credit map links each image to its specific source. Publication still requires checking the images against the final routes and resolving any remaining rights questions.

### Owner direction and checks

The footer shows TAAI, TAFI, IAAI, IATO and OTOAI as plain text. Logo rights remain outstanding. The owner explicitly retained the Call and WhatsApp alternatives. No contact numbers were added. [Desktop footer](audit/approval-footer-1440.png) and [phone footer](audit/approval-footer-390.png).

The development transaction added 92 observations and 36 media records and changed 38 galleries. A second run changed nothing. Package and itinerary checksums stayed identical. The startup seed preserves existing research. [API tests](audit/approval-api.log), [integration checks](audit/approval-integration.log), [web tests](audit/approval-test.log), [build](audit/approval-build.log), [Chrome](audit/approval-chrome-final.log) and [staff checks](audit/approval-staff.log) passed. [Photo credits on mobile](audit/approval-turkiye-istanbul-cappadocia-390.jpg) and [desktop](audit/approval-turkiye-istanbul-cappadocia-1440.jpg).

## Earlier expansion snapshot

The following figures describe the initial expansion before the additional 93 references and the photo review.

The interrupted work had generated files for 200 packages. The database held the 30 pilot drafts, one other sample draft and six published samples. The insert-only job added 170 research drafts and added zero when repeated. The 30 original package records, itinerary rows and gallery links retained identical checksums, including the locked draft. The database now holds 207 packages in total.

| Research collection | Unique drafts | With market references | Without references | Approved prices |
| --- | ---: | ---: | ---: | ---: |
| Israel | 25 | 10 | 15 | 0 |
| India | 75 | 50 | 25 | 0 |
| International | 100 | 47 | 53 | 0 |
| Total | 200 | 107 | 93 | 0 |

The file has 200 distinct slugs, titles and routes. All 1,055 days are present and ordered. Completeness here measures day coverage. Local operations and editorial teams still need to review timings, copy, access, permits, current advisories and local transport.

Five pilgrimage tags overlap these collections. The requested interest mix remains open. The file has 43 honeymoon, 13 luxury, 14 wildlife and 45 adventure tags. The planning targets are 40 pilgrimage, 25 honeymoon, 15 luxury, 15 wildlife and 15 adventure. A tag requires editorial review and adds no inventory.

## Internal pricing evidence

There are 196 dated listing observations across 158 distinct URLs. The 170 additional drafts have 194 observations on 105 routes. The pilot retained two. Public listings came from [Thomas Cook India](https://www.thomascook.in/holidays/international-tour-packages/france-tour-packages), [Namaste India Trip](https://www.namasteindiatrip.com/india/rajasthan-tour-packages) and [Tourist Israel](https://www.touristisrael.com/type/package-tours/). See the individual listing links, check times, currencies, durations and conditions in [market_references.json](../apps/api/app/catalog/market_references.json). A listing can be relevant to multiple routes, so counting observations as independent quotes would overstate coverage.

For the new routes the reference must name a relevant destination and fall within two days of the draft duration. Some products include other stops or different services. Missing basis, occupancy, flights and taxes stay unknown. No price ranges were calculated from these mixed listings. No supplier rates, departure inventory, commercial terms, transfers, accommodation, meal plans or selling prices are confirmed. Keep Price on request. FastMyTrip stays disabled.

## Images and review

All 200 drafts have four images each. All 399 used keys resolve to local main and compact WebPs. All 798 files decoded and no gallery repeats identical file content. The database holds 530 media entries including non-package content. [Commons metadata](reports/bulk-photo-fetch.json) includes unused candidates. The web map imports 304 new keys used by the catalogue. The remaining keys come from existing photo libraries.

Owner-approved galleries in this pass remain at zero. Some photos illustrate a region rather than an exact stop. Check the subject, crop, attribution and licence before publication. Older pilot galleries such as Bali, Jordan and the Thailand draft still contain unrelated countries. The insert-only job intentionally preserved them. No research packages have been published.

## Local verification

- Build the research file from apps/api with `python -m app.catalog.build_research`. Run `python -m app.catalog.importer --dry-run` before any import. Only the local development seed role can use `--add-missing`. This path skips existing records and does not run the general seed.
- After changing the photo manifest, run `python scripts/write_bulk_photos.py`, format the generated TypeScript with Prettier and run `python scripts/check_bulk_photos.py` from the project root.
- [API unit checks](audit/bulk-api.log) passed 214 tests and [Compose checks](audit/bulk-integration.log) passed five. Web lint, typecheck, formatting, 129 unit tests, Ruff, mypy and [production build](audit/bulk-final-build.log) passed.
- [Chrome catalogue checks](audit/bulk-chrome.log) passed 23 tests. [Staff preview checks](audit/bulk-preview.log) passed using 390 and 1440 px. Phone widths were emulated. Initial review found the header covered the private notice. The notice now sits inside the hero. [Checks after restart](audit/bulk-resume.log) also passed. The searchable file decoded 200 covers at 390 px. Its 400 editor and preview paths match the import slugs.

| Staff preview | Desktop | Phone |
| --- | --- | --- |
| Tiberias | [1440](audit/bulk-tiberias-kinneret-1440.jpg) | [390](audit/bulk-tiberias-kinneret-390.jpg) |
| Ranthambore | [1440](audit/bulk-ranthambore-safari-1440.jpg) | [390](audit/bulk-ranthambore-safari-390.jpg) |
| Venice | [1440](audit/bulk-italy-venice-1440.jpg) | [390](audit/bulk-italy-venice-390.jpg) |
| Editor price notes | [1440](audit/bulk-staff-1440.jpg) | [390](audit/bulk-staff-390.jpg) |

## Archived pilot report

All counts and gaps below describe the 26 December pilot before expansion.

**Date:** 26 December 2026\
**Checkout:** `C:\Projects\americco` on `main` `9120313`, with uncommitted local work\
**Stack:** Compose project `americco-local`, web `127.0.0.1:3200`, API `127.0.0.1:8100`\
**Schema:** Alembic `0016`

This report uses database counts after the unpublished pilot import. Targets are listed only as the requested mix. No researched package was published. No selling price was approved. Bulk expansion beyond this pilot was not started.

## Database counts

| Item | Count |
| --- | ---: |
| Research drafts | 30 |
| Sample drafts | 1 (`forts-of-rajasthan-draft`) |
| Published labelled samples | 6 |
| Packages with a selling price | 0 |
| Media assets | 226 |
| Package-photo links | 130 |
| Itinerary days | 222 |
| Market price observations | 2 |
| Research packages with fewer than 4 or more than 8 photos | 0 |
| Research itineraries that do not cover every day | 0 |
| Media rows missing creator or licence | 0 |

Research category tags, allowing a package to carry more than one tag:

| Category | Packages |
| --- | ---: |
| Israel | 10 |
| India | 10 |
| International | 10 |
| Pilgrimage | 5 |

Public `GET /api/v1/packages` still returns the 6 labelled samples. Public `GET /api/v1/packages?category=israel` returns `total: 0`. Public `/holidays/golden-triangle-draft` returns 404.

## What changed from the earlier seed

Committed `research.json` held 17 unpublished drafts. Those 17 slugs were kept and rewritten. Thirteen unique drafts were added. No package was duplicated to raise a count.

Original 17 kept:

- Israel: `jerusalem-old-city-draft`, `galilee-nazareth-draft`, `dead-sea-judean-desert-draft`, `holy-land-pilgrimage-draft`
- India: `golden-triangle-draft`, `rajasthan-lakes-draft`, `kashmir-gulmarg-draft`, `mumbai-coast-draft`, `goa-coast-draft`
- International: `bali-highlands-coast-draft`, `thailand-bangkok-phuket-draft`, `turkiye-istanbul-cappadocia-draft`, `mauritius-lagoon-draft`, `paris-switzerland-draft`, `singapore-malaysia-draft`, `new-york-city-draft`, `jordan-petra-draft`

Added 13:

- `tel-aviv-jaffa-draft`, `haifa-acre-draft`, `caesarea-sharon-coast-draft`, `eilat-red-sea-draft`, `israel-family-circuit-draft`, `israel-private-heritage-draft`
- `kerala-backwaters-draft`, `varanasi-ganges-draft`, `himalayan-foothills-draft`, `tamil-temple-trail-draft`, `andaman-islands-draft`
- `italy-rome-florence-draft`, `greece-athens-islands-draft`

The six published samples remain: Krabi, Bali, Swiss valleys, Rajasthan in colour, Dubai, Cappadocia.

## Pilot inventory

Each research package is a draft, unpriced, with `editorial_status=research_draft` and `commercial_status=pricing_pending`. Public cards stay **Price on request**.

| Slug | Days / nights | Country | Categories |
| --- | --- | --- | --- |
| jerusalem-old-city-draft | 5 / 4 | israel | israel, pilgrimage |
| galilee-nazareth-draft | 6 / 5 | israel | israel, pilgrimage |
| dead-sea-judean-desert-draft | 5 / 4 | israel | israel |
| holy-land-pilgrimage-draft | 8 / 7 | israel | israel, pilgrimage |
| tel-aviv-jaffa-draft | 5 / 4 | israel | israel |
| haifa-acre-draft | 5 / 4 | israel | israel |
| caesarea-sharon-coast-draft | 4 / 3 | israel | israel |
| eilat-red-sea-draft | 5 / 4 | israel | israel |
| israel-family-circuit-draft | 7 / 6 | israel | israel |
| israel-private-heritage-draft | 8 / 7 | israel | israel |
| golden-triangle-draft | 6 / 5 | india | india |
| rajasthan-lakes-draft | 8 / 7 | india | india |
| kashmir-gulmarg-draft | 5 / 4 | india | india |
| mumbai-coast-draft | 4 / 3 | india | india |
| goa-coast-draft | 5 / 4 | india | india |
| kerala-backwaters-draft | 6 / 5 | india | india |
| varanasi-ganges-draft | 5 / 4 | india | india, pilgrimage |
| himalayan-foothills-draft | 5 / 4 | india | india |
| tamil-temple-trail-draft | 5 / 4 | india | india |
| andaman-islands-draft | 7 / 6 | india | india |
| bali-highlands-coast-draft | 6 / 5 | indonesia | international |
| thailand-bangkok-phuket-draft | 7 / 6 | thailand | international |
| turkiye-istanbul-cappadocia-draft | 7 / 6 | turkiye | international |
| mauritius-lagoon-draft | 6 / 5 | mauritius | international |
| paris-switzerland-draft | 6 / 5 | france | international |
| singapore-malaysia-draft | 6 / 5 | singapore | international |
| new-york-city-draft | 5 / 4 | united-states | international |
| jordan-petra-draft | 8 / 7 | jordan | international, pilgrimage |
| italy-rome-florence-draft | 7 / 6 | italy | international |
| greece-athens-islands-draft | 7 / 6 | greece | international |

Honeymoon, luxury, wildlife and adventure quotas were not filled. Some drafts carry extra interest tags such as heritage or wellness. That does not create extra inventory.

## Market observations

These figures are staff-only. They are not Americco selling prices.

| Package | Source | Checked | Displayed figure | Notes |
| --- | --- | --- | --- | --- |
| dead-sea-judean-desert-draft | [Tourist Israel 3 Day Highlights](https://www.touristisrael.com/tours/3-day-highlights-of-israel-tour-package/) | 26 Dec 2026 | USD 539 per person | Public from-price. Duration differs from this draft. |
| golden-triangle-draft | [Namaste Golden Triangle listing](https://www.namasteindiatrip.com/india/golden-triangle-tour-packages) | 26 Dec 2026 | INR 25,154 per person | Winter Sale card also showed starting price INR 29,700. Not an Americco fare. |

A Kerala Tourism AJAX listing URL was removed. The public tour-operator directory at `https://www.keralatourism.org/where-to-stay/categoryview/12` lists operators and does not show a reusable package fare, so `kerala-backwaters-draft` has no market observation.

## Israel operating conditions

FCDO Israel travel advice was checked on 26 December 2026: `https://www.gov.uk/foreign-travel-advice/israel`. The page remained current and was last updated 1 December 2026. Israel and pilgrimage drafts stay unpublished. Galilee copy records that UK advice still warns against travel in parts of northern Israel.

## Photos and writing

Research photos are stored locally as WebP. Credits live on `media_assets`. Wikimedia, and any other fetched files, still need owner licence review. Itineraries are original drafts. Hotel names, exact transfer times, supplier commitments and availability were not invented. Day count matches `duration_days` for all 30 research packages. Each research package currently has 4 photographs.

## Staff preview

Staff can open `/admin/packages/{slug}/preview`. The preview reuses the holiday gallery, itinerary and Price on request card. It is private and unpublished.

Screenshots:

- [Jerusalem desktop](audit/catalogue-pilot/preview-jerusalem-old-city-1440.png)
- [Jerusalem mobile](audit/catalogue-pilot/preview-jerusalem-old-city-390.png)
- Earlier Jerusalem captures from the first preview pass remain as `preview-jerusalem-1440.png` and `preview-jerusalem-390.png`.
- [Golden Triangle desktop](audit/catalogue-pilot/preview-golden-triangle-1440.png)
- [Golden Triangle mobile](audit/catalogue-pilot/preview-golden-triangle-390.png)
- [Holy Land pilgrimage desktop](audit/catalogue-pilot/preview-holy-land-pilgrimage-1440.png)
- [Holy Land pilgrimage mobile](audit/catalogue-pilot/preview-holy-land-pilgrimage-390.png)

Public collection pages:

- `/packages/israel` and `/packages/pilgrimage` show 0 published holidays.
- `/packages/india` still shows the labelled sample **Rajasthan in colour**.
- `/packages/international` still shows the five labelled international samples.

## Verification

- Research importer dry-run: 30 packages, 48 photos, 10/10/10/5, 0 selling prices, 2 market observations.
- Staff `get_package` failed for packages with observations until the observation query stopped using `.scalars()` on a Core connection. After the fix, Golden Triangle preview returned the itinerary instead of **Preview unavailable**.
- API: ruff format/check, mypy, 211 unit tests, Compose integration 5/5, Alembic `0016` and `alembic check` clean.
- Web: lint, typecheck, 129 unit tests, production build.
- Playwright on `WEB_PORT=3200`: catalog and collections 22/22, staff 6/6.
- Browser: unpublished draft 404; Israel and pilgrimage collections empty; India still shows labelled sample Rajasthan in colour.

## Stop

The remaining 25 Israel / 75 India / 100 international bulk set was not started. Research packages were not published. No approved selling price, discount or promotional fare was added. No commit, push or deploy.
