# Bug tracker

Local Cursor worktree notes. Statuses match [TASKS.md](TASKS.md).

## Open

| ID | Area | Status | Notes |
| --- | --- | --- | --- |
| DOCK-CONTACTS | Floating dock | BLOCKED | Call and WhatsApp stay inactive until verified Americco telephone and WhatsApp Business numbers are published. |
| DOCK-WHATSAPP-MARK | Floating dock | BLOCKED | Official WhatsApp mark stays unused until a verified WhatsApp number exists and the unmodified Meta asset can be published. |
| DOCK-MIDPAGE | Public pages | PARTIAL | The floating dock still covers some mid-page controls, including contact date fields at 390 and office panel actions until the page is scrolled. |
| CMS-01-429 | Staff / catalogue | PARTIAL | A combined Playwright run can exhaust the shared catalog quota. Unavailable package reads can then render as HTTP 200, so an unpublished draft looks published until the window resets. Isolated staff 6/6 later passed and the draft stayed 404. |
| CITY-MIXED-CARDS | Destinations | PARTIAL | A city list uses a photo card only when that city has a reviewed photograph. Jakarta remains a text card beside photographed Bali. |
| CUSTOMIZE-DUP-DEST | Enquiry | PARTIAL | After a country is chosen, the GET chooser and the holiday form both show Destination. |
| HELP-INVITE-COPY | Help | PARTIAL | The still-need-help invitation still says holiday quote storage is not a separate approved form. |
| FORMAT-LOGOLOOP | Tooling | PARTIAL | `format:check` still reports only unchanged `apps/web/components/LogoLoop.css`. |
| PROD-SAMPLE-MARKS | Footer | IMPLEMENTED | Production hiding of labelled Fixture and Pay marks is covered by unit tests. A production browser pass is not recorded. |
| DEVICE-QA | QA | IMPLEMENTED | Physical Android, Firefox and WebKit for Phase 9.1 remain unverified. Phase 1–8 Firefox and WebKit subsets passed 58/58. |
| BUG-FLT-URL | Flights | NOT STARTED | Flight search does not write destination changes back to the URL. |
| BUG-FLT-DONE | Flights | NOT STARTED | Traveller dialog and review copy must stay truthful, with no fake FastMyTrip handoff. |
| BUG-NAV | Inner pages | NOT STARTED | Secondary page nav is not yet aligned with homepage nav. |
| BUG-LOAD | Directories | NOT STARTED | Directory loading states can show an empty navy hero instead of keeping the destination or holiday heading. |
| HOME-FINDER-GRID | Homepage | PARTIAL | The homepage finder still uses the older holiday grid and session Saved. |

## Closed locally

| ID | Area | Status | Notes |
| --- | --- | --- | --- |
| DOCK-LABEL | Floating dock | VERIFIED | Expanded labels are 16px/600 in a darker action colour on the white pill. |
| DOCK-HIDDEN | Floating dock | VERIFIED | All six planned actions render. Call and WhatsApp remain inactive. |
| DOCK-SCROLL | Floating dock | VERIFIED | The dock hides during scroll and returns after idle. Local dock Playwright passed. |
| DOCK-HOVER | Floating dock | VERIFIED | Hover magnification attaches after mount and releases on leave. |
| HOME-SEARCH-CUTOFF | Homepage | VERIFIED | Compact homepage search keeps Review trip on a 1280×720 first screen. |
| HOME-AIRPORT-STACK | Homepage | VERIFIED | Airport suggestions paint above homepage marquees. |
| HOME-CARD-CLICK | Homepage | VERIFIED | Featured destination cards open after the header and destinations-band stacking fix. |
| FOOTER-GAP | Footer | VERIFIED | The navy footer meets the viewport bottom. |
| BRANCH-FLAGS | Offices / footer | VERIFIED | FastMyTrip branch countries show local SVG flags. |
