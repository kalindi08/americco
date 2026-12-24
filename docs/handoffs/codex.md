# Codex handoff

## WEB-02 · Featured destinations background · 24 Dec 2026

**REVIEW** · Codex · `feat/destination-background` in the separate `americco-codex` worktree, based on `db2e6e6`. Local preview on [3300](http://127.0.0.1:3300/#destinations) with Compose project `americco-codex` and mock API on 8200. The owner requested this background and the TASKS and MEMORY entries. No commit, merge, push or deployment.

- `apps/web/features/home/deck.tsx` uses the existing CardSwap index, journey covers and country photographs. A 140 ms delay skips intermediate 110 ms steps on long dot jumps. Only the selected and neighbouring WebPs load for the backdrop. A decoded image stays underneath the 900 ms FadeContent animation. A failed load leaves navy or the previous photo visible. Reduced motion switches directly.
- `apps/web/app/home.css` scopes the backdrop to the navy band. The image is decorative, softly blurred and masked at both edges. No parallax or interaction. The expanded grid keeps its original navy background.
- `apps/web/tests/e2e/destination-background.spec.ts` covers rapid keyboard navigation, failed initial and subsequent loads, recovery, reduced motion and grid expansion.
- No CardSwap, foreground, API, database, contract, infrastructure, dependency or asset changes. No external requests to FastMyTrip. Cursor's handoff and worktree are untouched. Coordinate if another change touches the deck, homepage CSS or the two tracking files.

### Local evidence

- `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` (101 passed), `npm.cmd run build` and the Compose production web build passed. `npm.cmd run format:check` flagged only the unchanged `apps/web/components/LogoLoop.css`. Targeted Prettier and `git diff --check` passed.
- `npm.cmd run test:e2e` with `WEB_PORT=3300` passed all 70 Chromium checks, including axe. Additional Chromium checks matched all 18 photos, ignored a late Switzerland response after selecting Rajasthan, and verified autoplay and changing motion preferences during a fade. Twelve rapid key presses ended on Maldives with an opaque decoded base in all 174 sampled frames.
- Unslop review and FR-01 checks compared the original and updated band at 320, 390, 768, 1024, 1440 and 1920 px. Section, stack, front card and control bounds matched, with no horizontal overflow. Sampled front-card interiors were pixel-identical at 390, 768 and 1440 px.
- At 390 px, 2× density, 4× CPU slowdown, 70 ms latency and 4 Mbps, a Bali-to-Japan dot jump used the initial and final sets of three background images and one 900 ms fade. No blank base frames. Layout-shift observations included moving card text, with no backdrop source. These are local emulation results. Physical Android, screen readers and other browser engines remain unverified.
- Existing photo publication review (O-07) remains open. No new licences or images. Owner visual review pending. WEB-02 as a whole remains in progress.

### Requested tracker entries

The WEB-02 entry in TASKS records local REVIEW. MEMORY records asset reuse, background loading and verification limits. Neither entry grants release approval.

## WEB-02 · Two-second autoplay · 24 Dec 2026

**REVIEW** · Codex · same worktree and branch. The owner requested a two-second interval for the destination cards and homepage cover. This supersedes the previous deck delay and manual-only cover. No changes to CardSwap or AccordionGallery internals, controls or animation durations.

- `apps/web/features/home/deck.tsx` sets CardSwap’s delay to 2000 ms and preserves hover pause. `apps/web/features/home/spotlight.tsx` advances the existing cover and restarts the timer after manual changes. Both pause off-screen, in hidden tabs, on keyboard focus within gallery controls and under reduced motion. Automatic announcements are suppressed.
- `apps/web/app/home.css` reserves space for changing labels at tablet widths and above. The deck’s initial unscaled width is clipped at the section boundary. A 390 px emulation stayed at 390 px from startup through autoplay. No other sections changed.
- `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` (101), scoped Prettier, `git diff --check` and Compose production build passed. `npm.cmd run test:e2e --workspace apps/web -- --workers=3` passed all 72 checks before the overflow fix. On the final build eight focused Playwright checks passed, including the new pre-hydration test in `apps/web/tests/e2e/home-autoplay.spec.ts`. Real-time Chromium checks at 390, 768 and 1440 px measured successive changes 1.99–2.03 seconds apart. Unslop review found stable search form positioning across all 18 location labels.
- Record the local autoplay change in the WEB-02 tracker and memory entry. Physical-device and owner review remain open. No new dependencies, integration changes, commits, pushes or deployment.

## WEB-02 · Cover interval and local merge · 24 Dec 2026

**DONE for the requested local change.** The owner approved merging the homepage work into local `main` and reserved the push for later. This supersedes the timing and review notes above. Codex changed `spotlight.tsx` to advance every 3500 ms, kept the cards at 2000 ms and updated `home-autoplay.spec.ts` to check each interval separately. The existing transition durations are unchanged.

- `npm.cmd run typecheck`, `npm.cmd run lint`, `npm.cmd test` (101 passed), scoped Prettier and the Compose production build passed.
- Eight focused Playwright tests passed on port 3300, including autoplay, motion preferences, the 768 px homepage with axe, rapid changes, image failures, startup width, dragging and saving. Chromium at 390, 768 and 1440 px measured 3508–3518 ms between cover changes and 2001–2007 ms between card changes. The search panel stayed in place at each width.
- No push or deployment. Existing physical-device and publication-rights checks remain open.
