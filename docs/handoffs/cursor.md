# Cursor handoff

Cursor writes this file. Codex reads it and keeps its own notes in `docs/handoffs/codex.md`. Follow the rules in [docs/AGENTS.md section 11](../AGENTS.md#11-multi-agent-collaboration). Do not record secrets, credentials, customer data or raw partner payloads here.

## Active work

### Owner logo and terms page · 24 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Primary checkout `main` at `2016db8`. Not committed, pushed or deployed.
- **Owner request:** use the supplied AH globe-and-plane mark as the site logo, add “Americco Holidays” in the box below AH if possible, and publish the Terms and conditions PDF from `docs/`. The owner later asked to add two further clauses: package terms acceptance on payment, and a 72-hour refund-claim window after cancellation. The owner then reported a cream contents-only `/terms` view and contents items that did not open.
- **Done locally:** the header, footer and favicon now use the owner mark. The lockup places “Americco Holidays” in the lower band of the supplied square. The favicon uses the mark without that line. `/terms` publishes the owner PDF wording, including the payment schedule, awkward sentences, and the interpretation section that names Connaught Place Services LLP and visa-facilitation services. After the payment schedule, `/terms` now includes the owner’s “Terms & Conditions” acceptance clause. After Refunds, it includes the owner’s “Refund Claims” clause requiring a claim within 72 hours of cancellation. The page notes that this preview takes no bookings and asks the owner to confirm the legal entity. The footer Company column links to `/terms`. `/terms-conditions.php` redirects permanently to `/terms`. The sitemap includes `/terms`. Below 1024 px the 43-item contents list now stays collapsed behind a Contents control, so the terms document is visible immediately. A contents click opens the matching section. `/terms` is rendered per request so the nonce CSP can hydrate that contents control.
- **Verification:** lint, typecheck and 102 unit tests passed. Compose web rebuild succeeded. Terms Playwright passed 8/8, including stacked and desktop contents jumps. Browser review at 1280 px saw the two-column contents and payment table. At 980 px, 390 px and 320 px the contents list started collapsed, the payment schedule was on screen after the hero, and opening Contents then Cancellation policy showed that section. Direct `/terms#refund-claims` and `/terms#cancellation` loads landed on those headings. 320 px had no horizontal overflow. Earlier review covered the new logo on `/`, `/about`, `/contact` and `/terms`, the payment table, footer link, the extra clauses, and the LLP definition. FastMyTrip stayed disabled.
- **Still open:** at phone header size the in-logo name is small. The interpretation section still describes Connaught Place Services LLP and visa services, which do not match Americco Holidays Pvt Ltd. `npm.cmd run format:check` still reports only the unchanged `apps/web/components/LogoLoop.css`. TASKS.md and MEMORY.md were left for owner review. DESIGN.md still says the footer has no legal links until the owner supplies content, and was not rewritten because shared docs need coordination.
- **Proposed TASKS/MEMORY:** after owner acceptance, record UX-01 with the supplied lockup and WEB-06 with `/terms` as owner-supplied legal content. Do not treat the LLP/visa wording as confirmed Americco policy until the owner reviews it.
- **Live note:** this pass is not on `https://americcoholidays.com`.

### Push and VPS deploy · 24 Dec 2026

- **Status:** Live on `https://americcoholidays.com`. Commit `71ab6d1` is on `feat/secondary-pages` and `main`.
- **Owner request:** push the changes and deploy on the VPS.
- **Scope:** secondary pages, country photographs, homepage marquees with React Bits Logo Loop and Fade Content, and the labelled Live offers preview items. The owner later asked to commit and push the remaining photo scripts, preview dumps and this deploy note.
- **Verification:** lint, typecheck, 101 web unit tests, API ruff and 149 API unit tests passed before the push. Production deploy updated `00ed9fe` to `71ab6d1`, wrote backup `americco-20261223T184638Z.dump`, and passed the script smoke tests. Live checks returned 200 for `/`, `/about`, `/contact`, `/help`, `/customize`, `/destinations`, `/destinations/israel`, `/destinations/ghana`, `/holidays`, `/our-offices` and `/flights`. `/destinations/pakistan` stayed 404. Africa listed Ghana. The live homepage showed Live offers, Discover Israel, Pause, and the Maldives dialog with photograph, credit and Explore destination. FastMyTrip stayed disabled.
- **Still open:** Live offers items are labelled local preview placeholders, with no price, discount or availability. Photograph owner review is pending. TASKS.md and MEMORY.md were left for owner review.
- **Proposed TASKS/MEMORY:** record this live preview after owner acceptance. Do not treat the Live offers preview items as verified campaigns.

### React Bits Logo Loop and Fade Content · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** use only React Bits Logo Loop for both homepage marquees, and React Bits Fade Content for the promotional banner. Scroll Velocity, Magic UI Marquee and Aceternity Infinite Moving Cards stay unused.
- **Done locally:** both strips now render the vendored `@react-bits/LogoLoop-TS-CSS` component. Live offers moves right to left at speed 56. Discover Israel moves left to right at speed 36. Dialog bodies wrap in vendored Fade Content. Stock Logo Loop inline transforms and stock Fade Content GSAP were adapted the same way as CardSwap: adopted stylesheet motion, CSS mount fade, no lockfile change. Local preview offer items stay in place for review.
- **Verification:** earlier lint and typecheck passed after the vendor pass. Compose rebuild succeeded. Marquee Playwright checks passed 12/12. Browser review saw both `.logoloop` tracks, opposite directions, Pause, hover pause, reduced-motion stop, Maldives and Jerusalem Fade Content dialogs with photographs, 375/768/1024/1440/1920 layout, and unchanged Featured destinations. Report: `docs/reports/homepage-marquees.md`.
- **Not done:** commit, push or VPS deploy. Preview offer items are still local placeholders. Photograph owner review is pending. `docs/DESIGN.md` still describes the marquee behaviour and was not rewritten in this pass because shared docs need coordination.
- **Proposed TASKS/MEMORY:** keep the homepage marquees in REVIEW after owner acceptance. Do not treat the preview items as published campaigns.
- **Live note:** this pass is not on `https://americcoholidays.com`.

### Live offers local preview items · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** put anything random on the Live offers marquee for now so the row is visible.
- **Done locally:** six published preview items in `offers.ts` for Maldives, Indonesia, Japan, the United Arab Emirates, Singapore and Vietnam, dated 1 December 2026 to 31 December 2027. Each dialog uses the existing country photograph and credit, says it is a local preview item, and lists no price, discount or availability. The CTA opens the matching destination page. Draft, future and expired filtering is unchanged.
- **Verification:** lint, typecheck and 101 unit tests passed. Prettier passed on the changed tests after a format fix. Compose rebuild succeeded. Marquee Playwright checks passed, including the visible Live offers row at 375, 768, 1024, 1440 and 1920 px and the Maldives dialog. Browser review saw the ivory Live offers strip above Discover Israel, Pause, the Maldives and Japan dialogs, photograph credits and Explore destination. All six destination URLs returned 200. Featured destinations stayed in place.
- **Not done:** verified campaign copy. These items are local preview placeholders and should be replaced before any customer launch. Commit, push and VPS deploy stay unapproved. CMS-02 remains the later admin editor.
- **Proposed TASKS/MEMORY:** keep Live offers in REVIEW. Do not treat the preview items as published campaigns.
- **Live note:** this pass is not on `https://americcoholidays.com`.

### Homepage promotional marquees · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** add Live offers and Discover Israel marquees between the homepage booking panel and Featured destinations, with click-through campaign dialogs, licensed Israel photographs and no invented prices.
- **Done locally:** Discover Israel lists Jerusalem, Tel Aviv, Haifa, Eilat, Nazareth and the Dead Sea, opens a dialog with photograph, credit, FCDO notes checked on 23 December 2026, and Explore destination because no Israel package is published. Live offers is data-driven in `offers.ts` and hidden while no verified campaign is published. Stock React Bits Logo Loop and Fade Content were not used: nonce-only `style-src` blocks their inline styles, and Fade Content needs GSAP. CSS provides the opposite-direction loops, pause controls, reduced-motion stop and dialog fade. Photographs use the existing local `Photo` component.
- **Also fixed during homepage verification:** the page-switch skeleton treated the local Review trip submit as navigation and blocked the next click. The overlay now ignores a submit that stays on the same page.
- **Verification:** lint, typecheck and 100 unit tests passed. Compose rebuild succeeded. Marquee Playwright checks passed at 375, 768, 1024, 1440 and 1920 px, plus dialog, reduced motion, hover pause and keyboard pause. Homepage Playwright checks passed, including Review trip after Edit trip. Browser review saw the Israel strip, Pause, Jerusalem dialog and unchanged Featured destinations. Report: `docs/reports/homepage-marquees.md`.
- **Not done:** commit, push or VPS deploy. No Live offers row is visible until a verified campaign is published. CMS-02 is still the later admin editor. Photograph owner review is pending.
- **Proposed TASKS/MEMORY:** record the homepage marquees as REVIEW after owner acceptance. Do not mark Live offers complete while the campaign list is empty.
- **Live note:** this pass is not on `https://americcoholidays.com`.

### Public-domain country photographs · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** choose images with no copyrights and put them on the country pages, then use this local catalogue as the main website later. Pricing and FastMyTrip stay for later.
- **Licence fact:** CC BY and CC BY-SA photographs still have copyright and still need visible credit. The usable no-copyright files are CC0 and public domain. A full swap of all 190 Commons photos was not possible without putting weak, historical or unrelated files on country pages. Landmark photos such as Angkor Wat, Tiger's Nest, Santorini and Perito Moreno were kept with their existing credits.
- **Replaced locally:** Israel, Hungary, Monaco, Nigeria, Albania, Barbados, El Salvador, Lebanon, Madagascar, Romania and Senegal now use CC0 or public-domain Commons photographs. Country pages show the new pictures and matching credits. The seed remains insert-only, so the page credit is taken from the bundled credit map while the stored media row stays unchanged until a later approved seed refresh.
- **Verification:** destination importer validation, web lint, typecheck and 98 unit tests passed. Compose rebuild succeeded. Local Israel, Hungary, Monaco, Nigeria, Romania and Albania returned 200. Pakistan still returns 404. Browser checks saw the new Israel, Hungary, Monaco, Nigeria and Romania heroes and credits, Ghana still credited, and the homepage hero and Featured Destinations unchanged.
- **Not done:** commit, push or VPS deploy. 173 of the 190 Commons country photographs still carry copyright and need credit. City and attraction photography, editorial overviews, office contacts, prices and FastMyTrip remain open. This work is not on `https://americcoholidays.com`.
- **Proposed later:** an owner-approved seed grant so replaced photograph credits can refresh in the database. AUTH-01 still holds migration `0005`.

### Page-switch skeletons and remaining country photographs · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** show the skeleton loader when switching to any other page, restore animation, and add the missing country images.
- **Done locally:** a client overlay now shows an animated skeleton on internal page switches, including the homepage, About and country pages. Detail-route `loading.tsx` files were not restored, so missing pages still return HTTP 404. Reduced motion still turns the shine off. All 192 catalogue countries now have a licensed local photograph. The 146 new files are Wikimedia Commons images, cropped to the existing 3:2 WebP pair, and credited on the country page. Owner review of each file is still pending.
- **Verification:** destination importer validation, 28 destination API tests, web lint, typecheck and 98 unit tests passed. Compose rebuild succeeded. Local Ghana and Comoros pages show photos and credits. Africa lists 54 country cards, all with photographs. `/destinations/pakistan` still returns 404. Browser checks saw the animated overlay when switching from Africa to About and from Destinations back to the homepage.
- **Not done:** commit, push or VPS deploy. A few Commons picks are weaker than the original 46, including Israel, Hungary, Monaco and Nigeria. City and attraction photography is still incomplete. Editorial overviews and office contacts remain drafts.
- **Live note:** this pass is not on `https://americcoholidays.com`.

### Secondary-page QA, unslop and local verification · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** recheck the secondary-page work against the original brief and boards, remove remaining bugs, and unslop only recently added UI before any GitHub or VPS step.
- **Bugs fixed:** insert-only seed left draft countries with “ISO reference facts…” copy; public cards and country pages now show sourced facts. Customize no longer shows a mismatched Vietnam photo. About/office asides no longer inherit the tiny price-card heading. Interest hover no longer fills the whole control. Hover scale/lift is off, matching DESIGN. Loading skeletons no longer loop a shine. Map labels hide below 640 px so they do not collide. About and office side cards no longer stretch to the full column height. Attraction pages now offer the same quote and customize actions as country and city pages.
- **Verification:** format, lint, typecheck, 98 web unit tests and 56 Playwright checks passed after the Compose rebuild. Browser checks covered homepage hero/Featured Destinations unchanged, Where to Next, Africa (54), Asia (44, no Pakistan), beach filter (21), Ghana sourced copy, Bali holiday accordion and customize link, About, Contact `?destination=ghana` and Kenya office contact, Help, Customize Kenya and Indonesia, offices, Angkor Wat quote invite, 404s for Pakistan/North Korea/missing holiday/missing office, and 390/320 overflow.
- **Not done:** commit, push or VPS deploy. Editorial overviews, office contacts, licensed photos for 146 countries, Motion/Animate UI, attraction sitemap URLs, and privileged seed refresh of the stored summaries remain open. Public pages rewrite the placeholder at render time. Sitemap generation still lists cities for every country and can approach the 240/min catalogue quota.
- **Live note:** this pass is not on `https://americcoholidays.com`.

### Secondary-page experience, coverage and global presence · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Branch `feat/secondary-pages`. Not committed, pushed or deployed.
- **Owner request:** improve secondary pages from the seven UI boards without replacing the approved logo, navigation, homepage hero or Featured Destinations. Expand holiday coverage to every country except Pakistan and North Korea. Keep unverified facts, office contacts and prices unpublished.
- **Done locally:** 192 draft countries; PK/KP 404; Where to Next continent and interest navigation; Global Presence map and five branch pages with unpublished contacts; About, Contact, Help and Customize; directory skeletons; quote/customize entry points; local legacy redirects.
- **Verification:** format, lint, typecheck, 97 web unit tests and 56 Playwright checks passed on the rebuilt Compose stack. Browser review covered homepage, destinations, Asia, Vietnam, Ghana, Cambodia, Siem Reap, Angkor Wat, holidays, About, Contact, Help, Customize, offices, flights and 404/empty states at desktop and mobile widths.
- **Not done:** production deploy; editorial content for 192 countries; office addresses; Motion/Animate UI lockfile change; attraction URLs in the sitemap; detail-page loading files, which turned missing pages into HTTP 200 and were removed.
- **Reports:** `docs/reports/`.
- **Live note:** `https://americcoholidays.com/destinations` still lists 46 destinations. `/about` and legacy PHP URLs 404. The live preview remains `noindex`. Search engines can still show older PHP snippets.

### Public preview catalog and Codex handover · 23 Dec 2026

- **Status:** Cursor. Owner asked to put the local catalog on the live website without waiting for verification, and to take over Codex's work.
- **Owner request:** show destination drafts, sample holidays and the labelled sample flight search on americcoholidays.com. Client docs will update the content later. AUTH-01 is now Cursor's. Codex is no longer used.
- **Kept off:** enquiries (`ENQUIRIES=disabled`), `/foundation` 404, FastMyTrip booking/handoff, live fares.
- **Files:** API visibility and seed, `compose.prod.yaml` mock mode, homepage itinerary links, `/flights` copy, sitemap, tests, DEPLOY, DESTINATIONS, MEMORY, TASKS, README.
- **Verification:** `ruff`, `mypy`, 149 API unit tests, 97 web unit tests, 5 Compose integration tests, 47 Playwright checks, local Maldives page. Commit `00ed9fe` pushed and deployed. Live `/destinations` lists 46 drafts, `/destinations/maldives` 200, `/holidays` 6 sample holidays, homepage deck `1 of 18`, `/flights` sample search, `/foundation` 404. Production DB: 46 countries in `review`, 7 packages. AUTH-01 remains TODO; Codex never started it.

### JobsRow-style VPS deploy script · 23 Dec 2026

- **Status:** Cursor. Owner asked for a JobsRow-like numbered deploy script for this VPS. Local only. Not committed, pushed or deployed.
- **Owner request:** replace the thin pull wrapper with a visible pull, backup, build, migrate, restart and health-check script.
- **Files:** `scripts/production_deploy.sh`, `infra/deploy.sh`, `docs/DEPLOY.md`.
- **Behaviour:** on the VPS, as root or `komal`, run `bash /home/komal/projects/americco/scripts/production_deploy.sh`. Root switches to `komal` before Git. Steps print `[1/6]` through `[6/6]`, then `=== Deploy complete ===`. Compose still owns Alembic and seed. `infra/deploy.sh` now calls the same script. A commit argument or `DEPLOY_REF` rolls back. `SKIP_PULL=1` rebuilds the current checkout.
- **Verification:** Git Bash `bash -n` on both scripts. Not run on the VPS.
- **Live note:** GitHub `main` is `5268c97`. The VPS still needs an approved deploy to pick up that commit and this script.

### Live homepage review, docs and remaining gates · 23 Dec 2026

- **Status:** Cursor. Owner asked to continue all five tracks. No commit, push or deploy.
- **Live review:** `https://americcoholidays.com/` on `b10271f`. Desktop 1440: dock, Review trip, Holidays Search holidays (teal fill, white label), cover Next to Zermatt, View all showing six samples, Search holidays returning six sample matches. Phone 390 and 320: dock labels visible, Search holidays full width. `/destinations` 200 with 0 destinations. `/destinations/maldives` 404. Public `/`, `/holidays`, `/flights`, `/our-offices` 200. Headers include CSP, HSTS and `noindex`.
- **Fix, local only:** at 320 px live Holidays clipped “Any style” and “Any length”. `#home .finder` now stacks below 360 px. Rebuilt Compose web on 3100: stacked labels fully visible, 390 px stays two columns with no clip, `/holidays` finder unchanged. `npm run format:check` passed. Playwright `UX-03 homepage at 320px` passed. Not deployed.
- **Docs:** DESIGN, TASKS and MEMORY now describe the live dock, CardSwap, AccordionGallery cover, production sample stack and remaining gates.
- **Publishing:** production DB has 46 countries and 85 cities in `review`, 0 with `published_at` or `last_verified_at`. Drafts stay unpublished. CMS-01 waits on AUTH-01.
- **AUTH-01:** still assigned to Codex in DESTINATIONS. `docs/handoffs/codex.md` is absent. No staff login, MFA or admin routes exist. Cursor did not start AUTH-01.
- **INF-04 ops:** backup volume holds same-disk dumps through `americco-20261223T135021Z.dump`. No root or komal crontab, no uptime timer. Off-site copies and monitoring still need an owner provider decision. Nothing paid was provisioned.
- **Unslop:** live homepage keeps the approved teal, warm canvas, Newsreader headline and photography. No slop signs required a redesign. The 320 px stack is a readability fix only.
- **Not verified:** screen readers, physical devices, other browsers. The 320 px CSS is not on the live site.

### VPS deploy of b10271f · 23 Dec 2026

- **Status:** Cursor. Owner committed and pushed `b10271f` and asked to deploy. Live at `https://americcoholidays.com`.
- **Local check:** working tree clean. `main` and `origin/main` are both `b10271f`. Nothing left uncommitted.
- **Server:** checkout was `dac80cc`, clean, detached. Fetch saw `origin/main` `b10271f`. Deploy ran as `komal` with `bash infra/deploy.sh` because `scripts/production_deploy.sh` was not on the server until this release. Pre-deploy backup `americco-20261223T135021Z.dump` was written. Web image rebuilt. Smoke tests: `/`, `/destinations`, `/our-offices`, `/flights` 200, `/foundation` 404, `www` 301. Public checks matched. Homepage HTML includes the service dock. Browser on the live site shows the dock, Review trip, and Holidays Search holidays. Featured destinations stays at six sample journeys because production hides draft country pages.
- **Access:** SSH used the existing key. No password was used or recorded.
- **Next deploys:** `bash /home/komal/projects/americco/scripts/production_deploy.sh`

### VPS one-command deploy script · 23 Dec 2026

- **Status:** Cursor. Included in `b10271f` and now on the server after the deploy above.
- **Owner request:** say whether the project is ready to go on the VPS, and add a one-command VPS pull/deploy script like the ETE Digital and JobsRow `production_deploy.sh` scripts.
- **Files:** `scripts/production_deploy.sh`, `docs/DEPLOY.md`.
- **Behaviour:** after an approved push, on the VPS run `bash /home/komal/projects/americco/scripts/production_deploy.sh`. The script fetches `origin/main` and then runs the existing `infra/deploy.sh` backup, rebuild and smoke tests. A commit argument rolls back. `SKIP_PULL=1` rebuilds the current checkout.

### Homepage floating dock booking widget · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Not committed, pushed or deployed. Work stayed on the primary `main` checkout with the earlier CardSwap, AccordionGallery and Featured country-card changes.
- **Owner request:** redesign the homepage booking widget as a forest-teal floating service dock over a warm search form, with cursor-proximity magnification inspired by the 21st.dev Floating Dock. Keep planning-preview messaging, form validation and existing booking logic.
- **Files:** `apps/web/features/home/dock.ts`, `apps/web/features/home/service-dock.tsx`, `apps/web/features/home/search-panel.tsx`, `apps/web/features/home/finder.tsx`, `apps/web/app/home.css`, `apps/web/tests/unit/dock.test.ts`, `apps/web/tests/e2e/home.spec.ts`.
- **Decisions:** Motion/Framer Motion, Animate UI and extra Radix packages are not current dependencies, and adding them would change the lockfile. The dock uses Lucide icons, existing tab semantics, and a requestAnimationFrame spring painted through an adopted stylesheet so the nonce CSP stays free of inline styles. The 21st.dev component was not installed. Hover never changes the selected service. Proximity magnification is off for reduced motion and coarse pointers. Touch taps scale to about 0.96. Homepage styles are scoped to `#home` so `/flights` keeps its original search form.
- **Behaviour:** Flights, Hotels, Holidays and Bus sit in a dark teal dock attached to the warm panel, each with a permanent icon and label. The selected service uses the accent fill. Moving the pointer across the dock magnifies the nearest item to 1.15 and lifts it 12 px, with a smaller neighbour response, then returns to rest on leave. Click, tap and arrow keys switch the form. Drafts stay in place when switching services. The planning notice remains. On Holidays, Search holidays sits in its own warm row so the finder grid no longer shows a gray band or hides the button.
- **Verification (23 Dec 2026, built Compose web on 3100):**
  - `npm run format:check`, `lint`, `typecheck` and 97 unit tests passed. The Docker `next build` passed.
  - `npx playwright test tests/e2e/home.spec.ts`: 17 passed, including axe widths, the holiday filter, Hotels, Bus, and “hovering the service dock does not switch the booking form”.
  - `npx playwright test tests/e2e/flights.spec.ts`: 8 passed. `/flights` has no service dock.
  - Built preview, motion on: at 1440 px hovering Hotels scaled it to 1.15 with a 12 px lift and left Flights selected; a sweep across all four services peaked near 1.15 and returned to rest; the panel did not shift. Holidays showed Search holidays on the warm row. Hotels and Bus kept Review stay and Review journey. ArrowRight and End changed the service. Switching to Holidays and back kept New Delhi and Bali. At 390 px the dock labels stayed visible, Review trip and Search holidays were full width, there was no horizontal overflow, coarse-pointer hover did not magnify, and a touch press scaled the tab to 0.962. Reduced-motion hover left Hotels at scale 1.
  - Screenshots: `apps/web/test-results/dock-review-1440-rest-page.png`, `dock-review-1440-hover-page.png`, `dock-review-1440-holidays.png`, `dock-review-1440-hotels.png`, `dock-review-1440-bus.png`, `dock-review-390-flights.png`, `dock-review-390-holidays.png`.
  - Unslop: the widget keeps the approved teal, warm canvas and Lucide icons. The new signature is the floating service dock joined to the search panel. DESIGN still says no hover scaling; that line is overridden by this owner request until review.
- **Not verified:** screen readers, physical devices, other browsers, production.
- **Preview:** [http://127.0.0.1:3100/](http://127.0.0.1:3100/).
- **Proposed after review:** DESIGN section 5 still describes underlined Flights/Holidays tabs, a centred overlapping action and no hover scaling. Note the four-service floating dock, proximity magnification, and the in-panel actions. TASKS and MEMORY can record the local result once the owner accepts it.

### Homepage CardSwap pointer change · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Not committed, pushed or deployed. Work stayed on the primary `main` checkout with the earlier CardSwap, AccordionGallery and Featured country-card changes.
- **Owner request:** the Featured destinations stack got stuck when changing cards with the mouse/cursor.
- **Cause:** country cards are links, and deck photographs were natively draggable. A cursor swipe on a country card started the browser’s own drag instead of CardSwap’s pointer drag, so the stack did not change. When a swipe did advance the stack, the following click could still follow the country link and leave the homepage. Pointer capture also started only after a 5 px move, so a release outside the card could leave the drag unfinished.
- **Files:** `apps/web/components/CardSwap.tsx`, `apps/web/components/CardSwap.css`, `apps/web/features/home/deck.tsx`, `apps/web/features/home/photography.tsx`, `apps/web/app/home.css`, `apps/web/tests/e2e/home.spec.ts`.
- **Fix:** deck images and card actions are no longer natively draggable. CardSwap cancels `dragstart`, captures the pointer on press, finishes a drag on window `pointerup`/`pointercancel`, and cancels the click that follows a swipe. Hover still pauses autoplay. A still click on the front sample card still opens the itinerary, and a still click on the front country card still opens the destination.
- **Verification (23 Dec 2026, built Compose web on 3100):**
  - `npm run lint`, `typecheck`, `format:check` and 94 unit tests passed. The Docker `next build` passed.
  - `npx playwright test tests/e2e/home.spec.ts`: 16 passed, including the new motion-on drag test that swipes Maldives to Vietnam without leaving `/`.
  - Browser on the built homepage, motion on: at 1280 px a mouse drag of Vietnam advanced to Japan and stayed on `/`; a side click brought United Arab Emirates forward; a later front click opened `/destinations/united-arab-emirates`; Explore Bali still opened the sample itinerary; View all still showed six sample cards and 12 country cards; Next still changed the stack. At 390 px the stack, wrapped 18 dots and 44 px-tall Next control were unchanged, there was no horizontal overflow, a pointer drag from Kenya advanced to India and stayed on `/`, and a later front click opened `/destinations/india`. Deck images report `draggable` false.
  - Unslop: the approved navy band, CardSwap stack, type and arrows were left in place. The change is pointer behaviour only.
- **Not verified:** screen readers, physical devices, other browsers, production.
- **Proposed after review:** DESIGN section 5 still describes the older deck. Note that a cursor swipe changes the CardSwap card and does not follow a country link. TASKS and MEMORY can record the local result once the owner accepts it.

### Homepage Featured country cards on CardSwap · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Not committed, pushed or deployed. Work stayed on the primary `main` checkout with the earlier CardSwap and AccordionGallery changes.
- **Owner request:** add more pictured country cards in Featured destinations that open destination pages, then put those country cards on the animated CardSwap stack as well.
- **Files:** `apps/web/app/page.tsx`, `apps/web/features/home/explorer.tsx`, `apps/web/features/home/deck.tsx`, `apps/web/features/destinations/home.tsx`, `apps/web/features/destinations/model.ts`, `apps/web/app/home.css`, `apps/web/tests/e2e/home.spec.ts`.
- **Behaviour:** the CardSwap stack now holds 18 cards: the six sample journeys, then 12 pictured countries (Maldives, Vietnam, Japan, United Arab Emirates, Kenya, India, Nepal, Bhutan, Sri Lanka, Singapore, Indonesia and Malaysia). Sample cards keep save hearts and still open itineraries. Country cards are links to destination pages; a side-card click only brings that card forward. Collapsed Featured view shows the stack only. View all expands the six sample cards and the same 12 country cards as a grid. Thailand and Switzerland stay out of the extra country set because they already appear as sample journeys. If the catalogue has no pictured countries, the stack stays at the six samples and the section copy stays “Six sample journeys…”. Draft destination pages keep the same review note used in Where to next. Dots wrap so 18 positions fit on a phone. Holiday packages still show the six sample itineraries.
- **Click fix:** back-of-stack country links no longer receive pointer events, so a click on the front country card opens that destination instead of hitting a stacked link.
- **Verification (23 Dec 2026, built Compose web on 3100):**
  - `npm run lint`, `typecheck`, `format:check` and 94 unit tests passed. The Docker `next build` passed.
  - `npx playwright test tests/e2e/home.spec.ts`: 15 passed, including axe, 18 stack slots, Maldives linking to `/destinations/maldives` from the front card, wrap from Malaysia back to Bali, no collapsed country grid, View all showing six sample cards plus 12 country cards, and the Bali itinerary dialog.
  - Browser on the built homepage, motion on: at 1280 px the stack opens Bali, 18 dots are present, country cards sit in the same CardSwap fan, clicking the front Vietnam card opens `/destinations/vietnam`, Explore Bali still opens the sample itinerary, and View all still shows the six sample cards and 12 country cards. At 390 px the Japan/UAE country cards sit in the stack, 18 dots wrap onto two rows, Next is 44 px, there is no horizontal overflow, and clicking the front United Arab Emirates card opens `/destinations/united-arab-emirates`. Holiday packages still lists the six sample itineraries.
  - Unslop: the approved navy band, CardSwap stack, type and arrows were kept. The change is the extra country cards on that stack, the wrapped dots, and the collapsed/View all copy.
- **Not verified:** screen readers, physical devices, other browsers, production.
- **Proposed after review:** DESIGN section 5 still says the deck has no autoplay, View all shows the six-card grid, and arrows change the photo immediately; note the 18-card CardSwap stack, the pictured country cards that open destination pages, and the extra country grid after View all. TASKS and MEMORY can record the local result once the owner accepts it.

### Homepage AccordionGallery hero · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Not committed, pushed or deployed. Work stayed on the primary `main` checkout with the earlier CardSwap changes.
- **Owner request:** install React Bits AccordionGallery and use that animation while the homepage cover photograph is changed. Follow-up: the second Next jumped back toward the previous photograph, the motion did not read as AccordionGallery, and more country images were requested for the cover and card sections.
- **Install:** `apps/web` cannot take the JS-CSS registry item (`allowJs` is false), so the TS-CSS item was added: `npx --yes shadcn@latest add @react-bits/AccordionGallery-TS-CSS --yes --overwrite` from `apps/web`. The stock component used GSAP, React `style` props and remote images, which the nonce CSP and local-photo rule reject. The vendored files now drive the expand with CSS transitions and an adopted stylesheet. GSAP was removed again. `package.json` and `package-lock.json` are unchanged versus `main`.
- **Files:** `apps/web/components/AccordionGallery.tsx`, `apps/web/components/AccordionGallery.css`, `apps/web/features/home/spotlight.tsx`, `apps/web/features/home/photography.tsx`, `apps/web/features/destinations/home.tsx`, `apps/web/app/home.css`, `apps/web/tests/e2e/home.spec.ts`.
- **Cause of the jump:** changing the photograph also changed the gallery `className`. React then replaced the class list and dropped `is-ready`, which the mount effect had added with `classList`. The fallback CSS opened the first panel while the adopted stylesheet opened the active panel, so the first photograph sat beside the current one. `is-ready` is now part of the React class name. Index changes update the adopted stylesheet in place instead of tearing it down.
- **Behaviour:** Previous and Next still change the photograph and the live location text. At rest the active photo fills the cover. During a change the gallery opens as AccordionGallery panels for 0.6 s (`expandRatio` 0.52, neighbouring photographs as strips, collapsed panels dimmed and greyscale), then the new photograph fills the cover again. Tilt and parallax stay off. Reduced motion makes the change instant. The gallery stays hidden from assistive tech because the location text already announces the photo. The cover now cycles 18 local photographs: Phi Phi Islands, Zermatt, Cappadocia, Machu Picchu, Santorini, Ha Long Bay, Milford Sound, Agra, Moraine Lake, Angkor Wat, Chefchaouen, Hallstatt, Mont-Saint-Michel, Giza, Granada, Petra, Kilimanjaro and Perito Moreno. Only the first cover image keeps `fetchpriority=high`; the others load eagerly at low priority. Holiday packages still show the six sample cards with their photographs. Featured destinations later gained pictured country cards; see the section above. Where to next now lists 18 pictured catalogue cards, adding Sri Lanka, Singapore, Indonesia, Malaysia, the Philippines and Cambodia.
- **Verification (23 Dec 2026, built Compose web on 3100):**
  - `npm run lint`, `typecheck`, `format:check` and 94 unit tests passed. The Docker `next build` passed.
  - `npx playwright test tests/e2e/home.spec.ts`: 15 passed, including axe, no console errors, 18 cover panels, and next/next announcing Zermatt then Cappadocia.
  - `npx playwright test tests/e2e/home.spec.ts tests/e2e/destinations.spec.ts` earlier in the same rebuild cycle: 27 passed.
  - Browser on the built homepage, motion on: at 1280 px the first Next opens Zermatt as accordion strips, then Zermatt fills the cover. The second Next opens Cappadocia the same way and Cappadocia fills the cover; it does not return to Zermatt or Phi Phi. Later photographs, including Mont-Saint-Michel, Giza and Perito Moreno, settle full bleed. Next from the last photograph returns to Phi Phi. Holiday packages, Featured View all and all 18 Where to next cards show photographs. At 390 px the second Next settles on Cappadocia, Next is 44 px, and there is no horizontal overflow. No third-party image requests and no inline styles on the gallery.
  - Unslop: the approved homepage chrome, type and card layout were left in place. The change is the cover motion and the extra country photographs.
- **Not verified:** screen readers, physical devices, other browsers, production.
- **Proposed after review:** DESIGN section 5 still says the arrows change the photo and that Where to next shows up to six photographed featured places; note the accordion expand during a cover change, the resting full-bleed cover, and the larger pictured set. TASKS and MEMORY can record the local result once the owner accepts it.

### Homepage CardSwap deck · 23 Dec 2026

- **Status:** Cursor, local only, awaiting owner review. Not committed, pushed or deployed. Work stayed on the primary `main` checkout because the install had already started there.
- **Owner request:** install React Bits CardSwap and put that animation on the homepage Featured destinations band.
- **Install:** `apps/web` cannot take the JS-CSS registry item (`allowJs` is false), so the TS-CSS item was added: `npx --yes shadcn@latest add @react-bits/CardSwap-TS-CSS --yes --overwrite` from `apps/web`. `components.json` now lists the `@react-bits` registry. No new runtime dependency; Hugeicons added by the installer were removed with the default Unsplash items. `package.json` and `package-lock.json` are unchanged versus `main`.
- **Files:** `apps/web/components/CardSwap.tsx`, `apps/web/components/CardSwap.css`, `apps/web/features/home/deck.tsx`, `apps/web/app/home.css`, `apps/web/components.json`, `apps/web/tests/e2e/home.spec.ts`.
- **Behaviour:** six sample cards keep local photos, the day/style tag, place name, save heart, arrows, dots, live text and View all. The stack autoplays every 4.5 s unless the visitor prefers reduced motion, pauses on hover, off-screen and in a background tab. Reduced motion makes swaps instant and turns off drag. Parallax is off for reduced motion, coarse pointers and widths under 768 px. CardSwap paints through an adopted stylesheet so the nonce CSP stays free of inline styles. Save uses `data-swap-ignore` so a heart click does not open the itinerary. The stack region is named “Destination cards” so it does not duplicate the “Featured destinations” landmark. The save heart is counter-scaled so it stays about 44 px after CardSwap shrinks the stack on a phone.
- **Verification (23 Dec 2026, built Compose web on 3100):**
  - `npm run lint`, `typecheck`, `format:check` and 94 unit tests passed. The Docker `next build` passed.
  - `npx playwright test tests/e2e/home.spec.ts`: 15 passed, including axe at 320, 390, 768 and 1440 px, no console errors, and UX-04 next/dot/View all/save.
  - Browser on the built homepage: desktop stack with local photos, Next, dots, save without opening the dialog, Explore opening Bali, Escape returning focus, View all showing six cards. At 390 px, no horizontal overflow, Next is 44 px, save is 44×47 px, and save does not open the itinerary. No CSP violations and no inline `style` attributes on the stack.
- **Not verified:** screen readers, physical devices, other browsers, production.
- **Proposed after review:** DESIGN section 5 still says the deck has no autoplay or animation; update that line and the motion notes to this CardSwap stack. TASKS and MEMORY can record the local result once the owner accepts it.

### INF-04 · Live on americcoholidays.com · 23 Dec 2026

- **Status:** Cursor. The new site is live at `https://americcoholidays.com`. `www` redirects to the apex. Code on the server is `a13413e`. Doc updates below are uncommitted pending owner review.
- **DNS:** GoDaddy nameservers `ns19`/`ns20.domaincontrol.com`. `@` A `62.72.13.125`. Previous Host2Go records for mail, webmail, ftp, MX, SPF and DMARC were recreated. Old website host `190.92.174.194` was left running.
- **TLS:** Let's Encrypt certificates issued for `americcoholidays.com` and `www.americcoholidays.com`, valid until 22 Mar 2027.
- **Checks:** `/`, `/destinations`, `/our-offices`, `/flights`, `/holidays` and `/sitemap.xml` return 200. `/foundation` and draft pages return 404. HTTP redirects to HTTPS. Headers include HSTS, CSP and `noindex`. Offices page lists the five FastMyTrip branch countries from the database. No "Ask an expert" button. No mixed content. Manual backup listed 24 tables. Restart returned healthy and `/` still 200.
- **Rollback:** set GoDaddy `@` A back to `190.92.174.194`.
- **Still open:** some resolvers may cache the old address for a while. Search engines stay noindex until SEO-01. Enquiries stay off. Off-site backups and monitoring are not set up.

### INF-04 · Production mode and Hostinger VPS setup · 23 Dec 2026

- **Agent / status:** Cursor, ACCEPTED by the owner on 23 Dec 2026 (commit, fast-forward into `main` and one push approved). Branch `feat/INF-04-production` from `main` `37ef10d`. Tested only on this machine; the server and DNS are untouched.
- **Owner scope (23 Dec 2026):** Hostinger KVM VPS, public production site on a subdomain, GitHub pull per approved push, enquiries off, verified content only (destination and holiday pages empty until an editor publishes). Decision recorded as MEMORY D-15.
- **Files:**
  - API: `core/config.py` (`APP_ENV=production`, `ENQUIRIES` switch defaulting to `disabled`), `api/v1/enquiries.py` (404 when off), `seed.py` (photos and the destination import run in every environment; the local test service and sample holidays only in development). Tests in `test_foundation.py` and `test_enquiries.py`. Contracts regenerated for the new 404 response.
  - Web: `features/enquiry/availability.tsx` hides "Ask an expert" when enquiries are off. In production: `/foundation` returns 404, the footer drops the preview column, the homepage dialog drops links to unpublished itinerary and destination pages, and `/flights` explains search isn't available yet. Empty directory pages say entries are being reviewed instead of "No … match these filters"; "0 sample holidays" now reads "0 holidays". Wording no longer says "local".
  - Infrastructure: `compose.prod.yaml`, `infra/caddy/Caddyfile`, `infra/docker/edge.Dockerfile` (pinned Caddy 2.11.9), `infra/docker/backup.sh`, `infra/deploy.sh`, `infra/server-setup.sh`, `.dockerignore` (Caddyfile), `compose.yaml` (`ENQUIRIES: enabled` so local stacks keep the form). Runbook: new `docs/DEPLOY.md`.
- **Verification (23 Dec 2026):**
  - API pytest 150 passed, ruff, format and strict mypy clean. Web unit 94 passed; lint, typecheck, format and `contracts:check` clean.
  - Production stack on this machine (`-p americco-prodtest`, `SITE_HOST=localhost`, ports 8080 and 8443), started from empty volumes: every service healthy and the one-shot jobs exited cleanly. `/`, `/destinations`, `/our-offices`, `/flights` and `/holidays` returned 200; `/foundation`, a draft country and a sample holiday 404. HTTP redirects to HTTPS (308). Responses carry HSTS, the CSP and `X-Robots-Tag: noindex, nofollow`. API status reports FastMyTrip `disabled`. No "Ask an expert" button and no console errors on any page at 1440 and 390 px.
  - Backups: the first scheduled dump ran before migrations and was empty, so `backup` now waits for the worker. After a rebuild from empty volumes the first dump holds all 24 tables. The restore steps in DEPLOY section 4 were run on the test stack and the site came back with its offices.
  - Development stack on 3200 rebuilt with enquiries on: Playwright 53 of 54. The one failure, the LEAD-01 focus check seen before, passed 12 of 12 on repeat.
  - Unslop review of production captures: fixed dead links, the misleading empty states, the "Development preview" and "Try again" copy on `/flights`, and "0 sample holidays".
- **Not verified:** Real certificate issuance (needs DNS), the setup script on a real Ubuntu 24.04 VPS, the hPanel firewall, a private-repository clone.
- **Owner decisions:** Keep the six labelled sample itineraries on the homepage in production. Still open: off-site backups and uptime monitoring.
- **Proposed updates after review:** TASKS: INF-04 done locally with this evidence. ARCHITECTURE: production topology (Caddy on the edge network, web on edge and front, API on front and data). README: link to DEPLOY. MEMORY: public catalogue reads are cached in the web process for 60 seconds.

### GEO-01 · Global destination discovery, Milestone A · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED by the owner on 23 Dec 2026 and committed on branch `feat/GEO-01-destinations` (from `main` `aabadae`), fast-forwarded into local `main`. Not pushed. Stack `americco-cursor` on web 3200 and API 8100.
- **Owner scope (22 Dec 2026):** Milestone A only. Approved shared changes: additive migration `0004`, read-only `/api/v1/destinations/...` and `/api/v1/offices`, the six samples moved into the hierarchy with permanent redirects, `/flights?to=IATA` pre-fill, and PRD, ARCHITECTURE, DESIGN, TASKS and MEMORY updates. Content: open-data facts plus original summaries, all as drafts for review. Codex owns AUTH-01 (staff login, MFA, roles, audit log); no admin routes here.
- **Contract:** [DESTINATIONS](../DESTINATIONS.md) (routes, tables, API, publication rules, Codex coordination, content sources).
- **Files:**
  - API, new: `alembic/versions/0004_destinations.py`, `app/db/base.py`, `app/destinations/{models,content.json,importer,rules,contracts,queries}.py`, `app/api/v1/destinations.py`, `tests/test_destinations.py`. Changed: `app/db/models.py`, `app/main.py`, `app/seed.py`, `app/catalog/{contracts,importer,queries,samples.json}`, `app/api/v1/catalog.py` (old destination routes removed), `app/flights/airports.py` (58 gateway airports, 126 total), tests for catalogue, flights and integration.
  - Contracts: regenerated `packages/contracts/api.d.ts`. The destination airport schema is `ArrivalAirport` so it does not collide with the flight `Airport`.
  - Web, new: `app/destinations/[country]/...` (country, city, attraction), `app/destinations/region/[slug]`, `app/our-offices`, `app/sitemap.ts`, `app/destinations.css`, `features/destinations/{model,cards,hero,gallery,sections,seo,shell,filters,home}.tsx`, `lib/api/{destinations,validate}.ts`, `tests/unit/destinations.test.ts`, `tests/e2e/destinations.spec.ts`. Changed: the directory page, holiday pages (country filter, `destination.path`), homepage (two new sections), `/flights` (`to` parameter), `lib/api/{client,catalog,flights}.ts`, `next.config.ts` (redirects), `features/home/{airports,ideas,photography}`, unit and e2e expectations for the new airports and paths.
  - Docs: new `docs/DESTINATIONS.md`; PRD, ARCHITECTURE and DESIGN route, API, data and page sections.
- **Content state (database, 22 Dec 2026):** 46 countries, 85 cities and 3 attractions in `review`, 0 published. 5 FastMyTrip branch countries published as owner-confirmed with no contact details. 95 airports, none verified. Migration head `0004`.
- **Safety:** No FastMyTrip request, booking or price. Destination cards link only to site pages. `to` is a public IATA code checked against the flight airport list; anything else falls back to the default route. Every API response is validated on the server: paths must be site paths, external links `https`. Offices are only accepted with operator `FastMyTrip`. Visa guidance always shows the no-guarantee caution. No fake prices, ratings, hotel counts or popularity figures. Sitemap lists published entries only (currently the five main pages). Preview stays `noindex`.
- **Verification (22 Dec 2026, final tree):**
  - API: `ruff check`, `ruff format --check`, strict `mypy` (51 files), pytest 146 passed with `-m "not integration"`. Isolated `checks`: 5 integration tests passed.
  - Web: `contracts:check`, `format:check`, `lint`, `typecheck`, `npm test` 90 passed. The production image build (`next build`) passed.
  - Playwright on 3200: 54 tests, 10 new for GEO-01 (pages at 320/390/768/1440 px with axe and no overflow or third-party requests; directory filters in the URL and region choices limited to the continent; unsafe parameters ignored; 308 redirects; canonical and JSON-LD; flight pre-fill and invalid codes; keyboard lightbox with focus return; offices kept apart; homepage without prices; sitemap without drafts). Final full run 53 of 54; the one failure (`WEB-03 homepage links`) passed alone and in 69 of 69 repeated home and flight runs. Earlier enquiry failures were the 20-per-15-minutes enquiry limit after repeated runs.
  - Performance (warm local stack, 390 px, median of 4): TTFB 18–41 ms, LCP 104–148 ms, CLS ≤ 0.034 across home, directory, Thailand, Krabi, Asia and offices.
  - Unslop audit on desktop and phone captures (temporary): fixed uneven rows (one card layout per list), missing space after introductions, an empty attraction body (now a "no guide yet" note), duplicated category in the side panel, and focus not returning from the lightbox.
- **Not verified:** Screen readers, physical devices, other browser engines, hosted CI, Trivy scans, production `SITE_URL`.
- **Limits and follow-ups:** No editor can publish yet (CMS-01 after AUTH-01); content changes go through `content.json`. Sitemap omits cities and attractions until a list endpoint exists. No Redis cache or revalidation (CACHE-01). Office contact details, official tourism and immigration sources, city photography and the owner's review of the country photos are still outstanding. `listHolidayCountries` reads up to 24 countries.
- **Country photography (owner request "source_open", 22 Dec 2026):** One Wikimedia Commons photo for each of the 44 countries that had none, recorded in [DESTINATIONS section 10](../DESTINATIONS.md) with creator, licence and file page. All are marked "owner review pending".
  - Licences were checked through the Commons API. Only CC BY, CC BY-SA, CC0 and public domain were accepted; GFDL-only (Kenya) and Free Art Licence (Seychelles) files were replaced. Unsplash was not used: its pages sit behind an anti-bot challenge, which was not bypassed.
  - Files: 88 WebP files (3:2, 840×560 and 480×320, 4.4 MB) in `apps/web/features/home/photos/countries/`; `features/home/country-photos.ts`, merged into `photography.tsx`.
  - Data: `app/destinations/content.json` gains a `photos` list and each country's `photo`. The importer validates the photos (https source, creator and licence required, unique keys) and inserts them into `media_assets` before the place links.
  - Credits: `features/destinations/credit.tsx` shows the credit under the main photo on detail pages and in the lightbox. The web gallery model now keeps `role`, and the Photos section appears only when there is more than the main photo. The directory note no longer says only reviewed photos are shown.
  - Verification: API pytest 146 passed, ruff, format and mypy clean. Web unit 91 passed, plus lint, typecheck and format. Reseed added 44 media rows (53 in total), and all 46 countries have a main photo. Playwright full run 53 of 54; captures of the directory, India, Kenya at 390 px and the homepage checked by eye.
  - Open questions for the owner: the Maldives photo is an aerial of Malé, and the beach alternatives were weaker. Credit placement needs approval before publishing.
- **Rate limit on server-rendered reads (fixed, owner chose "revalidate", 22 Dec 2026):**
  - Cause: the `WEB-03 homepage links` failure reproduced 2–3 times in 10. The API logs showed HTTP 429: every server-rendered read comes from the web container's address and shares the `catalog` quota of 240 per minute. Reads were `no-store`, and the homepage makes several destination calls per render. In production that would have capped the site at about 50 page views a minute.
  - Fix: `lib/api/client.ts` keeps successful GET responses from packages, destinations and offices in memory for 60 seconds (at most 500 entries, production builds only). Flights, status, enquiries and errors are never cached. Next's own fetch cache was tried first and dropped, because the container runs as user 10001 and cannot write `.next/cache` (EACCES on every write); fixing that needs a Dockerfile change. New `tests/unit/api-cache.test.ts` (3 tests).
  - Evidence: five page loads now make one API call per endpoint, with no web errors. WEB-03 passed 10 of 10. Full Playwright run 53 of 54; the one failure was a focus check in the LEAD-01 enquiry test (the enquiry itself returned 202), which then passed 12 of 12 on repeat. Web unit 94 passed; lint, typecheck and format clean.
  - Proposed ARCHITECTURE and MEMORY note after review: public catalogue reads are cached in the web process for 60 seconds until CACHE-01; published changes can take a minute to show.
- **Codex coordination:** No AUTH-01 branch or `codex.md` exists yet. AUTH-01 should use migration `0005` with `down_revision = "0004"` and regenerate contracts after rebasing, as set out in DESTINATIONS section 8.
- **Proposed TASKS and MEMORY updates (after owner review):** TASKS: add GEO-01 Milestone A as done locally with the evidence above, and CMS-01, CMS-02, CACHE-01 as waiting on AUTH-01 and INF-04. MEMORY: destinations use a country, city, attraction hierarchy under `/destinations`; `review` rows are visible only in development; FastMyTrip branches (IN, US, GB, SG, KE) are separate from the catalogue; flight links use `/flights?to=IATA` only for airports the flight search offers.

### LEAD-01 · Enquiry form milestone 1 · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED (local). Owner reviewed on 3200 and approved a commit on `feat/LEAD-01-enquiry` from `main` `13635e5`, merged into local `main`. Not pushed.
- **Owner scope (22 Dec 2026):** Full milestone 1, all four approved shared changes: migration `0003` enquiries table, `cryptography` in the Python lockfile, an insert-only database login and `POST /api/v1/enquiries`. Launched only from the Flights, Hotels and Bus review summaries. Retention 180 days (placeholder). Local and test data only. No email, no staff view.
- **Files:**
  - API, new: `alembic/versions/0003_enquiries.py`, `app/core/crypto.py` (AES-256-GCM envelope encryption with the `cryptography` library), `app/enquiries/{contracts,service}.py`, `app/api/v1/enquiries.py`, `tests/test_enquiries.py`. Changed: `app/core/{config,http,limits,runtime}.py`, `app/db/models.py`, `app/main.py`, `app/seed.py` (deletes expired enquiries), `pyproject.toml`, `uv.lock` (`cryptography` 51.0.1 with `cffi` and `pycparser`), test fixtures and `tests/test_integration.py`.
  - Infra: new `infra/docker/roles.sh` and a `roles` Compose job that creates `americco_intake` on new and existing volumes and can be rerun safely. `migrate` waits for it. `infra/init_local.py` adds the `intake` and `enquiry_key` secrets.
  - Contracts: regenerated `packages/contracts/api.d.ts`.
  - Web, new: `features/enquiry/{model.ts,actions.ts,enquiry-form.tsx,ask-expert.tsx}`, `lib/api/enquiries.ts`, `tests/unit/enquiry.test.ts`, `tests/e2e/enquiry.spec.ts`. Changed: `features/home/{flight,stay,bus}-finder.tsx` (one dialog switches between review and enquiry), `app/home.css`.
  - Docs: README (what the preview stores, the `roles` job, rerun `init_local.py` after pulling).
- **Data handling:** Name, email, phone, preferred contact and message are sealed in one encrypted field. Each record has its own data key, wrapped by a local key-encryption key (`local-v1`), and the record id is bound as associated data. Trip details stay readable as JSON for planning. The browser posts to its own origin through a server action, so no details appear in URLs. The API logs no contact details and never echoes input in errors.
- **Least privilege:** The API reads with `americco_reader` and stores with `americco_intake`, which has INSERT on `enquiries` only (no RETURNING, no SELECT). The worker role has DELETE plus SELECT on `retention_until` for the purge. The reader has no rights on `enquiries`.
- **Abuse limits:** A hidden honeypot field and a 3-second minimum fill time silently drop automated submissions with the same 202. Request bodies are capped at 4 KB. The Redis limit is 20 enquiries per 15 minutes overall, kept within `read:*`.
- **Verification (22 Dec 2026, final tree):**
  - API: `ruff format --check`, `ruff check`, strict `mypy` (41 files), pytest 120 passed with `-m "not integration"` (cipher round trip and tamper, trip and contact validation, sealed storage, no contact details in logs, honeypot, 422/413/415/405/429/503 without echo). `pip-audit` found no known vulnerabilities.
  - Isolated stack: `roles`, `migrate` and `worker` exited 0. `alembic current` `0003 (head)`, `alembic check` clean. `checks` 4 integration tests passed, including insert-only intake and no reader access. A stored row held 125 bytes of ciphertext with no name or email substrings and a retention date 180 days out.
  - Web: `contracts:check`, `format:check`, `lint`, `typecheck`, `npm test` (81 passed) and `npm run build` passed.
  - Playwright on 3200: 42 of 42 passed, 3 new. They cover the stay enquiry (errors and focus, Back focus, honeypot hidden, one same-origin POST, no details in the URL, axe, focus returns to "Review stay"), a phone-only bus enquiry at 320 px (44 px buttons, no overflow) and the flight summary text with Escape sending nothing.
  - Reviewed desktop and phone captures of the review dialog, the form, errors and the success state. The unslop audit found one copy issue: the dialog description still asked for contact details after sending. It now reads correctly in both states. Captures were temporary.
- **Not verified:** Screen readers, physical devices, other browser engines, hosted CI and Trivy image scans.
- **Limits and follow-ups:** No per-visitor limit until RATE-01, because the API only sees the web server's address. Expired enquiries are purged only when the worker starts (JOB-01). The local key file stands in for KMS. No notification or staff view (LEAD-02, AUTH-01). The consent text and 180-day retention are drafts for owner and legal review. Real enquiries wait for DISC-05, hosting and KMS. The primary checkout must run `python infra/init_local.py` after merging, before `docker compose up`.
- **Proposed shared-doc updates (need owner approval):** ARCHITECTURE (intake role, envelope encryption, roles job), DESIGN (Ask an expert entry point and form), TASKS and MEMORY (LEAD-01 milestone 1 evidence and the limits above).

### WEB-05 · Flight discovery milestone 1 · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED (`4f2ff10`, merged into local `main`, not pushed) on `feat/WEB-05-flight-discovery` in `americco-cursor` from `6bff045`. The owner's accepted UX-03 preview remains on `main` (3100/8000); use 3200/8100 for isolated checks. No Codex handoff or competing task worktree at preflight.
- **Owner scope:** WEB-05, local PARTNER-POC and DATA-01 design only (FR-05/06/15). Approved shared flight and airport schemas, scoped JSON and limits, generated TS and requested documentation for this milestone. Leave uncommitted for review. No migration, role, infrastructure, lockfile, external or `main` changes.
- **Files:**
  - API, new: `app/flights/{airports,contracts,provider,service}.py`, `app/api/v1/flights.py`, `tests/test_flights.py`. Changed: `app/core/http.py` (403/408/415 codes, preview-only body policy), `app/core/limits.py` (scoped `read:{scope}:` windows, preview 30/min), `app/main.py`, `tests/test_integration.py`.
  - Contracts: regenerated `packages/contracts/api.d.ts`.
  - Web, new: `app/flights/{page.tsx,actions.ts,flights.css}`, `features/flights/{search.ts,fields.tsx,airport-field.tsx,search-form.tsx,discovery.tsx}`, `features/home/brand.tsx`, `lib/api/{client,flights}.ts`, `tests/unit/flight-discovery.test.ts`, `tests/e2e/flights.spec.ts`. Changed: `app/page.tsx` (imports `Brand`), `features/home/flight-finder.tsx` (shared date and traveller fields, behaviour unchanged), `features/home/search-panel.tsx` ("Try flight search" link), `lib/api/status.ts` (shared client).
  - Docs: new [FLIGHT-DISCOVERY](../FLIGHT-DISCOVERY.md); sections in PRD (7.5, 12), ARCHITECTURE (4, 5, 7), DESIGN (6), FOUNDATION, README, TASKS and MEMORY.
- **API / DB dependencies:** Three new development routes; no migration (Alembic stays `0001`), no role, Redis ACL, Compose, CI or lockfile change. Redis keys stay inside `read:*`.
- **Verification (22 Dec 2026, final tree):**
  - `contracts:check`, `format:check`, `lint`, `typecheck`, `npm test` (59 passed, 35 new) and `npm run build` (`/flights` dynamic) passed. One Prettier fix to `flights.css` before the final run.
  - API: `ruff format --check`, `ruff check`, strict `mypy` (27 files) and 52 pytest unit tests (34 new: validation, provider separation, disabled mode, no input echo, body policy, scoped limits, 429/503, malformed provider data).
  - `docker compose -p americco-cursor up --build --wait -d` with 3200/8100 and `development_mock`: four services healthy, migrate and worker exited 0. `alembic current` `0001 (head)`, `alembic check` no operations, `checks` service 2 integration tests passed (status plus capabilities, airport search and NAG–SGN preview against the real stack).
  - `WEB_PORT=3200` Playwright: 25 of 25 passed. 8 new flight checks at 320, 375, 390, 768, 1024 and 1440 px (headers, no multi-city or continue CTA, 44 px targets, no overflow, axe on form, open listbox, travellers dialog and result, keyboard combobox, one same-origin POST, no criteria in URLs, no console errors; validation focus, one way, direct only, swap, no-match and sample routes; homepage link). The 11 homepage and 6 foundation checks still pass.
  - Reviewed desktop and phone captures of the form, listbox and result, and the homepage. Captures were temporary and not added to `docs/design`.
  - `americco-local` on 3100/8000 stayed healthy throughout.
- **Not verified:** Screen readers, physical devices, other browser engines, hosted CI, Trivy and audits for this change (no dependency change).
- **Coordination for M2:** Next migration number, Redis key and ACL scope for search sessions and cache, and any guest session cookie need owner and Codex agreement before work starts.
- **Design:** Add a separate `/flights` search form with a stateless development example. The homepage stays a local planner, including multi-city. No booking, live inventory, fallback link, provider request or search persistence. Keep Redis within `read:*` quota operations. DISC-01 and real PARTNER-POC remain blocked.
- **Preflight:** Clean primary and Cursor checkouts, `npm.cmd run contracts:check` passed and `uv run --locked alembic heads` returned `0001 (head)`.

### Homepage Hotels and Bus tabs, type-to-search airports · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED (`4f2ff10`, merged into local `main`, not pushed) in the same worktree. Owner asked for Hotels and Bus tabs beside Flights and Holidays, and for From and To to suggest airports only after typing a city, state or country. Owner chose local planning forms that send nothing, the change on both `/` and `/flights`, state and country in the airport API, an expanded airport list, and a PRD update.
- **Files:**
  - API: `app/flights/airports.py` (68 airports: 37 Indian, 31 international; `state` and `country` fields; aliases such as Bombay, UAE and USA; ranked matching; search `limit` maximum 100, was 25), `tests/test_flights.py`. Mock sample routes are unchanged, so new airports return no sample.
  - Contracts: regenerated `packages/contracts/api.d.ts` (`Airport.state`, `Airport.country`).
  - Web, new: `features/search/{suggest.ts,place-field.tsx,count-field.tsx}`, `features/home/{airports,places,planners}.ts`, `features/home/{stay-finder,bus-finder}.tsx`, `tests/unit/{suggest,planners}.test.ts`. Changed: `features/flights/{airport-field.tsx,search.ts}`, `lib/api/flights.ts` (validates the new fields, requests `limit=100`), `features/home/{flights.ts,flight-finder.tsx,search-panel.tsx,explorer.tsx}`, `app/home.css`, `app/flights/flights.css`, `tests/unit/flight-discovery.test.ts`, `tests/e2e/home.spec.ts`.
  - Docs: `PRD.md` (section 4 M0 entry points, section 5.2 tabs, `/` row and a conditional `/buses` row) and `DESIGN.md` section 5, both approved by the owner.
- **Behaviour:** The comboboxes stay closed until text is typed, fold accents and match code, city, airport, state, country and aliases. Hotels and Bus keep their drafts in memory and open a local summary; no request, rate, room, seat or booking. No FastMyTrip call.
- **Verification:** API `ruff format --check`, `ruff check`, strict `mypy` and 76 pytest unit tests passed. Web `lint`, `typecheck`, `npm test` (74 passed) and `contracts:check` passed. Rebuilt `americco-cursor` web on 3200; Playwright 39 of 39 passed (3 new: type-to-search with Kerala, Thailand and no-match text; Hotels with Himachal, counters and summary; Bus at 390 px with Rajasthan, no international match, Enter, swap and no overflow; existing homepage tests now type and pick). Reviewed captures at 320, 390 and 1440 px (temporary); fixed the Bus date and passenger cells stacking on phones. Unslop checklist applied. `americco-local` untouched.
- **Not verified:** Screen readers, physical devices and other browser engines.
- **Owner follow-up:** Airport data and aliases are duplicated in `apps/api/app/flights/airports.py` and `apps/web/features/home/airports.ts` / `features/search/suggest.ts`; keep them in step or serve the homepage list from the API later. Hotel and bus city lists are planning places, not inventory. TASKS and MEMORY wait for review.

### WEB-03 / WEB-04 · Holiday and destination pages · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED (`4f2ff10`, merged into local `main`, not pushed) in the same worktree on top of DATA-01 and API-01. Owner chose `/holidays` with filters in the URL, `/holidays/[slug]`, `/destinations` and `/destinations/[slug]` reading from the new API, and to keep the approved homepage unchanged until real FastMyTrip content arrives.
- **Files:** new `app/{holidays,holidays/[slug],destinations,destinations/[slug]}/page.tsx`, `app/not-found.tsx`, `app/catalog.css`, `features/catalog/{model,cards,filters,page-header,states}.ts(x)`, `lib/api/catalog.ts`, `tests/unit/catalog.test.ts`, `tests/e2e/catalog.spec.ts`. Changed: `lib/api/client.ts` (fixed paths with a validated `{slug}` and a query string), `features/home/footer.tsx` (Explore links to `/destinations` and `/holidays`), `features/home/photography.tsx` (`isPhotograph`).
- **Behaviour:** Server-rendered, `no-store`, no client fetches. Filters (destination, style, length, page) are read from the URL against fixed lists; anything else is ignored, and the form still works as a plain GET without JavaScript. Every API response is validated; unknown photo keys and expired prices are dropped, malformed items show "Holiday information is temporarily unavailable" with a retry link. Invalid slugs never reach the API. Drafts and unknown slugs return 404 with a shared not-found page. Sample content is labelled on every page. The detail card says "Prices aren’t available in this preview" and "Booking and payment are disabled in this preview"; there is no booking or enquiry action.
- **Design:** Inner pages share a navy band under the header (with a raised filter panel on `/holidays`), the homepage cards and the shared footer. Detail pages put the text beside a 4:3 photo because destination photos are 840 px wide. The route uses the dashed-line signature for itinerary stops. Phones get a disclosure menu.
- **Verification:** `prettier`, `lint`, `typecheck`, `npm test` (66 passed, 7 new) and `npm run build` passed. Rebuilt `americco-cursor` web on 3200 (healthy). Playwright 35 of 35 passed (10 new: axe, no overflow, `no-store` and same-origin requests on all four pages at 320, 390, 768 and 1440 px; culture filter in the URL, no-match and clear; unsafe parameters ignored; Bali days 1, 3 and 5 with no price or booking; draft, unknown, upper-case and over-long slugs and unknown paths return 404; destination to package links; phone menu). Reviewed desktop and phone captures (temporary). Unslop checklist applied: 4 px spacing, tabular figures, nested radii, one easing, no trailing periods on short strings. `americco-local` on 3100/8000 untouched.
- **Not verified:** Screen readers, physical devices and other browser engines. API outage state verified by unit test only.
- **Homepage links (owner request, same day):** `features/home/explorer.tsx` header and phone menu link Destinations and Holiday packages to `/destinations` and `/holidays` (plain links, so nothing is prefetched); Home and Travel guide stay in-page. The itinerary dialog adds "View full itinerary" and "About {place}" links, using slugs added to `features/home/ideas.ts`; `.idea-links` in `home.css`. Cards, deck, filters and shortlist are unchanged and still local. New Playwright check for the header, dialog and phone menu links; full suite 36 of 36 on 3200. Reviewed dialog captures at 390 and 1440 px.
- **Docs:** `DESIGN.md` section 6 note added with owner approval.
- **Owner follow-up:** Switch the homepage cards to the catalogue when real content arrives. Sample slugs exist only in development, so the homepage links would 404 elsewhere until real content replaces them. Listing sort, price filter and inclusions wait for verified FastMyTrip data.

### DATA-01 / API-01 · Holiday catalogue backend · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED (`4f2ff10`, merged into local `main`, not pushed) in the same worktree on top of WEB-05 and the polish, as the owner chose. The WEB-03 and WEB-04 pages below read from these routes.
- **Owner decisions:** Build the catalogue now with the six labelled samples. Migration `0002`, the four read routes and regenerated types approved. Real content and prices come from FastMyTrip through its developer (API or export), not page scraping. MEMORY D-13 and PRD section 4 still apply.
- **Files:** new `alembic/versions/0002_catalog.py`, `app/catalog/{__init__,contracts,importer,queries}.py`, `app/catalog/samples.json`, `app/api/v1/catalog.py`, `tests/test_catalog.py`. Changed: `app/db/models.py`, `app/core/limits.py` (`catalog` scope, 240 per minute), `app/main.py`, `app/seed.py` (loads samples), `tests/test_integration.py`, `packages/contracts/api.d.ts`.
- **Data:** `media_assets`, `destinations`, `packages`, `package_itinerary_days`, `package_media` per PRD section 11, plus `source` (sample, owner, fastmytrip), `rank` and a destination cover photo. Prices need amount, currency, basis, validity and verification together and are returned only before `valid_until`. Reader gets SELECT, the development seed role INSERT only. Downgrade requires a reviewed backup, as in `0001`. SEO fields wait for WEB-07 and CMS-01.
- **Behaviour:** `GET /api/v1/destinations`, `/destinations/{slug}`, `/packages`, `/packages/{slug}`. Bounded filters (destination, style, 1–60 days), limit up to 24, offset up to 1000, unknown parameters rejected, drafts and future publications hidden, sample content only in development, database failures return 503 without detail. The import file is validated (references, unique slugs, itinerary within duration, complete prices) and insert-only with stable IDs, so re-running is harmless.
- **Verification:** `ruff format --check`, `ruff check`, strict `mypy` (34 files), 76 unit tests (24 new), `contracts:check`. Isolated stack rebuilt: migrate and worker exited 0, `alembic current` `0002 (head)`, `alembic check` clean, `checks` 3 of 3 integration tests (new catalogue test covers filters, draft 404, detail, counts and no write rights), worker re-run exit 0. Web `format:check`, typecheck, lint and Playwright 25 of 25 unchanged.
- **Known limits:** The web server calls the API from one address, so all visitors share the 240 per minute catalogue quota until CACHE-01 and RATE-01. No prices exist in the samples. A production importer role (with UPDATE) needs owner and Codex agreement.

### Frontend polish (unslop) · 22 Dec 2026

- **Agent / status:** Cursor, ACCEPTED (`4f2ff10`, merged into local `main`, not pushed) on top of WEB-05 in the same branch and worktree. Owner chose a polish pass, upright headlines and this worktree.
- **Direction:** Product, travellers from India plan flights and handpicked holidays, then book on FastMyTrip. Character, unhurried, assured, a little warm. World, coastlines at first light, navy nights and paper itineraries. Moments, the hero photo and destination deck, and the `/flights` itinerary card. Signature, a dashed route line with a plane.
- **Files:** `app/globals.css` (`--sun`, `--navy`, `--editorial`, `--ease`, icon stroke, wordmark moved here), `app/home.css`, `app/flights/flights.css`, `app/page.tsx`, `app/flights/page.tsx`, `app/foundation/page.tsx`, `components/ui/{button,dialog}.tsx`, `features/home/{cards,explorer,finder,flight-finder,search-panel,spotlight}.tsx`, `features/flights/discovery.tsx`, new `features/flights/route-line.tsx`, `tests/e2e/{home,flights}.spec.ts` (copy without trailing periods) and `docs/DESIGN.md` (section 2, homepage sketch, `/flights` note).
- **Preserved:** D-08 palette, Inter and Newsreader, the logo lockup, photography, section order, copy facts, behaviour, routes and API. No dependency, lockfile, contract, API or migration change.
- **Verification:** `format:check`, `lint`, `typecheck`, `npm test` (59 passed) and `npm run build` passed. Rebuilt `americco-cursor` web on 3200 (healthy); Playwright 25 of 25 passed, including axe at 320–1440 px and in the dialogs. One expected-text assertion was updated for the copy change. Reviewed before and after captures of the homepage, Holidays tab, trip review, `/flights` and `/foundation` at desktop and phone widths (temporary, not added to `docs/design`). `americco-local` on 3100/8000 untouched.
- **Not verified:** Screen readers, physical devices and other browser engines.
- **Owner follow-up:** TASKS and MEMORY entries after review. Optional, a more specific hero headline than "See the world at your pace".
- **Footer (owner request, same day):** new shared `features/home/footer.tsx` on `/` and `/flights`, styles in `home.css`, a `lazy` option on `Photo`, and the `/flights` "Trip planner" test scoped to the header. Lint, typecheck, 59 unit tests, the web image build and Playwright 25 of 25 passed. Reviewed captures at 390, 768 and 1440 px. Ratings, social links and legal links from the reference were left out until verified content exists.

## UX-03 · One homepage on port 3100 · 22 Dec 2026

- **Owner decision:** Use the Flights-first design, replacing the holidays-only homepage. Set the default web host port to 3100, update the shared documentation, commit locally and fast-forward `main` after verification. No push or deployment.
- **Agent and status:** Cursor, DONE for the owner-reviewed homepage portion of UX-03/04/05. The Cursor worktree `americco-cursor` on `feat/UX-03-flights-home` incorporated `6c72489` by fast-forward before integration. No Codex handoff was present.
- **Scope:** Web files and tests listed below, `compose.yaml`, `.env.example`, web scripts, Playwright, README, CONTRIBUTING, design and setup notes, PRD, TASKS and MEMORY. Replaced the previous homepage wireframe and all five design captures. The remaining five layout pairs are proposals.
- **Boundaries:** Keep the API on 8000, the web container port and health check unchanged, and both projects' local credentials and data volumes separate. No changes to contracts, migrations, lockfiles or FastMyTrip capabilities.
- **Verification (22 Dec 2026, Cursor worktree):**
  - `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test` (24 passed), `npm run build` and `npm run contracts:check` passed.
  - `docker compose config` resolved the default web and API bindings to loopback ports 3100 and 8000. Overrides 3200/8100 also resolved. `docker compose -p americco-cursor up --build --wait -d` used the new web default and isolated API port 8100. Four services healthy; migration and seed exited 0. `alembic check` found no drift. `uv run --locked python -m pytest -q -m "not integration"` passed 18 API tests and `docker compose -p americco-cursor run --rm --build --no-deps checks` passed the integration test.
  - With `WEB_PORT` unset, `npm run test:e2e` passed all 17 Chromium checks (11 homepage, 6 foundation), including Flights selected on entry and drafts retained across tabs. `/` and `/foundation` returned 200 on 3100; the connection check reported API connected. No host listener on 3000.
  - Reviewed the [desktop, tablet, phone, menu and itinerary captures](../design/REVIEW.md). Checked all 12 layout frames at 320, 390, 768, 821 and 1440 px with no horizontal overflow. Three cold local loads per condition yielded median LCP of 748 ms on throttled Chromium at 390 px, not a field result.
- **Local handoff:** Use `americco-local` from `main` on 3100/8000. Release the temporary `americco-cursor` bindings with `docker compose -p americco-cursor down` before startup. Keep the named volumes and `.local/` files; reserve separate ports for future worktrees.
- **TASKS / MEMORY:** Record D-08 as approved for the homepage and O-07 as partially resolved. Retain the open gates for logo, image rights, content voice, other routes, physical devices, screen readers and DISC-01. This does not approve the whole UX phase or any partner integration.

## Repository safety and policy files (owner request, 22 Dec 2026)

- **Branch:** `main` in the primary checkout. The policy files were included in `6c72489` before the homepage was consolidated.
- **Files:** `.gitignore` (adds keys, credential JSON, `.npmrc`, `.netrc`, Terraform state, local databases, more build output, and the `apps/web/AGENTS.md` file that `next dev` generates), `README.md` (notice, "Keeping secrets safe" and licence sections), and new `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`.
- **Owner decisions:** a proprietary, all-rights-reserved licence. Vulnerability reports go through GitHub private vulnerability reporting, with no email address.
- **Verified:** `git ls-files -ci --exclude-standard` returns nothing, so no tracked file became ignored. `.env.example` and both `AGENTS.md` files are still tracked. Prettier passes on the README and the new Markdown files, and every relative link resolves. `.dockerignore` was already an allowlist that excludes `.env*`, so it was left unchanged.
- **Owner follow-up:** enable private vulnerability reporting in the GitHub repository settings. Confirm "Americco Holidays" is the right legal name for the copyright line. Optionally add `"license": "UNLICENSED"` to `package.json`, which also changes the lockfile and needs coordination.

## UX-03, UX-04, UX-05 · Flights-first homepage

- **Description:** Redesign the top of `/` from the owner's two references: a white search panel with Flights and Holidays tabs on the cover photograph, and a deep navy "Featured destinations" deck with a large centre photo and smaller side photos. The deck is static; card motion waits for the owner's animation reference.
- **Agent:** Cursor, assigned by the owner on 22 Dec 2026.
- **Branch:** `feat/UX-03-flights-home` in the Cursor worktree, originally based on `a6b12ad` while COORD-01 was isolated on `main`.
- **Status:** DONE for the local design. See the consolidation and verification above.
- **Files (all in `apps/web`):**
  - New: `features/home/flights.ts` (airport list, trip model, UTC date helpers, validation), `flight-finder.tsx` (flight form, travellers dialog, review dialog), `search-panel.tsx` (ARIA tabs), `deck.tsx` (photo deck), `cards.tsx` (`Save` and `Cards` moved out of `explorer.tsx` unchanged) and `tests/unit/flights.test.ts`.
  - Changed: `app/page.tsx` (passes the server's UTC date), `app/home.css`, `features/home/explorer.tsx`, `finder.tsx`, `spotlight.tsx`, `photography.tsx` (optional `sizes` prop) and `tests/e2e/home.spec.ts`.
  - Not touched: `globals.css`, `components/ui/`, `proxy.ts`, lockfiles, CI, contracts and the API. No new packages. The later Compose change affects only the published web port.
- **API or database dependencies:** None. Flights are a local planning preview with no fares, availability, booking, storage or network requests. The flight form is a plain `form` with `preventDefault`. The e2e suite asserts no non-GET, fetch, XHR or document requests and an unchanged URL.
- **Decisions:**
  - The owner chose Flights as the default tab with an editable local trip review, kept Holidays as its own tab, and kept sample itineraries, Saved and the guide.
  - Sixteen sample airports. The destination airports for Bali, Dubai, Krabi, Zurich, Jaipur and Cappadocia link from the review to that place's sample holidays.
  - Dates use the server's UTC day for the first render, and the browser's local day when the trip is checked, so hydration stays stable.
  - Limits are 9 travellers, an adult for each infant, at least one adult, and up to 4 multi-city flights in date order.
  - Deck controls change the centre card instantly. Side cards are hidden from assistive technology and can be clicked to bring them to the centre. "View all destinations" swaps the deck for the existing six-card grid.
  - The header text, wordmark and focus rings turn white on the photograph and on the navy band.
  - The owner approved the visual design, palette and type on 22 Dec 2026. `docs/DESIGN.md` v1.1 recorded the initial approval; v1.2 makes this the only homepage reference.
- **Initial design verification (before consolidation, 22 Dec 2026):**
  - `prettier --check` on the `format:check` paths passed. The initial whole-repo check also flagged pre-existing formatting in docs and `compose.yaml` outside that script.
  - `next typegen`, `tsc --noEmit` and `eslint . --max-warnings 0` passed. Vitest: 24 tests in 4 files, including 9 new trip-model tests.
  - `docker compose -p americco-cursor up --build --wait -d` with `WEB_PORT=3100` and `API_PORT=8100` rebuilt the production web image (`next build`). `api`, `web`, `postgres` and `redis` are healthy; `migrate` and `worker` exited 0.
  - Playwright against port 3100: 17 of 17 passed.
    - Seven widths from 320 to 1920 px: no horizontal overflow, webp hero sizes, lazy card images, 0s transitions under reduced motion, controls at least 44 px, skip link, arrow keys on the tabs, same-origin requests and no console errors.
    - Axe at 320, 390, 768 and 1440 px, plus inside the travellers, review and itinerary dialogs.
    - The new flight test covers the same-city and past-date messages tied to their fields, focus on the first problem, return before departure, swap, traveller limits, cabin, one way and "Add a return", adding and removing multi-city flights, the review summary, "Edit trip" focus, and "See sample holidays in Dubai" opening the filtered results.
    - The existing filters, shortlist, mobile navigation and `/foundation` tests still pass, along with new deck and "Edit search" checks.
  - The first axe run found two "label in name" mismatches: the travellers button, and the centre deck card's "Explore" label. Both were fixed before the final run.
  - Reviewed temporary captures at 320, 390, 768, 1024 and 1440 px, including error, multi-city, Holidays and both dialogs. The current reference images are the five JPEGs in `docs/design/`.
- **Blockers:** None.
- **Coordination:**
  - `next dev` creates an untracked `apps/web/AGENTS.md` (Next's `agentRules` default). Cursor deleted it after use. Disabling it means changing `next.config.ts`, which needs owner approval.
  - `next dev` reports CSP violations for its own inline styles. The production build reports none.
  - The isolated port assignment used for these tests was temporary. Use the [current startup instructions](../../README.md#start-locally).

## COORD-01 · Adopt the multi-agent protocol

- **Description:** Make the owner's dynamic task-ownership protocol permanent in the agent instructions, create a Git baseline so per-task branches and worktrees are possible, and start this handoff file.
- **Agent:** Cursor, assigned by the owner on 22 Dec 2026.
- **Branch:** `main` in the primary checkout. No other branch or worktree existed, and a task branch could not be created before the first commit.
- **Status:** REVIEW. The protocol edits were subsequently included in `6c72489`. This homepage decision does not close COORD-01.
- **Files:**
  - Baseline commit `a6b12adfe04dace3556e417a2b8d6f7e98d028aa` on `main`, local only: the 118 previously untracked files, unchanged. It contains no Cursor edits and approves no task.
  - Protocol files: `AGENTS.md`, `docs/AGENTS.md`, `docs/handoffs/cursor.md` (new), `docs/TASKS.md` and `docs/MEMORY.md`.
- **API or database dependencies:** None. No application code, contracts, migrations, lockfiles, Compose or CI files changed.
- **Decisions:**
  - Owner chose a local baseline commit by Cursor and full protocol adoption in AGENTS.md.
  - Protocol lives in `docs/AGENTS.md` section 11. The root `AGENTS.md` stays a short pointer because both agents load it first.
  - Sections 2, 4, 5 and 10 of `docs/AGENTS.md` were reworded so they no longer tell agents to self-select tasks or write TASKS and MEMORY before review.
  - Catalog synchronization through authorized scraping, exports or documented APIs is recorded as proposed and disabled (MEMORY D-13). PRD section 4 and RULES section 1 still apply, and no FastMyTrip request is allowed, until the owner records who authorized which hosts, paths and request rate.
  - Cursor did not create `docs/handoffs/codex.md`. Codex creates it from the field list in section 11.
- **Verification:**
  - Pre-flight: `git status` unchanged, 118 Git-visible files and none modified after 02:27:33 on 22 Dec.
  - `git add -A` staged exactly 118 files. No `.local/`, `.env`, `.next/`, `.venv/`, `node_modules/`, cache or test-result paths.
  - The staged snapshot was exported with `git checkout-index` and scanned offline with the CI-pinned `gitleaks:v8.30.1` image: about 5.03 MB scanned, no leaks found. The temporary export was deleted.
  - After the commit, `git status` was clean before the protocol edits began.
  - Post-edit checks are recorded in the next section.
- **Blockers:** None for the protocol changes. The local `origin/main` reference later advanced to `6c72489`. No remote change is authorized by UX-03.
- **Coordination:**
  - Codex should read `docs/AGENTS.md` section 11 and create `docs/handoffs/codex.md` before its next task.
  - A second worktree needs a separate Compose project name and ports. See [CONTRIBUTING](../../CONTRIBUTING.md#branches-and-worktrees).

### COORD-01 post-edit verification

- `git show HEAD` lists 118 files. `git status` shows only `AGENTS.md`, `docs/AGENTS.md`, `docs/MEMORY.md` and `docs/TASKS.md` modified plus the new `docs/handoffs/cursor.md`. `git diff --stat`: 4 files, 86 insertions, 7 deletions.
- All 29 relative links in the five changed files resolve, including heading anchors.
- `node_modules/.bin/prettier --check docs/handoffs/cursor.md` passed. A first attempt through `npx.cmd` dropped the `--check` flag and only printed the file, so it proved nothing.
- `docker compose ps`: `api`, `web`, `postgres` and `redis` still healthy and untouched. `/health/ready` and `/` returned 200.

## Onboarding snapshot · 22 Dec 2026

Re-run by Cursor against the working tree before the baseline commit, all passing:

- `npm run format:check`, `npm run lint`, `tsc --noEmit --incremental false` and 15 Vitest tests in `apps/web`. The first `tsc` run went through `npx.cmd`, which dropped the flags; it was re-run through `node_modules/.bin/tsc` and passed.
- `ruff format --check`, `ruff check`, strict `mypy` and 18 pytest unit tests in `apps/api`.
- `npm run contracts:check`, `uv sync --locked --dry-run` and `npm audit --audit-level=high` with 0 vulnerabilities.
- Running Compose stack: `api`, `web`, `postgres` and `redis` healthy. `/health/live`, `/health/ready` and `/api/v1/status` returned 200, an invalid query returned 422, and `/docs` and `/openapi.json` returned 404. The mock reported `handoff: false`. `/` and `/foundation` sent the nonce CSP, `noindex` and `no-store`.

Not re-run, so they rest on earlier TASKS and MEMORY evidence: `next typegen`, `next build`, the 16 Playwright checks, the Compose integration test, `alembic check`, pip-audit and Trivy. Hosted CI and branch protection have never run.
