# Americco Holidays — UI/UX Design Specification

**Version:** 1.1 | **Date:** 22 December 2026 | **Status:** Homepage design and color palette approved by the owner on 22 December 2026; logo and photography rights still pending  
**Reference:** PayMyTravel is functional inspiration only. Build an original Americco Holidays identity rather than a replica. The approved reference is the UX-03 homepage prototype (section 5), not a Figma file.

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
| --brand | #123D54 | Header, primary CTA |
| --brand-foreground | #FFFFFF | On brand CTA |
| --accent | #176B6B | Links and selection |
| --border | #DCE4E7 | Inputs, dividers |
| --focus | #006D77 | Visible focus outline |
| --success | #17643D | Verified success |
| --warning | #9A5300 | Indicative fares / expiry notices |
| --error | #B42318 | Validation/errors |

Homepage additions, defined in `apps/web/app/home.css`:

| Token | Value | Usage |
|---|---|---|
| --sun | #E3A461 | Logo sun and the Saved count on dark backgrounds |
| --navy | #0C2133 | Featured destinations band |
| Accent on dark | #8FD0C6 | Replaces --accent on the photo header and navy band |

On a photograph or navy background, text, icons and focus rings are white. Search panels and dialogs are always white with the light tokens.

Typography (approved): Inter Variable for interface text, and Newsreader Variable for the hero headline, section headings and destination names only. Both are self-hosted.

Type scale as built (fluid, desktop / mobile):

| Role | Size |
|---|---|
| Hero headline (Newsreader) | 44–68 px / 36–48 px |
| Section heading H2 (Newsreader) | 34–46 px / 26–34 px |
| Featured destination name (Newsreader) | 30–40 px |
| City names and dates in the search panel | 22–28 px / 22 px |
| Holiday card title | 18–22 px |
| Body and links | 15–16 px |
| Field labels, airport names, notes | 13 px |

Key labels should be at least 14 px. The 13 px search-panel labels are a known exception until the owner decides otherwise. Keep lines to about 65–75 characters.

Layout as built: 4 px spacing base. Page gutter 16 px on phones, growing with the screen to 64 px. Content width 1248 px. Card, panel and deck radius 16 px; search field group 12 px; buttons 9 px. Shadows are soft and used only to lift the search panel and deck cards. Full pill shapes are used only for the main search action, deck labels and position dots.

Imagery: owned or licensed real photographs (no unverified asset scraping, inaccurate landmarks or implied services). Use 3:2 or 4:3 cards and carefully positioned 16:9/landscape heroes; provide alt text, allow responsive crop and reserve aspect ratio. Use gradients/overlay only for legibility when needed.

## 3. Layout system and responsiveness

| Viewport | Grid and navigation |
|---|---|
| 320–479 px | Single-column discovery/search; 16 px gutters; full-width primary CTA; accessible mobile nav |
| 480–767 px | Adaptive cards, two columns only where naturally readable; stacked search groups |
| 768–1023 px | Two-column cards, responsive navigation, 24–32 px gutters |
| 1024–1439 px | 3-column holiday and destination grids; search fields in one row; sticky filters where beneficial |
| 1440+ px | Same 3-column grids within the 1248 px content width; controlled hero crop |

On the homepage, the featured destinations deck shows five cards from 768 px up, and one card with the edges of its neighbours below that.

Use CSS responsive layouts and modern image sizing; avoid fixed-width grids that cause overflow. Main content remains reachable with browser zoom and text resize. Avoid blocking overlays. Sticky booking CTA optional on mobile with safe-area and unobstructed content; no stacking competing fixed widgets.

## 4. Site navigation and IA

| Group | Pages |
|---|---|
| Home | / |
| Holidays | /holidays, /holidays/[slug] |
| Destinations | /destinations, /destinations/[slug] |
| Flights and hotels | /flights, /hotels only within agreed capability |
| Other services | /services/[slug] approved services or enquiry |
| Offers | /offers only if valid content |
| Content | /blog, /blog/[slug], /about, /contact, /faq |
| Booking flow | /booking/review/[intentId], /booking/return only with verified contract |
| Legal | /privacy, /terms, /booking-policy |
| Staff | /admin/* separate protected layout |

Header: original Americco logo (owner asset pending), primary links, approved support contact; no fake loyalty or account elements. Optional local account icon later. Remaining services in accessible overflow/mega menu only if needed. Mobile drawer includes support and services; closable by keyboard and has correct focus restoration.

## 5. Home page blueprint

### Approved homepage (UX-03, 22 December 2026)

```text
COVER PHOTO (arrows change the photo)
  Logo · Home  Destinations  Holiday packages  Travel guide · Saved · [Plan a trip]
  See the world at your pace.                     Location  [←] [→]
  ┌ white search panel ───────────────────────────────────────────
  │ [Flights] [Holidays]               Planning preview · nothing is booked
  │ ( ) One way  (•) Round trip  ( ) Multi-city
  │ From ⇄ To │ Departure │ Return │ Travellers & class
  └──────────────────────── (Review trip) ────────────────────────
NAVY BAND
  Featured destinations                                   View all →
    [small] [medium] [ LARGE CENTRE CARD ] [medium] [small]
                    [←]  • • • • • •  [→]
WHITE
  Holiday packages · Travel guide · Footer
```

- The search panel opens on Flights. City names are large, airport codes small, and dates read as "23 Dec ’26, Wednesday". The single round action button overlaps the bottom edge of the panel. The Holidays tab holds the destination, style and length search, and each tab keeps its entries.
- Flights is a local planning preview until FastMyTrip capability is confirmed. It checks the trip and shows an editable summary, but never shows fares or seats and never sends data. Section 6 (Flights/hotels) still governs any live search.
- On phones, From and To stack, the two dates sit side by side, and the action button stays in reach. The deck shows one card with the edges of its neighbours.
- The deck is static for now. Card motion is pending the owner's animation reference and must follow section 8.

The outline below is the original proposal, kept for reference. Where they differ, the approved homepage above takes precedence.

Desktop reading order:

```text
┌────────────────────────────────────────────────────────────┐
│ Americco logo       Holidays  Destinations  Services  Help │
├────────────────────────────────────────────────────────────┤
│  Original destination photograph                          │
│  Clear travel value proposition                            │
│  [Explore holidays]  [Ask our team]                         │
│                                                            │
│  [Holiday search/destination] [Dates*] [Travelers*] [Search] │
├────────────────────────────────────────────────────────────┤
│ Enabled travel services: Flights / Hotels / Holidays / ... │
├────────────────────────────────────────────────────────────┤
│ Featured destinations      [View all]                      │
│ [photo + label] [photo + label] [photo + label]             │
├────────────────────────────────────────────────────────────┤
│ Curated holiday packages                                   │
│ [image, duration, verified price basis, CTA] ...             │
├────────────────────────────────────────────────────────────┤
│ Verified service advantages / travel enquiry               │
├────────────────────────────────────────────────────────────┤
│ Travel inspiration/blog + footer/legal/support             │
└────────────────────────────────────────────────────────────┘
```

*Dates/travelers only when relevant to the approved service. Curated local search may simply use destination/category. Do not imply live inventory.

Mobile: concise header; compact hero with optimized image; stacked search with labeled fields; horizontal service shortcuts only if accessible and discoverable; single/two-column cards sized naturally; prominent support and booking info. Avoid huge hero height pushing search below initial viewport. Do not use forced auto-carousel for critical search.

## 6. Page requirements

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
- Disable parallax/heavy effects, elaborate pointer tracking, forced scroll-jacking and continuous backgrounds on mobile; honor prefers-reduced-motion and avoid hiding essential content before animation.
- No auto-playing video by default. No indefinite animations on background tab. Visual transitions must not block interaction.
- Test actual low/modest-end Android with slow network, rapid menu scrolling and date picker interactions, not only powerful desktop.

## 9. Accessibility, SEO and content

Target WCAG 2.2 AA for core journey, verify with axe and manual keyboard/screen reader smoke checks. Maintain visible focus, contrast, logical headings, descriptive alt, language, clear status, zoom support, practical ~44 px touch targets. Color alone is not status.

SEO: SSR or appropriate prerender/revalidation for public pages, unique title/meta, canonical, sitemap, truthful structured data and redirects from verified old URLs; private review/admin/account pages noindex and access-controlled. Use approved licensed assets and verified details/reviews; reject fake scarcity and unauthenticated booking statuses.

## 10. Design deliverables and handoff checklist

- [x] Homepage visual direction, color palette and typography approved by the owner (22 December 2026, UX-03).
- [ ] Brand assets/rights and tone approved.
- [ ] Sitemap + user flows for guest, enquiry, handoff, admin.
- [ ] Low-fidelity desktop/mobile wireframes (home, listing, detail, review, enquiry, key admin).
- [ ] High-fidelity visual system and responsive variants.
- [ ] Prototype interactions including failure states, reduced motion and handoff disclosure.
- [ ] Token sheet, typography/spacing, component variants, asset exports and implementation notes.
- [ ] Review with owner and developer; resolve decisions in MEMORY.md.
- [ ] Validate screenshots and responsive behavior after implementation; use spec and PRD acceptance criteria.

No final Figma prototype, photography pack or interface implementation is delivered by this document. They remain tasks in TASKS.md.
