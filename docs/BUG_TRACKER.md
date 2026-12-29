# Bug tracker

## 29 December 2026 · Footer payment logos

Resolved the outdated payment row. Verified five readable marks and no wallet entry on the public footer. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

Resolved the production mismatch where only six sample holidays appeared and three owner tours returned 404. Verified the public directory, pilgrimage pages, Jerusalem, enquiry steps and brochure downloads. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

Resolved locally. Full-page route skeletons, missing reverse dialog exits, instant interior menus, stripped catalogue card motion, permanent LogoLoop `will-change`, unanimated office selection, and an interior stylesheet that overrode the shared menu and office-panel animations. [Report](PHASE_9_2_MOTION.md). Physical-device QA remains open.

## 29 December 2026 · Americco pilgrimage brochures

Verified that both Holy Land PDF copies omit local-file links and preserve the source text. Confirm the Baitul Giza stop before including it in the daily programme. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

Resolved locally. The directory screens still used the previous hero, one missing city photo hid its neighbours, controls clipped beside country facts and the Bali form was squeezed into the price sidebar. Repeated country images were also reaching quote summaries. Chrome checks passed on desktop and emulated mobile. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

Resolved locally under WEB-02, WEB-04, WEB-05 and LEAD-01. Flight loading moved the footer, country-card photos covered labels and mobile controls touched the picker and itinerary. Fixed these and accessibility regressions in route narration, traveller spacing, headings and continent names. Physical keyboard and Safari testing remain open. [Report and local evidence](UI_REFERENCE_REVIEW.md).

29 December 2026. WEB-02. VERIFIED locally. Eliminated the gaps and simultaneous resizing of 18 background photos. Fixed a blank intro and early dismissal on slow phone connections. [Cover and intro evidence](handoffs/cursor.md#cover-and-mobile-intro).

28 December 2026. UX-05. VERIFIED locally. All six Plan a trip choices reach itinerary listings. Touch presses and cancelled presses now work in Chrome emulation. [Picker evidence](handoffs/cursor.md#travel-style-picker).

28 December 2026 · UX-05. VERIFIED locally. The flight planner airplane follows the dotted route and stays centered with reduced motion. [Chrome evidence](handoffs/cursor.md#flight-route-motion).

28 December 2026. Corrected small airport touch targets, the mobile swap button being covered by a focused city field and empty airport results blocking Review trip. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Fixed the interior navigation issues, overlapping filter controls, Help topic routing, flight destination persistence and staff preview skip link. CMS-01-429 is partially mitigated by sharing public reads. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. VERIFIED locally. Fixed mixed currencies and unclear price units in the review catalogue. All 206 itinerary pages matched the expected rupee amounts. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. VERIFIED locally. Fixed missing catalogue entries, invisible titles and prices on white cards, missing Quick view days and the Jerusalem city 404 in local preview. Tested the finder and dock in Chrome. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. VERIFIED locally. Fixed duplicate photo originals that survived byte checks, cross-country pilot galleries and missing photo credits. Startup no longer attempts commercial-field reads to reseed existing research. The locked Jerusalem record retains its original data. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** See [session evidence](handoffs/cursor.md#active-work).

Local `main` notes. Statuses match [TASKS.md](TASKS.md).

## Open

| ID | Area | Status | Notes |
| --- | --- | --- | --- |
| DOCK-CONTACTS | Floating dock | BLOCKED | Call and WhatsApp offer alternate contact paths until verified Americco telephone and WhatsApp Business numbers are published. |
| DOCK-WHATSAPP-MARK | Floating dock | BLOCKED | Official WhatsApp mark stays unused until a verified WhatsApp number exists and the unmodified Meta asset can be published. |
| CMS-01-429 | Staff / catalogue | PARTIAL | Shared public requests and partial destination results reduce the impact of quota exhaustion. The final two-worker suite passed 68/68. Distinct reads can still hit the API quota and an unavailable page can return HTTP 200. |
| DEVICE-QA | QA | IMPLEMENTED | Physical Android, Firefox and WebKit for Phase 9.1 remain unverified. Phase 1–8 Firefox and WebKit subsets passed 58/58. |
| BUG-FLT-DONE | Flights | PARTIAL | Sample results now show an inactive Continue to FastMyTrip control and state that handoff is unavailable. Traveller-dialog copy on the homepage planner is still unfinished. |
| HOME-FINDER-GRID | Homepage | PARTIAL | View packages opens the selected catalogue collection. The fallback sample grid and session Saved remain available. |

## Closed locally

| ID | Area | Status | Notes |
| --- | --- | --- | --- |
| BUG-FLT-URL | Flights | VERIFIED | Destination changes persist through refresh using the existing airport prefill. The default route has a clean URL. |
| BUG-NAV | Inner pages | VERIFIED | Desktop and mobile menus include the travel links, including Travel guide. Active links, Escape, focus return and outside dismissal checked. |
| BUG-LOAD | Directories | VERIFIED | A delayed directory transition leaves the heading visible with a slim progress indicator. |
| DOCK-MIDPAGE | Public pages | VERIFIED | Contact date and office actions clear the dock in the tested layouts. Broader coverage remains CP91-43. |
| CITY-MIXED-CARDS | Destinations | VERIFIED | Consistent text list for partial photo sets. Checked Bali and Jakarta. |
| CUSTOMIZE-DUP-DEST | Enquiry | VERIFIED | One destination field after country selection. |
| HELP-INVITE-COPY | Help | VERIFIED | Removed internal form approval language. |
| FORMAT-LOGOLOOP | Tooling | VERIFIED | Prettier passed across the workspace target. |
| PROD-SAMPLE-MARKS | Footer | VERIFIED | Local production mode shows labelled mocks by owner request and general payment categories. Old Fixture and Pay marks removed. |
| HOME-LOGO | Homepage | VERIFIED | Same-page logo scrolls to top without loading. Preview label removed. |
| INTRO-CHROME | Homepage | VERIFIED | One decoded intro sequence prevents overlapping greetings and welcome. Chrome replay checks passed. |
| ITINERARY-COLLAPSE | Holidays | VERIFIED | Collapsed day content stays within one grid row. |
| MARQUEE-CONTROLS | Homepage and footer | VERIFIED | All four rows scroll without visible playback buttons. Hover and focus still pause movement. |
| DOCK-LABEL | Floating dock | VERIFIED | Measured desktop labels keep the pill centred. Mobile has five visible shortcuts with raised Support. |
| DOCK-HIDDEN | Floating dock | VERIFIED | Six desktop actions. Compact layouts keep Call under Support. Phone and WhatsApp still need verified numbers. |
| DOCK-SCROLL | Floating dock | VERIFIED | Desktop returns 300 ms after scroll. Mobile reappears on upward scroll or after 1.2 s idle. |
| DOCK-RESUME | Floating dock | VERIFIED | Closing a pointer-opened panel no longer freezes label rotation. Keyboard focus still holds the selected action. [Dock verification](handoffs/cursor.md#dock-follow-up). |
| DOCK-HOVER | Floating dock | VERIFIED | Individual icon motion and 600 ms label transitions. Chrome retained the intended pointer target through all 30 ordered pairs. |
| HOME-SEARCH-CUTOFF | Homepage | VERIFIED | Compact homepage search keeps Review trip on a 1280×720 first screen. |
| HOME-AIRPORT-STACK | Homepage | VERIFIED | Airport suggestions paint above homepage marquees. |
| HOME-CARD-CLICK | Homepage | VERIFIED | Deck and expanded cards open a dismissible preview. View destination links to the selected page. Checked 18 targets in both layouts, click, tap and drag. |
| FOOTER-GAP | Footer | VERIFIED | The navy footer meets the viewport bottom. |
| BRANCH-FLAGS | Offices / footer | VERIFIED | FastMyTrip branch countries show local SVG flags. |
