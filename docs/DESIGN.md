# Americco Holidays — UI/UX Design Specification

**Version:** 1.3 | **Date:** 23 December 2026 | **Status:** Owner-approved homepage design, palette and typography. Logo and photography rights remain open.

**Reference:** Use the [Flights-first homepage on port 3100](http://127.0.0.1:3100/) and the live [americcoholidays.com](https://americcoholidays.com/) preview, plus the [responsive screenshots](design/REVIEW.md), for future work. This is the single approved UX-03 design.

## 1. Design objective

Make the website feel like an established, trustworthy modern travel company: clear, editorial, image-led and conversion-oriented, with a delightful but fast mobile experience. Visitors should see what the company offers immediately, discover a relevant trip, understand conditions, and continue to FastMyTrip without confusion.

### Principles

- Brand first, not generic SaaS: intentional typography, striking real destination photography, restrained surfaces and confident hierarchy.
- Light primary theme, minimal gradients, no neon/purple defaults, no ornamental pills or clutter. Dark sections only where visually purposeful.
- Clear and compact search/discovery UI; show fewer high-value actions than too many service categories.
- Premium doesn't mean excessive motion. Motion supports feedback and orientation, not decoration or scrolling control.
- Accessible, honest copy, plain-language navigation, transparent price basis and booking responsibilities.

## 2. Approved visual foundation

The owner approved this palette on 22 December 2026 after reviewing the UX-03 homepage. Use these tokens for all new pages and don't add one-off colors. Axe found no contrast failures at 320, 390, 768 and 1440 px or in the dialogs. Check contrast again for every new state.

| Token | Light value | Usage |
|---|---|---|
| --background | #F8F8F5 | Warm near-white canvas |
| --surface | #FFFFFF | Cards, forms, modal |
| --foreground | #132638 | Ink text |
| --muted-foreground | #52616B | Secondary text |
| --brand | #123D54 | Primary controls and search action on hover |
| --brand-foreground | #FFFFFF | On brand CTA |
| --accent | #176B6B | Active tab, search action, links and selection |
| --border | #DCE4E7 | Inputs, dividers |
| --focus | #006D77 | Visible focus outline |
| --success | #17643D | Verified success |
| --warning | #9A5300 | Indicative fares / expiry notices |
| --error | #B42318 | Validation/errors |

Brand additions, defined in `apps/web/app/globals.css`:

| Token | Value | Usage |
|---|---|---|
| --sun | #E3A461 | Logo sun and the Saved count on dark backgrounds |
| --navy | #0C2133 | Featured destinations band |
| Accent on dark | #8FD0C6 | Replaces --accent on the photo header and navy band |

On a photograph or navy background, text, icons and focus rings are white. Search panels and dialogs are always white with the light tokens.

Typography (approved): Inter Variable for interface text, and Newsreader Variable for the hero headline, section headings and destination names only. Both are self-hosted. Headlines are upright, with no italic emphasis. Use weights 400 and 500, and 600 only for values that need weight, such as dates and traveller counts. The logo lockup keeps its own weights and uppercase "HOLIDAYS". Headings, labels and buttons have no trailing period.

Interface details (unslop polish, 22 December 2026): one Lucide icon set at 18 px (16 px inline) with a 1.5 stroke; one easing, `--ease`; neutral shadows; tabular figures for times and prices. Hover scaling stays off except the homepage service dock, which magnifies the nearest item on pointer proximity (owner request, 23 December 2026). The signature is a dashed route line with a plane (`features/flights/route-line.tsx`), used between cities in the homepage trip review and in the `/flights` sample itinerary.

Type scale as built (fluid, desktop / mobile):

| Role | Size |
|---|---|
| Hero headline (Newsreader) | 44–68 px / 36–48 px |
| Section heading H2 (Newsreader) | 34–46 px / 26–34 px |
| Featured destination name (Newsreader) | 30–40 px |
| City names and date numerals in the search panel | 22–28 px / 22 px (20 px below 360 px) |
| Holiday card title | 18–22 px |
| Body and links | 15–16 px |
| Field labels, airport names, notes | 13 px |

Key labels should be at least 14 px. The 13 px search-panel labels are a known exception until the owner decides otherwise. Keep lines to about 65–75 characters.

Layout as built: 4 px spacing base. Gutters scale from 16 to 64 px at 4% of the viewport until the content reaches its 1248 px cap. Card, panel and deck radius 16 px; search field group 12 px; buttons 9 px. Soft shadows lift the panel, its action and the deck cards. Use pill shapes for the main search action, deck labels and position dots.

Imagery: owned or licensed real photographs (no unverified asset scraping, inaccurate landmarks or implied services). Use 3:2 or 4:3 cards and carefully positioned 16:9/landscape heroes; provide alt text, allow responsive crop and reserve aspect ratio. Use gradients/overlay only for legibility when needed.

## 3. Layout system and responsiveness

| Viewport | Grid and navigation |
|---|---|
| 320–479 px | Drawer, stacked From and To, paired dates and centred action. One column of cards. |
| 480–767 px | Same search layout and compact header; two columns of cards. |
| 768–1023 px | Drawer and visible Plan a trip. Route above dates and travellers; holiday filters in one row. Two columns of cards. |
| 1024–1439 px | Full navigation, one row per flight and three-column holiday and destination grids. |
| 1440+ px | Same layouts within the 1248 px content width; controlled hero crop. |

On the homepage, Featured destinations is a CardSwap stack. From 768 px it shows the front card with neighbouring cards fanned behind it; below that it shows one card with the edges of its neighbours.

Use CSS responsive layouts and modern image sizing; avoid fixed-width grids that cause overflow. Main content remains reachable with browser zoom and text resize. Avoid blocking overlays. Sticky booking CTA optional on mobile with safe-area and unobstructed content; no stacking competing fixed widgets.

## 4. Site navigation and IA

The local preview implements `/` and the development-only [connection check](http://127.0.0.1:3100/foundation). Header links navigate within the homepage. Flights and Holidays are tabs, not separate routes. The following table is the proposed production sitemap.

| Group | Pages |
|---|---|
| Home | / |
| Holidays | /holidays, /holidays/[slug] |
| Destinations | /destinations, /destinations/region/[slug], /destinations/[country], /destinations/[country]/[city], /destinations/[country]/[city]/[attraction] |
| Offices | /our-offices (FastMyTrip branch countries) |
| Flights and hotels | /flights, /hotels only within agreed capability |
| Other services | /services/[slug] approved services or enquiry |
| Offers | /offers only if valid content |
| Content | /blog, /blog/[slug], /about, /contact, /faq |
| Booking flow | /booking/review/[intentId], /booking/return only with verified contract |
| Legal | /privacy, /terms, /booking-policy |
| Staff | /admin/* separate protected layout |

Production header: original Americco logo (owner asset pending), primary links and verified support contact. Only add services and account controls when supported. Preserve the keyboard-accessible mobile drawer and focus restoration.

## 5. Home page blueprint

### Approved homepage (UX-03, 22 December 2026; dock, CardSwap and cover motion 23 December 2026)

```text
COVER PHOTO (18 photographs; arrows change the photo)
  Logo · Preview · Home  Destinations  Holiday packages  Travel guide · Saved · [Plan a trip]
  See the world at your pace                      Location  [←] [→]
  ┌ forest-teal service dock ─────────────────────────────────────
  │ [Flights] [Hotels] [Holidays] [Bus]
  └ white search panel ───────────────────────────────────────────
  │ Planning preview · nothing is booked
  │ ( ) One way  (•) Round trip  ( ) Multi-city
  │ From ⇄ To │ Departure │ Return │ Travellers & class
  │                                      [ Review trip ]
PROMOTIONAL MARQUEES
  Live offers, only while a published campaign is in date
  Discover Israel · Jerusalem Tel Aviv Haifa Eilat Nazareth Dead Sea
NAVY BAND
  Featured destinations                                   View all →
    CardSwap stack of sample journeys
    [←]  • • • • • •  [→]
LIGHT SECTIONS
  Holiday packages · Our global presence · Travel guide · Footer
```

- **Search panel:** Flights opens first with Round trip selected. The four services sit in a forest-teal dock attached to the warm panel, each with a permanent icon and label. The selected service uses the accent fill. Keep the planning notice visible. The teal action sits in the panel, aligned to the end of the form. Arrow keys, Home and End switch services. Switching preserves every draft. Hover never changes the selected service. On pointer devices with motion allowed, moving across the dock magnifies the nearest item to 1.15 and lifts it 12 px, with a smaller neighbour response. Reduced motion and coarse pointers turn that magnification off.
- **Flights:** Show cities prominently with airport details beneath. Support one way, round trip and up to four multi-city legs, dates, up to nine travellers and cabin class. **Review trip** focuses the first invalid field or opens an editable local summary. It never requests fares, inventory or reservations. This is distinct from booking review in section 6.
- **Place fields (owner request, 22 December 2026):** From, To and Where to are type-to-search comboboxes on `/` and `/flights`. Nothing is listed until the visitor types. A city, airport code, state, country or common former name (Bombay, Madras, UAE, USA) suggests matching airports or places, India first. Each option shows the code or a pin, the city, then the airport name and region. Arrow keys, Enter and Escape work; an exact airport code may be typed directly. With no match, the list explains what to try. The list opens over the white panel without clipping its rounded corners.
- **Hotels and Bus (preview, 22 December 2026):** Local planning forms with the same row, cell and action as Flights, and no trip-type radios. Hotels: Where to, Check-in, Check-out and Rooms & guests (up to five rooms, ten adults, six children, thirty nights). Bus: From and To Indian cities with a swap button, Travel date and Passengers (up to six). **Review stay** and **Review journey** focus the first invalid field or open an editable summary saying no rates, rooms or seats are shown and nothing is booked. On phones of 539 px or less, the four tabs become equal columns with the icon above the label.
- **Holidays:** Filter six sample itineraries by destination, travel style and duration. On phones the destination spans both columns above style and duration. Below 360 px those three filters stack so the values stay readable. **Search holidays** sits in its own warm row. Provide a result count, reset, edit and no-match recovery.
- **Cover photograph:** Previous and Next cycle 18 local photographs. During a change the cover opens as AccordionGallery strips for 0.6 s, then the new photograph fills the cover. Reduced motion makes the change instant.
- **Promotional marquees (owner request, 23 December 2026):** Two 48 px strips sit between the booking panel and Featured destinations. Live offers uses the warm canvas and teal type, moves right to left, and stays hidden until a published campaign is in date. Discover Israel uses the forest-teal brand fill and ivory type, moves left to right more slowly, and opens a dialog with a licensed place photograph, credit, current official travel notes and an Explore destination action. Both strips pause on hover, focus and an explicit Pause control. Reduced motion stops the movement. No discount, price or availability is invented.
- **Featured destinations:** The CardSwap stack holds the six sample journeys. In local development it also holds pictured draft country cards that open destination pages. Production hides those drafts, so the live stack stays at six samples until an editor publishes countries. The stack autoplays every 4.5 s unless the visitor prefers reduced motion, and pauses on hover, off-screen and in a background tab. Arrows, dots, side cards and a cursor swipe change the front card. Open a sample itinerary, save it, or choose **View all** for the sample grid. A swipe must not follow a country link.
- **Footer (proposed, 22 December 2026):** shared by `/` and `/flights` (`features/home/footer.tsx`). An invitation on the Matterhorn photo, "Plan your next journey", with one white "Plan a trip" action. Below, a navy band with the logo, a one-line description and Plan, Explore and Preview link columns that point only to existing sections and pages, fading into the Maya Bay photo with a translucent navy bar for the copyright and preview notice. Both photos load lazily. No ratings, social icons or legal links until the owner supplies verified content and pages.
- **Saved:** Hearts share a shortlist across the deck, grids and itinerary dialog. Selections live in memory for this page only. The guide and footer explain the preview.

## 6. Page requirements

These requirements describe future production flows. Homepage approval does not enable live search, enquiries, staff access or a FastMyTrip handoff.

### Holidays listing
- Breadcrumb, title, useful context only, search results count, sort and filters (destination, duration, category, price only where valid).
- Desktop filter sidebar or compact panel; mobile accessible filter drawer with Apply/Clear; preserve filter state in URL. Default sorted by approved business criteria, not fake popularity.
- Card: licensed hero, title, destination, duration, pricing/currency/basis if verified, a single clear "View package" link.
- Empty state: clear filters/search another destination; no faux results. Load more/pagination with keyboard and URL support as appropriate.

### Holiday detail
- Breadcrumb, title and verified summary, media gallery with accessible controls.
- Overview, key details, cost basis and validity, itinerary by day, inclusions/exclusions, cancellation/terms, FAQs/related alternatives.
- Desktop booking panel alongside primary content, mobile non-obtrusive CTA. "Review & Continue" if supported partner mapping; "Request a quote" where enquiry-only.
- Do not imply availability, payment or reservation confirmed. Clearly label indicative/starting-from price and unit (per person, room, or package).

### Destination detail
- Original location photography, useful verified content, linked curated experiences/packages, seasonal/travel information only when maintained.
- Destination grid has descriptive names, category links and discoverable navigation rather than decorative giant vague cards.

### Flights/hotels (capability gated)
- Mode A: explain customer continues on FastMyTrip and may need to re-enter details; link to approved service.
- Mode B+: show only documented fields and supported criteria. Flight form may use origin/destination, date type, passengers/cabin; hotel form may use destination, dates, room/pax. Client/server validation.
- Actual search results only for Mode D or appropriate documented discovery capability; no fabricated seats, fares, hotel inventory or countdowns.
- Search result availability/price conditions and stale/outage feedback. Use support/enquiry fallback where approved.

**Flight discovery preview (`/flights`, WEB-05, review).** Uses the D-08 header, panel, tokens and type. A shorter photo banner reads "Find a flight" with a development notice. The white panel has One way and Round trip radios, Direct flights only, From and To comboboxes with a swap button, Departure, Return when needed, and Travellers & class (adults, children, infants, four cabins). Multi-city and nearby airports are hidden. Errors list under the form and focus the first invalid field. The result is a single "Sample itinerary" card: per leg, local times, airports, duration, stops and connection airports; a "Test total · not a fare" amount in INR with party and cabin; and "Booking and payment are disabled". No continue button. Empty, invalid, disabled, rate-limited, timeout, unavailable and expired states are announced in the same live region, with retry where useful. Sample routes fill the form only. Verified at 320–1440 px with axe; see [flight discovery](FLIGHT-DISCOVERY.md).

**Holiday and destination pages (`/holidays`, `/holidays/[slug]`, `/destinations`, `/destinations/[slug]`, WEB-03 and WEB-04, review).** Server-rendered from the catalogue API. Inner pages share a header with Destinations, Holiday packages and Flight search (a disclosure menu on phones), a navy title band, the homepage cards and the shared footer. `/holidays` raises the homepage filter panel over the band; destination, style and length live in the URL and the form works without JavaScript. Detail pages set the title, meta and sample notice beside a 4:3 photo. Holiday detail lists the route as stops on the dashed route line, then photos, with a side card for price, inclusions and the notice that booking and payment are disabled. No price is shown unless it is complete and still valid. Drafts and unknown pages use the shared not-found page. On the homepage, Destinations and Holiday packages in the header and phone menu open these pages, and the itinerary dialog adds "View full itinerary" and "About {place}" links; the cards, deck, filters and shortlist still use the local samples. Verified at 320–1440 px with axe.

**Destination discovery (`/destinations`, region, country, city and attraction pages, `/our-offices`, GEO-01, review).** The directory reuses the raised filter panel with search, continent, region (only for the chosen continent) and interest, all in the URL, with a plain GET fallback, 24 per page, an empty state and a region index. Place cards use one layout per list: photo above text when every place has a reviewed photograph, otherwise a hairline-bordered text card; no stand-in images. Detail pages share the navy title band with breadcrumbs and, for drafts, a sun-ruled review note. The body renders only sections that have content: introduction, sourced guides (visa guidance always carries the no-guarantee caution and its check date), cities and attractions, itineraries, packages, a photo gallery with a keyboard lightbox, questions and sources. A side panel holds facts, arrival airports with a "Search flights" link that pre-fills `/flights?to=IATA` only for airports the flight search offers, and the FastMyTrip branch when one exists. A page with no body says there is no guide yet and links to its parent. The homepage adds "Where to next" (continent and interest links plus up to six photographed featured places) and an "Our global presence" band that names FastMyTrip's branch countries and links to `/our-offices`, which states that destinations are not office locations. No prices, ratings, counts of hotels or popularity figures appear. Verified at 320–1440 px with axe.

### Booking review and handoff
1. Selected service/package, dates and traveler criteria if supplied.
2. Price/conditions and verified status; explanatory disclosure that final booking/payment occurs on FastMyTrip.
3. Primary button "Continue to FastMyTrip" (never "Booking confirmed").
4. If price changes, show old/new verified price and require renewed consent.
5. Handoff pending state prevents accidental double click, but backend idempotency is the actual protection.
6. Failed/expired request: human-friendly error, retry/search/enquiry choice, no invented confirmation.
7. Browser return if supported: show only verified parent booking status. Do not ask for unnecessary sensitive or payment data on Americco.

### Enquiry
- Minimal fields: customer name, suitable contact method, service/destination, limited trip details and privacy acknowledgment as approved.
- Visible labels, input types, field-level errors, keyboard submit, success message "Enquiry received" only after backend success. No prechecked optional marketing consent.
- No passport/card or unnecessary sensitive details. Explain support expectations only if owner confirms.

### Admin
- Functional protected layout, not marketing theme: sidebar/top bar, search/table filters, status tabs, clear forms, draft/publish controls.
- Content editing validates publication and SEO/image fields; audit risky actions. Mask private enquiry fields by default with authorized reveal, restrict exports.
- Empty/error/permission-denied states; confirmation for destructive/privileged actions. MFA and backend RBAC are mandatory from day one.

## 7. Component system

| Component | Preferred foundation and key states |
|---|---|
| Button / link | shadcn + tokens; default, hover, focus, pressed, disabled, loading |
| Input / field | Radix/shadcn; label, placeholder, focus, error, hint; no unlabeled fields |
| Select / combobox | Accessible primitives; empty, error, keyboard, no invented airports |
| Calendar | Choose one vetted accessible picker; min/max, disabled dates, open/close, range error |
| Traveler picker | Accessible popover/dialog; min/max, correct labeling, confirm |
| Package and destination card | Original design; reserved image ratio, title, verified metadata |
| Service nav | Clear labels + consistent icons; hide unsupported service |
| Dialog/drawer | Radix focus trap, ESC, close/reopen focus; accessible title |
| Tabs | Keyboard/ARIA navigation and clear selected styling |
| Skeleton | Match final geometry; avoid CLS |
| Toast/status | Announce safe concise feedback; retain actionable inline errors |
| Breadcrumb/pagination | Semantic navigation and meaningful URL/labels |
| Admin table | Responsive rows or scroll-contained table, permissions, states |

Compose trusted primitives; maintain one component per role in apps/web/components/ui. Adapt selected Animate UI/React Bits/21st.dev components only after source, license, accessibility and bundle review. Use Lucide icons consistently; do not use icon-only actions without accessible names.

## 8. Motion specification

- Button/focus/hover response: ~120–180 ms; dialogs/drawers 180–240 ms; meaningful section reveals ~220–350 ms max as design starting values.
- Animate opacity and transform rather than layout. Prefer native CSS or one selected motion solution; only animate when useful.
- Disable parallax/heavy effects, elaborate pointer tracking, forced scroll-jacking and continuous backgrounds on mobile; honor prefers-reduced-motion and avoid hiding essential content before animation. The homepage dock magnification, CardSwap autoplay and AccordionGallery expand follow that rule.
- No auto-playing video by default. No indefinite animations on background tab. Visual transitions must not block interaction.
- Test actual low/modest-end Android with slow network, rapid menu scrolling and date picker interactions, not only powerful desktop.

## 9. Accessibility, SEO and content

Target WCAG 2.2 AA for core journey, verify with axe and manual keyboard/screen reader smoke checks. Maintain visible focus, contrast, logical headings, descriptive alt, language, clear status, zoom support, practical ~44 px touch targets. Color alone is not status.

SEO: SSR or appropriate prerender/revalidation for public pages, unique title/meta, canonical, sitemap, truthful structured data and redirects from verified old URLs; private review/admin/account pages noindex and access-controlled. Use approved licensed assets and verified details/reviews; reject fake scarcity and unauthenticated booking statuses.

## 10. Design deliverables and handoff checklist

- [x] Homepage visual direction, color palette and typography approved by the owner (22 December 2026, UX-03).
- [x] Flights-first homepage, Holidays tab and manual deck checked at 320–1920 px; [desktop, tablet and phone references](design/REVIEW.md) refreshed.
- [ ] Brand assets/rights and tone approved.
- [ ] Sitemap + user flows for guest, enquiry, handoff, admin.
- [ ] Low-fidelity desktop/mobile wireframes (home, listing, detail, review, enquiry, key admin).
- [ ] High-fidelity visual system and responsive variants.
- [ ] Prototype interactions including failure states, reduced motion and handoff disclosure.
- [ ] Token sheet, typography/spacing, component variants, asset exports and implementation notes.
- [ ] Review with owner and developer; resolve decisions in MEMORY.md.
- [ ] Validate remaining screens and test on physical devices and with screen readers.

The running homepage is the approved visual baseline. The [other five layout studies](design/layouts.html) remain proposals. See [TASKS](TASKS.md) for outstanding design and launch checks.
