# Americco Holidays desktop and mobile review

29 December 2026 · Local implementation on main · WEB-02, WEB-03, WEB-04, WEB-05, UX-05 and LEAD-01

[Open the side-by-side gallery](audit/ui-review.html). Choose desktop or mobile at the top. The originals are in [desktop](desktop/) and [mobile](mobile/). Comparison images and logs stay in the local ignored audit directory.

## Delivered

| Area | Implementation | Desktop | Mobile |
| --- | --- | --- | --- |
| Standalone flights | Independent boarding pass, aircraft on a dotted route, swap, airport names, nights, traveller and class controls, capability-gated non-stop filter, sample search, validation and retry. | [before](audit/ui-before-01-1440.png) · [after](audit/ui-after-01-1440.png) | [before](audit/ui-before-01-390.png) · [after](audit/ui-after-01-390.png) |
| Choose a destination | Published country list, searchable keyboard controls, clear, linked photo selection, continue and browser Back. The four requested countries appear when eligible. | [before](audit/ui-before-02-1440.png) · [after](audit/ui-after-02-1440.png) | [before](audit/ui-before-02-390.png) · [after](audit/ui-after-02-390.png) |
| Review your trip | Outbound, return and multi-city legs use current values. Search transfers supported criteria. Edit, expert help when enabled, Done, swipe handle and focus restoration remain available. | [before](audit/ui-before-03-1440.png) · [after](audit/ui-after-03-1440.png) | [before](audit/ui-before-03-390.png) · [after](audit/ui-after-03-390.png) |
| Plan your holiday | One connected, two-step quote flow. Native date controls, flexible dates, city suggestions, capped passenger counts and a sticky desktop or expandable mobile summary. | [before](audit/ui-before-04-1440.png) · [after](audit/ui-after-04-1440.png) | [before](audit/ui-before-04-390.png) · [after](audit/ui-after-04-390.png) |
| Travel preferences | Photographic selection of Beach, Culture, Mountains and City with More and deselection. Hotel and transfer details stay optional. | [before](audit/ui-before-05-1440.png) · [after](audit/ui-after-05-1440.png) | [before](audit/ui-before-05-390.png) · [after](audit/ui-after-05-390.png) |
| Budget and notes | Six existing choices with icons and selection feedback. The limit on notes uses the existing message limit. Budget is a planning preference. | [before](audit/ui-before-06-1440.png) · [after](audit/ui-after-06-1440.png) | [before](audit/ui-before-06-390.png) · [after](audit/ui-after-06-390.png) |
| Contact details | Searchable existing calling codes, email or phone, consent, retention wording, validation, Back and duplicate-send protection. The preview still asks for test details. | [before](audit/ui-before-07-1440.png) · [after](audit/ui-after-07-1440.png) | [before](audit/ui-before-07-390.png) · [after](audit/ui-after-07-390.png) |
| Where to next? | Six continental routes and six interest filters on the local catalogue. Full-card links, separate landmark captions on larger screens and dock clearance. | [before](audit/ui-before-08-1440.png) · [after](audit/ui-after-08-1440.png) | [before](audit/ui-before-08-390.png) · [after](audit/ui-after-08-390.png) |
| Your itinerary | Package-driven day labels, location, descriptions, activities, optional activities, meals and accommodation when supplied. Sticky navigation, multiple open days and expand or collapse all. The fixed quote bar clears the timeline. | [before](audit/ui-before-09-1440.png) · [after](audit/ui-after-09-1440.png) | [before](audit/ui-before-09-390.png) · [after](audit/ui-after-09-390.png) |
| Homepage widget | The approved homepage layout was preserved. The review dialog opens from it. The homepage hero, navigation, preloader, marquees, six-card modal and Featured Destinations were outside this pass. | [before](audit/ui-before-widget-1440.png) · [after](audit/ui-after-widget-1440.png) | [before](audit/ui-before-widget-390.png) · [after](audit/ui-after-widget-390.png) |
| Footer | The heading reads Americco Holidays global presence. Removed both sentences about planning, booking and payment and retained the copyright and policy links. | [after](audit/ui-after-footer-1440.png) | [after](audit/ui-after-footer-390.png) |

## Interaction and visual review

The desktop search keeps the site navigation above the route photo. On phones the route fields stack, the swap icon rotates vertically and native date pickers respect the device locale. Responsive pictures load before crossfading. The trip-type indicator slides, the non-stop mark draws in and the plane follows the route. The review enters with a scale or a mobile slide. Country cards stagger and zoom. Counters, progress, choice indicators, folding preferences and chevrons respond to input. The itinerary animates a single picture between its thumbnail and expanded bounds while changing card height. Motion stops for reduced-motion users.

The owner-supplied artwork was used for comparison only. The screenshots use local test inputs and available package records. A city label, India photo, date format, home destination and the Kashmir stops can differ from the illustrations. Smaller screens omit secondary continent captions. A destination without an accurate airport photograph retains its text and the neutral ticket surface. The itinerary prioritizes recognized sights and available package photography. Some destinations have limited views and can repeat a photo. There is no invented transport, distance, duration or availability. The optional full-screen day viewer is outside this implementation.

## Verification and issues resolved

- [38 targeted Chrome checks](audit/ui-final.log) covered the planner, standalone flight search, local mock flight responses, navigation, catalogue, country links, keyboard controls, focus, preferences, empty form validation, responsive footer and automated accessibility checks. [Final rerun](audit/ui-checked.log).
- [Interactive checks](audit/ui-widths-verified.log) ran at 320, 360, 375, 390, 412, 430, 768, 1024, 1366, 1440 and 1920 px. The browser script checks route swaps, selection, browser Back, inline errors and first error focus, country codes, retained preferences, day controls, overflow, broken images, console errors and HTTP failures. It also runs scoped axe checks at 390 and 1440 px. [Final width run](audit/ui-acceptance.log).
- The first regression run flagged a heading-level jump, continent labels that omitted visible text, a missing spoken route description and traveller/cabin punctuation. A second pass caught two words running together. All were corrected. The first standalone width harness used an incompatible axe context. Switching to a dedicated Playwright browser context fixed the harness.
- The first captures revealed low navigation contrast, cropped country labels, and floating controls over the picker and timeline. The [initial cold-load trace](audit/ui-shifts.log) identified the collapsing fallback margin. [Measured load shifts](audit/ui-cold-final.log) on the standalone flight route fell from about 0.325 to 0.00094 at 1440 px. The 390 px cold run measured zero. These are local measurements.
- [Motion checks](audit/ui-motion-final.log) show unchanged route height after swapping, restored dialog focus and day image expansion from about 93 to 319 px on mobile and 160 to 247 px on desktop. The sticky bar ended near 57 px and the itinerary heading started near 74 px.
- [Homepage comparison](audit/ui-widget-comparison.log) used decoded screenshot pixels. Both captures kept their dimensions. Desktop was identical. The phone capture differed by at most one level per RGB channel in 4,923 pixels across the entire 390 × 1021 cover.
- [Lint](audit/ui-lint.log), [TypeScript](audit/ui-typecheck.log), [136 unit tests](audit/ui-test.log), [Prettier](audit/ui-format-check.log), [production build](audit/ui-build.log) and Git whitespace checks passed.

## New photography

The seven originals came from Wikimedia Commons. Each has a compact and larger local WebP rendition. Crops, resizes and conversions retain the linked ShareAlike licence. [Credit data](../apps/web/features/catalog/route-credits.json) is used in the storefront. Remaining photography reuses the project library and its existing credit records.

- [Deeksha Bhoomi.jpg](https://commons.wikimedia.org/wiki/File:Deeksha_Bhoomi.jpg) by Upagnya · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Saigon sunset np.JPG](https://commons.wikimedia.org/wiki/File:Saigon_sunset_np.JPG) by Nic saigon · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [Aru Valley Pehalgam Jammu and Kashmir.jpg](https://commons.wikimedia.org/wiki/File:Aru_Valley_Pehalgam_Jammu_and_Kashmir.jpg) by TheAutumnal · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Betaab3.jpg](https://commons.wikimedia.org/wiki/File:Betaab3.jpg) by Harshruti · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Pahalgam Valley.jpg](https://commons.wikimedia.org/wiki/File:Pahalgam_Valley.jpg) by KennyOMG · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- [Meadows of Gulmarg.jpg](https://commons.wikimedia.org/wiki/File:Meadows_of_Gulmarg.jpg) by Tipofan · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- [Nishat Bagh, A Mughal Garden in Srinagar.jpg](https://commons.wikimedia.org/wiki/File:Nishat_Bagh,_A_Mughal_Garden_in_Srinagar.jpg) by Tamjeed Ahmed · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## Remaining verification and release boundaries

- Chrome desktop and touch emulation were used. Physical Android, iOS Safari, virtual keyboards, sustained frame rates and screen readers still need device testing. The full backend suite, real enquiry delivery, every package/photo pairing and the entire repository browser suite were not exercised.
- FastMyTrip stayed in local development mock mode with live handoff disabled. The pass did not send a real enquiry, book anything or change contracts, migrations, lockfiles or infrastructure. No commit, push, merge or deployment.
- Recommended next checks are a physical-phone test of the selection sheets and date pickers, a review of unmapped airport and day imagery, and a separate commercial and integration sign-off before public release. No new client information is needed to review these screens locally. Existing live-contact and partner prerequisites remain in the integration tracker.
