# Phase 9.2 — Comprehensive Animation Polish

**Date:** 29 December 2026  
**Task:** CLIENT-P9-2  
**Status:** IMPLEMENTED locally. Chrome checks recorded. Owner review open. Physical devices, Firefox and WebKit remain NOT VERIFIED.  
**Preview:** [http://127.0.0.1:3100/](http://127.0.0.1:3100/)  
**Checkout:** `main` `d7f35d0`, with uncommitted Phase 9.2 files. This pass did not commit, push or deploy. Phase 9.3 was not started.

Protected surfaces kept in look: homepage Flights/Hotels/Holidays/Bus widget, floating dock, boarding-pass review, logo, hero, Featured Destination cards and autoplay, palette and typography.

## 1. Animation audit results

The 29 December audit at 390 and 1440 found existing motion worth keeping: `--ease`, dock springs, vendored FadeContent/LogoLoop/CardSwap/AccordionGallery, package-card hover, itinerary FLIP, form steps, standalone flight counters, Where to next hover, and Plan a trip reverse exit.

Gaps: no shared motion kit; Radix dialogs unmounted without reverse exit; interior menu opened instantly; catalogue nav underline had no transition; `route-loading` painted a full-page skeleton; office map selection was functional only; LogoLoop kept permanent `will-change`; some card hover lacked touch press; modal timings were inconsistent. Later Chrome checks also found that `interior-enter` overrode the shared menu and office-panel animations.

Before captures: [home](audit/p92-before-home-1440.png), [holidays](audit/p92-before-holidays-1440.png), [destinations](audit/p92-before-destinations-1440.png), [offices](audit/p92-before-offices-1440.png), [flights](audit/p92-before-flights-1440.png), [contact](audit/p92-before-contact-1440.png), [itinerary](audit/p92-before-itinerary-1440.png), [menu](audit/p92-before-menu-390.png).

## 2. Components improved

Shared CSS-first kit: FadeIn, FadeUp, StaggerContainer, AnimatedButton, AnimatedIcon, AnimatedCounter, AnimatedAccordion, AnimatedTabs, ImageReveal, ModalTransition, BottomSheetTransition. Content stays visible if JavaScript fails. `prefers-reduced-motion` removes movement and keeps state.

Wired into navigation, menus, breadcrumbs, route progress, destination and package cards, standalone flights, forms, itinerary, dialogs, Where to next, office selection, dock dialogs and LogoLoop. Homepage widget motion from 28 December was left in place except animation-defect fixes.

## 3. Files changed

Created: `apps/web/features/motion/{tokens.ts,exit.ts,index.tsx,motion.css}`, `apps/web/tests/unit/motion.test.ts`.

Updated: `layout.tsx`, `globals.css`, `catalog.css`, `destinations.css`, `flights.css`, `forms.css`, `itinerary.css`, `staff.css`, `home.css`, `dock.css`, `air-review.css`, `interior.css`, `FadeContent.tsx`, `dialog.tsx`, `trip-dialog.tsx`, `dock-dialog.tsx`, `page-header.tsx`, `route-loading.tsx`, `destinations/cards.tsx`, `offices/explorer.tsx`, `LogoLoop.css`, `LogoLoop.tsx`, `flight-finder.tsx`.

No new dependencies. `motion` 15.0.3 remains unused. CSP stays nonce-only.

## 4. Animation libraries used

CSS animations and transitions, IntersectionObserver, Web Animations where already present, and adopted stylesheets already in the storefront. No Animate UI. No unslop or unaislop.

## 5. Bugs discovered

- Full-page route skeleton contradicted the slim progress requirement.
- Dialogs closed by unmounting, so reverse exits never played.
- Interior mobile menu opened and closed instantly.
- Catalogue `.page-nav` underline had no transition.
- `.catalog-page` rules had stripped package-card lift, zoom and stagger.
- LogoLoop applied permanent `will-change: transform`.
- Office country selection updated the panel with no reveal.
- Modal enter timings differed (about 200 ms versus the 300–400 ms range).
- Interior `interior-enter` later overrode the shared menu enter, menu reverse exit and office-panel reveal.

## 6. Bugs fixed

- Route loading is a 3 px non-blocking bar; current content stays visible.
- Dialog, Plan a trip, dock dialog and air-review sheets keep `data-state="closed"` until the reverse exit finishes.
- Interior menu uses `motion-menu-in` 280 ms and `motion-menu-out` 220 ms; Escape still returns focus.
- Catalogue nav underline transitions over 300 ms.
- Package cards regain 4 px lift, 1.05 image zoom over 500 ms, press 0.98 and stagger.
- LogoLoop sets `will-change` only while `data-moving`.
- Office panel remounts with `motion-up` over 450 ms.
- Dialog enter aligned to 340 ms without layout or copy changes.

## 7. Remaining animation issues

- Physical Android, Firefox and WebKit were not verified.
- Open 9.1 leftovers stay open: CP91-39, CP91-43 PARTIAL, CP91-44 NOT VERIFIED.
- Several kit wrappers exist for reuse; many surfaces use the shared CSS classes on existing markup rather than replacing controls.
- Hover zoom remains pointer-first; touch uses press scale.
- Featured Destination CardSwap delay was left unchanged.
- Next.js segment `loading.tsx` files still show directory or holiday skeletons. CLIENT-P9-4 skeleton-system work was not started.
- The local `next start` host has enquiries off, so contact and callback forms could not be submitted.
- Catalogue Playwright still expects the six-sample public catalogue; this 3100 host serves 209 preview holidays.
- Default `npm test` currently also collects `.next/standalone` copies and fails those three suites. Source tests excluding `.next` passed.

## 8. Desktop verification results

Chrome at 1440: homepage widget, dock and Featured Destinations unchanged in look. Plan a trip entered and reverse-exited with `motion-modal-out`. Holidays cards entered with 55 ms stagger, 4 px lift and 1.05 image zoom. Destinations `place-grid` used `motion-stagger` / `motion-up`. Kenya office panel revealed with `motion-up`. Flight search, contact and itinerary Day 2 expand/collapse checked. Nav underline transition measured at 0.3 s. No horizontal overflow on eight routes at 768, 1024, 1366, 1440 and 1920. After captures: [home](audit/p92-after-home-1440.png), [plan](audit/p92-after-plan-1440.png), [holidays](audit/p92-after-holidays-1440.png), [destinations](audit/p92-after-destinations-1440.png), [offices](audit/p92-after-offices-1440.png), [Kenya panel](audit/p92-after-offices-kenya-1440.png), [flights](audit/p92-after-flights-1440.png), [contact](audit/p92-after-contact-1440.png), [itinerary](audit/p92-after-itinerary-1440.png), [days](audit/p92-after-itinerary-days-1440.png).

## 9. Mobile verification results

Chrome emulation at 390: no overflow on home, holidays, destinations, flights, contact, offices, help and the Jerusalem itinerary. Homepage Explore drawer reverse-exited with `motion-drawer-out` after Escape. Interior menu entered with `motion-menu-in` and reverse-closed with `motion-menu-out`, then restored focus. Reduced motion kept the itinerary heading opacity 1 and day-button animation `none`. Phone captures are emulation, not a physical device. [Home](audit/p92-after-home-390.png), [home drawer](audit/p92-after-home-drawer-390.png), [help menu](audit/p92-after-help-menu-390.png), [destinations](audit/p92-after-destinations-390.png), [flights](audit/p92-after-flights-390.png), [reduced-motion itinerary](audit/p92-after-itinerary-reduced-390.png). Holidays also fitted at 375.

## 10. Performance observations

Motion uses transform and opacity. Permanent `will-change` was removed from LogoLoop except while moving. Route changes no longer replace the page with a skeleton. No lab Lighthouse run. Chrome overflow checks are local only. Rebuild warned about dynamic filesystem access in the existing local catalogue loader; that warning is outside this phase.

## 11. Tests passed and failed

Passed: web lint, typecheck, Prettier, 147 source unit tests, production build. Playwright interior-navigation 4/4, including delayed directory progress at 3 px. Plan-trip 4/4. Catalogue reduced-motion cards and phone catalogue menu passed. Overflow and heading checks passed 56/56 across eight routes and seven widths.

Failed for host/data reasons, not menu or route-loading: catalogue tests expecting six sample holidays. Default `npm test` failed three `.next/standalone` suites because Vitest collected copied tests after the production build; 272 tests still passed in that run.

## 12. Outstanding requirements

CLIENT-P9-3 through CLIENT-P9-10 remain NOT STARTED. FastMyTrip live handoff stays BLOCKED. Future client items recorded only, not implemented: Visa services, Attestation, Group and fixed departures, Offers and carousel, Slot booking, FastMyTrip live integration. Phases 1–9.1 are not treated as complete.

## 13. Readiness for Phase 9.3

Phase 9.3 is not ready to start. CLIENT-P9-2 needs owner review. Scroll-performance work waits on a new authorization.

## Completion table

| Item | Status |
| --- | --- |
| CLIENT-P9-2 motion polish | IMPLEMENTED |
| Shared CSS-first kit | IMPLEMENTED |
| Reverse overlay exits | VERIFIED locally in Chrome |
| Slim route progress | VERIFIED locally |
| Reduced-motion content visible | VERIFIED locally in Chrome |
| Overflow 375–1920 on checked pages | VERIFIED locally in Chrome |
| Lint, typecheck, unit, format, build | VERIFIED |
| Physical devices / Firefox / WebKit | NOT VERIFIED |
| Phase 9.3 | NOT STARTED |
| Commit, push, deploy | NOT STARTED |
