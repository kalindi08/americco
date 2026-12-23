# Secondary-page audit

Checked on 23 December 2026. Local preview: `http://127.0.0.1:3100/`. Live site: `https://americcoholidays.com/`. This work is local only and has not been deployed.

Pages below were opened in the browser or requested over HTTP. A page is not listed as tested unless it was actually opened.

## Before this work

| Route | Local / live observation |
| --- | --- |
| `/` | Approved homepage, logo, navigation, hero and Featured Destinations already in place. |
| `/destinations` | Directory existed. Live site still lists **46 destinations**. |
| `/holidays` | Six labelled sample holidays. |
| `/our-offices` | Five FastMyTrip branch countries, without the later map and branch-card layout. |
| `/about`, `/contact`, `/help`, `/customize` | Missing locally and live. Live `/about`, `/about.php` and `/contact.php` return 404. |
| Legacy PHP URLs | Search results still show older PHP pages. Live `robots.txt` returns 404. Live responses send `X-Robots-Tag: noindex, nofollow`. `www` returns 301 to the apex host. |

## After this work, local preview

| Route | Result |
| --- | --- |
| `/` | Homepage hero, logo, navigation and Featured Destinations unchanged. Where to Next uses six continent photo cards and six interest links. Global Presence uses a navy band, Natural Earth map and five branch cards. |
| `/destinations` | Photo hero, filters, **192 destinations**. Pakistan search returns 0. |
| `/destinations?interest=beach` | 21 destinations. |
| `/destinations?q=pakistan` | Empty result, not a supported holiday country. |
| `/destinations/region/asia` | 44 countries, Fuji hero, no Pakistan. |
| `/destinations/vietnam` | Photo hero, ISO facts, quote invite. |
| `/destinations/vietnam/hanoi` | Navy band because no licensed city photo; quote invite. |
| `/destinations/ghana` | ISO facts Accra / GHS / English; draft; quote invite; no photo. |
| `/destinations/cambodia` | Phnom Penh, Siem Reap, Angkor Wat. |
| `/destinations/cambodia/siem-reap` | City page, Angkor Wat, SAI airport, quote invite. |
| `/destinations/cambodia/siem-reap/angkor-wat` | Attraction page; no guide yet. Quote and customize links use `cambodia`. |
| `/destinations/pakistan`, `/destinations/north-korea` | HTTP 404. |
| `/holidays` | Six sample holidays. |
| `/holidays?country=switzerland&style=beach` | Empty state with Clear filters and Request a quote. |
| `/holidays/temples-and-terraces-of-bali` | Photo hero, sample itinerary, no price. Quote and customize links use `indonesia`. |
| `/holidays/not-a-package` | HTTP 404. |
| `/about` | Photo hero and planning copy. No invented company history. |
| `/contact?destination=ghana` | Names Ghana. No address, phone or PII form. |
| `/help` | Search and FAQ. Visa advice is not published. |
| `/customize?destination=vietnam` | 192 countries plus the placeholder. Pakistan and North Korea absent. |
| `/our-offices` | Map, five branch cards, contacts unpublished. |
| `/our-offices/india`, `/united-states`, `/united-kingdom`, `/singapore`, `/kenya` | Shared template. City, address, phone and hours stay “To be confirmed”. |
| `/our-offices/not-a-branch` | HTTP 404. |
| `/flights` | Sample DEL–SIN search still works. Booking stays disabled. |
| `/no-such-page` | HTTP 404 with destination, holiday and quote links. |
| `/about.php`, `/contact.php`, `/destination.php`, `/package-details.php` | Local 308 redirects. |
| `/sitemap.xml` | HTTP 200. Includes offices, regions, 192 countries, cities and sample holidays. Pakistan absent. Attraction URLs are not listed. |
| `/robots.txt` | HTTP 404 locally and live. |

## Remaining gaps

- Live site still serves the earlier 46-country preview. This work is not deployed.
- Search engines can still show older PHP snippets because those URLs remain indexed and the live preview is `noindex`.
- Attraction URLs work but are omitted from the sitemap so sitemap generation stays inside the catalogue rate limit.
- Detail-page `loading.tsx` files were removed after they turned `notFound()` responses into HTTP 200.
- 146 countries still have no licensed photograph or city records.
- Office addresses, phones, hours and staff remain unpublished pending client approval.
