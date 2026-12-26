# Global destination discovery

**Task:** GEO-01 (Milestone A) · **Status:** Milestone A built locally, awaiting owner review · **Owner approval:** 22 Dec 2026

This note is the contract for the destination directory, country, city and attraction pages, the office directory and destination flight links. It sits beside [PRD](PRD.md), [ARCHITECTURE](ARCHITECTURE.md) and [DESIGN](DESIGN.md). FastMyTrip stays responsible for booking, payment and tickets. Nothing here books, prices or contacts FastMyTrip.

## 1. Milestones

| Milestone             | Scope                                                                                                                                                 | Owner      | Status                              |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------- |
| A · GEO-01            | Data model, read API, directory, region, country, city and attraction pages, homepage sections, `/our-offices`, flight pre-fill, metadata and sitemap | Cursor     | Built, in review                    |
| B · AUTH-01, AUDIT-01 | Staff identity, MFA, sessions, roles, audit log                                                                                                       | Cursor     | Local REVIEW in the Cursor worktree; not on `main` |
| B · CMS-01            | Destination create, edit, review, publish and feature screens and admin API on top of AUTH-01                                                         | Cursor     | Package, country, city and attraction review are local REVIEW; create still TODO |
| C · CMS-02, CACHE-01  | Media upload and variants, managed storage, Redis cache and page revalidation after publishing                                                        | Cursor     | Waits on INF-04 storage choice      |
| D                     | Security review, measured performance, staging documentation                                                                                          | Cursor     | Staging waits on DISC-04 and INF-04 |

Country content can now be edited through the local staff admin in the Cursor worktree. Until that work is reviewed, JSON import remains the catalogue source of truth on `main`. Admin write endpoints stay closed to anonymous callers.

## 2. Publication rules

- Status is `draft`, `review`, `published` or `archived`. Public endpoints return `published` rows whose `published_at` has passed.
- A row can only be `published` with `published_at` and `last_verified_at` set. The database enforces this.
- Public preview: in `development` and `production`, rows in `review` are also returned, flagged `review: true`, and pages label them **Draft for review**. `draft` rows are never returned. The owner asked on 23 Dec 2026 to put the current catalog on the live site without waiting for verification; client docs will replace it later.
- Sections render only when they have content. Visa and entry guidance needs a stated audience (for example "Indian passport holders"), at least one official source and a verification date. Pages say to confirm with the official source and never guarantee eligibility.
- Opening hours and entry fees need their own verification date. Official websites must be `https`.
- Photography must be owned or licensed, with creator, licence and alt text. AI-generated pictures of real places are not used as travel photography. Entries without a usable photo use the text layout instead of a stock image.
- Every published entry lists its sources: URL, organisation, kind and date checked.

## 3. Routes

| Path                                          | Page                                                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `/destinations`                               | Directory: search, continent, region and interest filters and pagination in the URL (`q`, `continent`, `region`, `interest`, `page`) |
| `/destinations/region/{slug}`                 | A continent (`asia`) or region (`south-asia`) with its countries                                                                     |
| `/destinations/{country}`                     | Country page                                                                                                                         |
| `/destinations/{country}/{city}`              | City or area page (Bali, Rajasthan, Cappadocia are areas)                                                                            |
| `/destinations/{country}/{city}/{attraction}` | Attraction page                                                                                                                      |
| `/our-offices`                                | FastMyTrip branch countries, separate from the destination catalogue                                                                 |

`region` is reserved and cannot be a country slug. The earlier flat sample paths redirect permanently: `/destinations/bali` to `/destinations/indonesia/bali`, `rajasthan` to `india/rajasthan`, `dubai` to `united-arab-emirates/dubai` and `cappadocia` to `turkiye/cappadocia`. Thailand and Switzerland keep their paths.

## 4. Data model (migration `0004`)

Additive only. The legacy `destinations` table stays; packages gain `country_id` and `city_id` and their `destination_id` becomes optional.

Common content columns: UUID `id`, `status`, `featured`, `rank`, `source` (`sample`, `editorial`, `owner`), `seo_title` (≤ 70), `seo_description` (≤ 160), `created_at`, `updated_at`, `published_at`, `last_verified_at`.

| Table                                                   | Purpose and key rules                                                                                                                                                                                                  |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `continents`                                            | Six continents, unique slug                                                                                                                                                                                            |
| `regions`                                               | Sub-regions within a continent (South Asia, Southeast Asia, East Asia, Middle East), unique slug                                                                                                                       |
| `countries`                                             | ISO 3166 alpha-2 code (unique), unique slug other than `region`, continent, optional region, capital, ISO 4217 currencies, languages, IANA time zones, summary, introduction, search text                              |
| `cities`                                                | City or area within a country; slug unique per country; optional coordinates                                                                                                                                           |
| `attractions`                                           | Within a city; slug unique per city; coordinates, `https` official website, opening hours and fees only with `visitor_verified_at`                                                                                     |
| `destination_categories`                                | Interests: beach, luxury, adventure, culture and heritage, honeymoon, safari and wildlife                                                                                                                              |
| `destination_category_links`                            | Category to exactly one country, city or attraction                                                                                                                                                                    |
| `destination_media`                                     | Photo to exactly one country, city or attraction; role `hero` or `gallery`; order, caption, focal point (0–100 per axis)                                                                                               |
| `destination_guides`                                    | One section per place and locale: overview, best time, climate, culture, cuisine, getting around, connectivity, visa and entry, tips, things to do, food and drink, where to stay. Plain text paragraphs only, no HTML |
| `destination_faqs`                                      | Question and answer per place and locale                                                                                                                                                                               |
| `destination_itineraries`, `destination_itinerary_days` | Suggested itineraries for a country or city                                                                                                                                                                            |
| `destination_airports`                                  | IATA code (unique), name, country, optional city. Shown publicly only when `last_verified_at` is set                                                                                                                   |
| `regional_offices`                                      | FastMyTrip branch: country, optional city, name, address, phone, email, hours, coordinates, languages. Contact fields need `contact_verified_at`                                                                       |
| `content_sources`                                       | Source URL (`https`), organisation, kind, date checked, attached to a subject by type and id                                                                                                                           |
| `content_revisions`                                     | JSON snapshot per change with status, note and optional actor; the actor link is added when AUTH-01 creates staff accounts                                                                                             |

Text tables carry a `locale` (default `en`) so translations can be added for en-IN, en-US, en-GB, en-SG and en-KE. Currency display preferences (INR, USD, GBP, SGD, KES) will be explicit user choices. No exchange-rate conversion and no inference from branch location.

Roles: the API reader gets `SELECT` on every new table. The development seed role gets `INSERT`, plus `UPDATE (country_id, city_id)` on `packages` so sample holidays can be linked on existing volumes.

## 5. API (`/api/v1`, read-only, published content, catalogue rate limit)

| Endpoint                                                                       | Returns                                                                                                                                            |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /destinations/regions`                                                    | Continents with their regions and country counts                                                                                                   |
| `GET /destinations/regions/{slug}`                                             | Continent or region with its countries                                                                                                             |
| `GET /destinations/categories`                                                 | Interests with country counts (a country counts when it or one of its cities has the interest)                                                     |
| `GET /destinations/countries`                                                  | Page of country cards. Filters: `q` (also matches city names), `continent`, `region`, `category`, `featured`, `holidays`, `offset`, `limit` (≤ 24) |
| `GET /destinations/countries/{country}`                                        | Country with facts, guides, FAQs, itineraries, airports, cities, attractions, gallery, related countries, sources, offices and holidays            |
| `GET /destinations/countries/{country}/cities`                                 | Page of city cards (`limit` ≤ 48)                                                                                                                  |
| `GET /destinations/countries/{country}/cities/{city}`                          | City with guides, FAQs, itineraries, attractions, airports, gallery, related cities, sources and holidays                                          |
| `GET /destinations/countries/{country}/cities/{city}/attractions/{attraction}` | Attraction with verified visitor information, nearby attractions and sources                                                                       |
| `GET /destinations/search`                                                     | Country, city and attraction cards matching `q` (2–64 characters), names starting with `q` first, paginated                                        |
| `GET /destinations/featured`                                                   | Featured country and city cards, optional `category`, `limit` ≤ 12                                                                                 |
| `GET /offices`                                                                 | Published FastMyTrip branch records                                                                                                                |

Lists, search results, featured and related places share one card shape: `kind`, `slug`, `name`, `path`, `context`, `summary`, `photo`, `categories` and `review`.

The earlier `GET /destinations` and `GET /destinations/{slug}` are replaced. Package summaries now carry `destination: {name, country, path}` and `/packages` filters by `country` instead of `destination`. Errors use the shared envelope; unknown query parameters are rejected.

## 6. Flight search from a destination

City and country pages show **Search flights** only for airports that are verified (or, locally, in review) and known to the flight search. The link is `/flights?to={IATA}`: a public airport code, no personal data. `/flights` validates the code against its own airport list and pre-selects it as the destination; anything else is ignored. The flight airport list now has 126 entries, so the web reads it in two bounded pages of 100 (at most 200) without changing the airport API. Countries with several airports list each arrival city. Destination cards never link to FastMyTrip.

## 7. Search engines, performance and security

- Pages render on the server with unique titles, descriptions, canonical URLs (`SITE_URL`), Open Graph data, breadcrumbs and JSON-LD (`TouristDestination`, `TouristAttraction`, `BreadcrumbList`). `sitemap.xml` lists the main pages plus published countries and their regions; drafts and entries in review never appear. Published cities and attractions join it when a list endpoint for them exists. The preview stays `noindex` until release approval (SEO-01).
- Images keep reserved aspect ratios, responsive sizes and lazy loading below the fold. The gallery uses the existing Radix dialog. No new client libraries.
- Content is plain text rendered by React, so no HTML is injected. JSON-LD escapes `<`. All queries are parameterised and bounded.
- The API rate-limits by peer, and server-rendered pages all reach it from the web server. In production builds, `lib/api/client.ts` therefore keeps successful (200) GET responses from `/api/v1/packages`, `/api/v1/destinations` and `/api/v1/offices` in process memory for 60 seconds, at most 500 entries. Flights, status and enquiries are never cached, and neither are errors. Pages stay dynamic and `no-store`. A published change can take up to a minute to appear on each web replica.
- Redis caching of public reads and revalidation after publishing come with CACHE-01; the Redis ACL currently allows only rate-limit commands.

## 8. Staff admin after AUTH-01

- Migration `0004` belongs to GEO-01. AUTH-01 uses `0005` with `down_revision = "0004"` and is implemented locally in the Cursor worktree.
- Cursor owns the staff, session, role and audit tables and the authorization dependency for `/api/v1/admin/...`.
- New models stay in feature modules (`app/destinations/models.py`, `app/auth/models.py`), imported by `app/db/models.py` for Alembic.
- Country, city and attraction list, edit, publish and unpublish exist locally under `/api/v1/admin/destinations`. Destination create remains. Public destination reads stay published-only except the existing labelled preview drafts. Unpublish returns a place to `review`. City and attraction publish currently requires a summary because those rows have no recorded sources yet.

## 9. Initial content

All 46 countries in the owner's list are seeded as `review`, never `published`: ISO codes, capital, currencies, languages, time zones, region, main airports and an original two-sentence summary. Facts are compiled from the reference datasets below and still need an editor to check each entry and add official tourism and immigration sources before publishing. No visa, safety, health, opening-hours or fee content is seeded.

| Fact           | Reference                                                                         |
| -------------- | --------------------------------------------------------------------------------- |
| Country codes  | [ISO 3166](https://www.iso.org/iso-3166-country-codes.html)                       |
| Currency codes | [ISO 4217](https://www.iso.org/iso-4217-currency-codes.html)                      |
| Time zones     | [IANA time zone database](https://www.iana.org/time-zones)                        |
| Regions        | [UN M49](https://unstats.un.org/unsd/methodology/m49/)                            |
| Airport codes  | [IATA code search](https://www.iata.org/en/publications/directories/code-search/) |

The five FastMyTrip branch countries (India, United States, United Kingdom, Singapore, Kenya) are published as owner-confirmed on 22 Dec 2026. Addresses, phones, emails and hours stay empty until verified.

## 10. Country photography (owner review pending)

Thailand and Switzerland use the Unsplash photographs recorded in `docs/design/REVIEW.md`. The other 190 countries each have one main photo from Wikimedia Commons. The original 44 were chosen on 22 Dec 2026 from each subject article's lead image or Commons Quality images. The remaining 146 were added on 23 Dec 2026 from Commons landscape, attraction and tourism categories, then a country-name search if those categories were empty. Each photo was checked through the Commons API and accepted only under CC BY, CC BY-SA, CC0 or public domain. Files under GFDL only or the Free Art Licence were rejected. Each photo is resized and cropped to 3:2 WebP (840×560 and 480×320) and bundled in `apps/web/features/home/photos/countries/`; the CSP still allows only local images. Owner review of every file is still pending.

- The `photos` list in `app/destinations/content.json` gives each media row its creator, licence and Commons page. Every licence reads "…, Wikimedia Commons, owner review pending" until the owner accepts it.
- CC BY and CC BY-SA require visible credit. Country, city and attraction pages show "Photo: creator, licence" with a link to the source page under the main photo, and the gallery lightbox shows the same credit. Cards show no credit; they link to the credited page. Before publishing, the owner should confirm this credit placement and check each file page, including whether model or property releases matter for commercial use.
- The crops count as modifications under CC BY-SA. The credit links to the unmodified original.

| Country              | Commons file                                                                                                                          | Creator                                            | Licence         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | --------------- |
| Argentina            | [Perito Moreno Glacier 2023.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/156430999)                                  | Fernando                                           | CC BY-SA 4.0    |
| Australia            | [Sydney opera house side view.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/4123591)                                  | Matthew Field                                      | CC BY-SA 3.0    |
| Austria              | [Hallstatt - Zentrum .JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/80117844)                                         | C.Stadler/Bwag                                     | CC BY-SA 4.0    |
| Bhutan               | [Taktsang Monastery, Bhutan 03.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/72823483)                                | Bernard Gagnon                                     | CC BY-SA 4.0    |
| Brazil               | [Pão de Açucar - Sugarloaf Mountain - Zuckerhut - 2022.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/116726503)       | Arne Müseler                                       | CC BY-SA 3.0 de |
| Cambodia             | [Angkor Wat.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/3991230)                                                    | Bjørn Christian Tørrissen                          | CC BY-SA 4.0    |
| Canada               | [Moraine Lake-Banff NP.JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/4092789)                                         | Tobias Alt, Tobi 87                                | CC BY-SA 4.0    |
| China                | [The Great Wall of China at Jinshanling-edit.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/39661035)                  | Severin.stalder                                    | CC BY-SA 3.0    |
| Egypt                | [Pyramids of the Giza Necropolis.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/40998161)                              | KennyOMG                                           | CC BY-SA 4.0    |
| France               | [Mont-Saint-Michel vu du ciel.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/79528206)                                 | Amaustan                                           | CC BY-SA 4.0    |
| Germany              | [Schloss Neuschwanstein (45 mm).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/151122520)                              | AuHaidhausen                                       | CC BY 4.0       |
| Greece               | [Oia sunset - panoramio (2).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/59561602)                                   | TomasEE                                            | CC BY 3.0       |
| India                | [Taj Mahal, Agra, India edit2.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/11293223)                                 | Yann; edited by King of Hearts                     | CC BY-SA 4.0    |
| Indonesia            | [Yogyakarta Indonesia Prambanan-temple-complex-02.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/43357334)             | CEphoto, Uwe Aranas                                | CC BY-SA 3.0    |
| Italy                | [Firenze Panorama del Centro con il Duomo e Palazzo Vecchio.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/93372210)   | PROPOLI87                                          | CC BY-SA 4.0    |
| Japan                | [View of Mount Fuji from Ōwakudani 20211202.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/156462791)                  | Suicasmo                                           | CC BY-SA 4.0    |
| Jordan               | [Al Deir Petra.JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/29674565)                                                | Azurfrog                                           | CC BY-SA 3.0    |
| Kenya                | [Lake-Nakuru-Baboon-Hill-View.JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/22879233)                                 | Bjørn Christian Tørrissen                          | CC BY-SA 3.0    |
| Malaysia             | [Kuala Lumpur Malaysia Skyline-03.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/37651385)                             | CEphoto, Uwe Aranas                                | CC BY-SA 3.0    |
| Maldives             | [Malé.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/64751484)                                                         | Shahee Ilyas                                       | CC BY-SA 3.0    |
| Mauritius            | [Le Morne Peninsula in Mauritius (53697779236).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/148043211)               | dronepicr                                          | CC BY 2.0       |
| Mexico               | [Chichen Itza 3.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/7647000)                                                | Daniel Schwen                                      | CC BY-SA 4.0    |
| Morocco              | [2018 01 (Blue) - Chaouen.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/66006858)                                     | Fbrandao.1963                                      | CC BY-SA 4.0    |
| Nepal                | [Phewa lake, Pokhara.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/40358783)                                          | Jmhullot                                           | CC BY-SA 3.0    |
| Netherlands          | [The windmills of Kinderdijk.JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/21194681)                                  | Tarod                                              | CC BY-SA 3.0 nl |
| New Zealand          | [Milford Sound (New Zealand).JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/996862)                                    | Maros Mraz                                         | CC BY-SA 3.0    |
| Oman                 | [Nizwa (5).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/6841227)                                                     | Andries Oudshoorn                                  | CC BY-SA 2.0    |
| Peru                 | [Machu Picchu, 2023 (012).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/159377526)                                    | Draceane                                           | CC BY-SA 4.0    |
| Philippines          | [El Nido Bay December 2018.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/150742886)                                   | Kalithecat00                                       | CC BY-SA 4.0    |
| Portugal             | [Sintra - Palacio da Pena (20332995770).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/42653194)                       | Singa Hitam                                        | CC BY 2.0       |
| Qatar                | [Souq Waqif, Doha, Catar, 2013-08-05, DD 84.JPG](https://commons.wikimedia.org/wiki/Special:Redirect/page/29341398)                   | Diego Delso                                        | CC BY-SA 3.0    |
| Saudi Arabia         | [Old Jeddah (Al Balad) architecture 3 Feb 2022.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/145177892)               | Francisco Anzola                                   | CC BY 2.0       |
| Seychelles           | [Luftbild Insel La Digue Seychellen.DNG (39617026111).jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/65465588)         | dronepicr                                          | CC BY 2.0       |
| Singapore            | [Skylines of the Central Business District, Singapore at dusk.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/81619823) | Basile Morin                                       | CC BY-SA 4.0    |
| South Africa         | [20131119 162543b.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/32565506)                                             | Claudirene                                         | CC BY-SA 3.0    |
| South Korea          | [Seongsan Ilchulbong from the air.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/31717273)                             | Korea.net / Korean Culture and Information Service | CC BY-SA 2.0    |
| Spain                | [Granada - View from Mirador de San Nicolás - 02.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/149508861)             | Diego Delso                                        | CC BY-SA 4.0    |
| Sri Lanka            | [Sigiriya (141688197).jpeg](https://commons.wikimedia.org/wiki/Special:Redirect/page/73810914)                                        | Wrobell                                            | CC BY-SA 3.0    |
| Tanzania             | [Kilimanjaro from Amboseli.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/54046333)                                    | Sergey Pesterev                                    | CC BY-SA 4.0    |
| Türkiye              | [Hagia Sophia (228968325).jpeg](https://commons.wikimedia.org/wiki/Special:Redirect/page/71442817)                                    | Adli Wahid                                         | CC BY-SA 3.0    |
| United Arab Emirates | [View from Jebel Jais - panoramio.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/60640258)                             | wilhelmtittes                                      | CC BY 3.0       |
| United Kingdom       | [Tower Bridge at Dawn.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/35601800)                                         | Fuzzypiggy                                         | CC BY-SA 3.0    |
| United States        | [Canyon River Tree (165872763).jpeg](https://commons.wikimedia.org/wiki/Special:Redirect/page/73619388)                               | Lennart Sikkema                                    | CC BY 3.0       |
| Vietnam              | [Ha Long Bay in 2019.jpg](https://commons.wikimedia.org/wiki/Special:Redirect/page/83218156)                                          | Taewangkorea                                       | CC BY-SA 4.0    |
