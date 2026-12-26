# Ownership handover — 25 December 2026

**From:** Codex (no longer developing this project)  
**To:** Cursor (sole development agent)  
**Audit checkout:** primary `C:\Projects\americco` on `main` at `bc45e66`, matching `origin/main`  
**Implementation worktree:** `C:\Projects\americco-cursor` on `feat/M1-functional-foundation` from `bc45e66`  
**Codex worktree:** `C:\Projects\americco-codex` on `feat/WEB-02-branded-intro` at `2016db8`, clean

Nothing in this handover was committed, pushed, deployed or published. FastMyTrip stayed disabled outside local mock tests. Production `ENQUIRIES` stayed `disabled`. Research packages were not published.

## 1. Current project status

Americco Holidays is a live **noindex design preview** at [https://americcoholidays.com](https://americcoholidays.com). Booking, payment and real enquiries stay off. FastMyTrip remains the intended parent booking platform; DISC-01 is still blocked.

| Surface | Observed state |
|---|---|
| GitHub / primary `main` | `bc45e66` — owner logo lockup and `/terms` |
| Live site | Homepage, destinations, 6 sample holidays, labelled sample flights and `/terms` are public. `/admin` and `/staff/login` return 404. |
| Owner local stack `americco-local` | 3100 / 8000 healthy. Alembic `0004`. 6 published samples, 1 unpublished sample, 192 countries in `review`. |
| Cursor stack `americco-cursor` | 3200 / 8100 healthy. Alembic `0008`. Milestone 1 uncommitted. 17 research drafts unpublished. Staff bootstrap present. |
| Codex stack | Worktree retained. Codex intro, destination background and autoplay are already ancestors of `main`. |

The primary checkout stays on `main` for the owner. Cursor continues implementation in the isolated worktree. Codex branches and the Codex worktree were **not** deleted.

## 2. Completed features

These are on `main` and visible on the live preview unless noted.

- Engineering foundation: Next.js App Router, FastAPI, PostgreSQL, Redis, Alembic, Compose, CI scaffolding.
- Approved Flights-first homepage, four-service dock, CardSwap, AccordionGallery, destination-background crossfade, 3.5 s cover / 2 s card autoplay, branded intro, owner logo lockup.
- Holiday catalogue with 6 labelled sample itineraries and complete day-by-day sample pages on current `main` (Bali now covers days 1–6).
- Destination hierarchy: 192 countries in `review`, labelled as drafts on the live directory. Pakistan remains excluded.
- Flight discovery milestone 1: labelled sample search, no live fares.
- Local enquiry API for flight, stay and bus on development stacks. Production collection stays off.
- Secondary pages: about, contact, help, customize, Israel destination page, homepage marquees, Live offers preview items.
- `/terms` published from the owner PDF, including the extra payment and 72-hour refund-claim clauses. Legal-entity wording still needs owner confirmation (`Connaught Place Services LLP` remains in the interpretation section).
- Production VPS behind Caddy, TLS, daily same-disk dumps, `scripts/production_deploy.sh`.

Codex completed WEB-02 intro, destination background and autoplay. Those commits are on `main`. Codex never started AUTH-01.

## 3. Unfinished Codex tasks

Codex left **no uncommitted files**. Historical Codex work that is already merged:

| Item | Status | Notes |
|---|---|---|
| WEB-02 branded intro | Merged to `main` (`2016db8`, then `bc45e66`) | Chrome intro investigation on 25 Dec found the wipe, not a stuck half-logo. |
| WEB-02 destination background | Merged (`a4f18c7`) | Owner visual review and photo-rights review still open. |
| WEB-02 autoplay intervals | Merged | Cover 3.5 s, cards 2 s. |
| AUTH-01 | Never started by Codex | Transferred to Cursor on 23 Dec; implemented locally in Milestone 1. |
| CMS-01, LEAD-02, AUDIT-01 | Never started by Codex | Package review and masked enquiry queue now exist locally in Milestone 1. Destination CRUD remains. |

Keep `docs/handoffs/codex.md`, the Codex worktree and leftover local branches. Do not delete them without owner approval.

## 4. Pending Cursor tasks

Milestone 1 is **implemented locally and awaiting owner review**. It is not on `main` or the live site.

Local Milestone 1 on `americco-cursor`:

- AUTH-01 staff MFA, sessions, RBAC, CSRF, audit (`0005`)
- Package categories, research provenance, complete itineraries (`0006`–`0008`)
- 17 original research drafts, unpublished, unpriced, with source URLs
- CMS-01 package list/edit/publish/unpublish
- Local holiday / package / customize enquiry kinds
- Masked staff enquiry queue
- Local JOB-01 outbox that logs `{event, kind, id}` only

Still pending after Milestone 1:

1. Owner review of Milestone 1, then commit/merge only if approved.
2. Editor review of the 17 research drafts and photo licences. Do not auto-publish.
3. CMS-01 destination create/edit/publish. 192 countries remain `review`.
4. Milestone 2 public category pages, Israel campaign page, banners and package search, after staff publish.
5. Milestone 3 UI polish and queued live bugs.
6. Destination editorial content, city photographs, office details.
7. Production enquiry collection after DISC-05, privacy notice and KMS.
8. Mail provider for JOB-01.
9. Customer accounts and chatbot only after an explicit PRD change.
10. FastMyTrip handoff only after DISC-01.
11. Off-site backups, monitoring, hosted CI protection, restore drill.

## 5. Bugs and technical debt

Confirmed, not Milestone 1, still queued:

- Flight search does not write destination changes back to the URL.
- Traveller dialog still ends with **Done**; there is no FastMyTrip handoff.
- Production `FASTMYTRIP_MODE` is `development_mock`, so sample search can show a labelled test total.
- Secondary nav (Destinations / Holiday packages / Flight search) does not match homepage nav.
- Directory `loading.tsx` files draw a navy hero; city and attraction pages without photographs use the same navy band.
- Office pages have no verified street address, phone, email or hours.
- `/privacy` is still missing.
- Terms interpretation still names Connaught Place Services LLP.
- `format:check` still reports unchanged `apps/web/components/LogoLoop.css`.
- TASKS.md and MEMORY.md were stale: they still cited live `b10271f` while `main` is `bc45e66`.
- Owner stack `americco-local` migrate job failed Alembic login (`americco_migrator` password mismatch). The running API stayed healthy. Do not reset volumes without approval.
- Public catalogue reads share one web-server rate-limit bucket until CACHE-01 / RATE-01.
- Seed on `main` is still insert-only; Milestone 1 `0008` only backfills empty licence/creator and missing research URLs on unpublished drafts.
- Hosted CI, branch protection, physical-device QA and screen-reader QA remain unverified.

## 6. External integration blockers

| Blocker | Effect |
|---|---|
| DISC-01 FastMyTrip contract | No live search, handoff, prices or booking. PARTNER-POC / PARTNER-01 stay BLOCKED. |
| DISC-05 privacy / retention | Production enquiries stay disabled. No `/privacy` page. |
| SEC-KEY-01 KMS | Enquiry encryption still uses a local key. |
| Mail provider | JOB-01 cannot send real notifications. |
| Owner office and company facts | `/our-offices` and legal entity copy stay incomplete. |
| Photo publication rights | 203 local media rows now have licence and creator; owner review is still pending. |
| Palestine / Bethlehem | Palestine is not in the 192-country catalogue, so there is no standalone Bethlehem package. |
| Customer accounts / chatbot | PRD and MEMORY keep the MVP guest-first. AUTH-02 stays P1. |
| Deploy / DNS / indexing | Require explicit owner approval. Site stays `noindex`. |

## 7. Consolidated development roadmap

Priority order after this handover. Do not restart the project. Do not publish research drafts, enable production enquiries, call FastMyTrip, or deploy without approval.

1. **Owner review of Milestone 1** on [http://127.0.0.1:3200/](http://127.0.0.1:3200/). Staff login is `/staff/login`. Public `/holidays` still shows 6 samples. Jerusalem and Mumbai drafts stay 404 until published.
2. **Editor review** of the 17 research drafts, complete itineraries, source URLs and photo licences.
3. **CMS-01 destination CRUD.** After this audit, local country, city and attraction list/edit/publish was added in the Cursor worktree. Nothing was published. Destination create remains.
4. **Milestone 2** public category pages (`israel`, `india`, `international`, `pilgrimage`), Israel campaign page, banners and package search — only after staff publish.
5. **Milestone 3** queued UI bugs: flight URL writeback, Done-to-handoff copy, test-price labelling, secondary nav, loading heroes, city photographs, office details after verified facts.
6. **LEAD / privacy track:** `/privacy`, DISC-05, KMS, then production enquiry collection if approved.
7. **JOB-01** after the owner names a mail provider.
8. **Milestone 4** customer accounts and a content-grounded chatbot only after a PRD change.
9. **Milestone 5** approved FastMyTrip handoff only after DISC-01.
10. **Launch gates:** CACHE-01, RATE-01, SEC-01, QA, off-site backups, monitoring, SEO, owner release approval.

Shared-file approval is still required before merge: migrations `0005`–`0008`, contracts, lockfile (`argon2-cffi`), Compose staff secret, and these documentation updates.

## 8. Worktrees and branches observed

```text
C:/Projects/americco         bc45e66 [main]
C:/Projects/americco-codex   2016db8 [feat/WEB-02-branded-intro]
C:/Projects/americco-cursor  bc45e66 [feat/M1-functional-foundation]
```

Local branches retained: `feat/GEO-01-destinations`, `feat/INF-04-domain`, `feat/INF-04-production`, `feat/LEAD-01-enquiry`, `feat/M1-functional-foundation`, `feat/UX-03-flights-home`, `feat/WEB-02-branded-intro`, `feat/WEB-05-flight-discovery`, `feat/destination-background`, `feat/secondary-pages`. None were deleted.

Primary uncommitted file before this handover: `docs/handoffs/cursor.md` (Chrome intro check). Cursor worktree uncommitted files are the Milestone 1 implementation.
