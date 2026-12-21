# Cursor handoff

Cursor writes this file. Codex reads it and keeps its own notes in `docs/handoffs/codex.md`. Follow the rules in [docs/AGENTS.md section 11](../AGENTS.md#11-multi-agent-collaboration). Do not record secrets, credentials, customer data or raw partner payloads here.

## Active work

None. UX-03 (flights-first homepage) is in REVIEW. Waiting for the owner's review and the card-animation reference.

## Repository safety and policy files (owner request, 22 Dec 2026)

- **Branch:** `main` in the primary checkout, uncommitted. It doesn't overlap the UX-03 branch, which doesn't touch these files.
- **Files:** `.gitignore` (adds keys, credential JSON, `.npmrc`, `.netrc`, Terraform state, local databases, more build output, and the `apps/web/AGENTS.md` file that `next dev` generates), `README.md` (notice, "Keeping secrets safe" and licence sections), and new `LICENSE`, `SECURITY.md`, `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`.
- **Owner decisions:** a proprietary, all-rights-reserved licence. Vulnerability reports go through GitHub private vulnerability reporting, with no email address.
- **Verified:** `git ls-files -ci --exclude-standard` returns nothing, so no tracked file became ignored. `.env.example` and both `AGENTS.md` files are still tracked. Prettier passes on the README and the new Markdown files, and every relative link resolves. `.dockerignore` was already an allowlist that excludes `.env*`, so it was left unchanged.
- **Owner follow-up:** enable private vulnerability reporting in the GitHub repository settings. Confirm "Americco Holidays" is the right legal name for the copyright line. Optionally add `"license": "UNLICENSED"` to `package.json`, which also changes the lockfile and needs coordination.

## UX-03, UX-04, UX-05 · Flights-first homepage

- **Description:** Redesign the top of `/` from the owner's two references: a white search panel with Flights and Holidays tabs on the cover photograph, and a deep navy "Featured destinations" deck with a large centre photo and smaller side photos. The deck is static; card motion waits for the owner's animation reference.
- **Agent:** Cursor, assigned by the owner on 22 Dec 2026.
- **Branch:** `feat/UX-03-flights-home` in the worktree `C:/Projects/americco-cursor`, from baseline `a6b12ad`. The primary checkout stays on `main` with the COORD-01 edits untouched.
- **Status:** REVIEW. Everything is uncommitted.
- **Files (all in `apps/web`):**
  - New: `features/home/flights.ts` (airport list, trip model, UTC date helpers, validation), `flight-finder.tsx` (flight form, travellers dialog, review dialog), `search-panel.tsx` (ARIA tabs), `deck.tsx` (photo deck), `cards.tsx` (`Save` and `Cards` moved out of `explorer.tsx` unchanged) and `tests/unit/flights.test.ts`.
  - Changed: `app/page.tsx` (passes the server's UTC date), `app/home.css`, `features/home/explorer.tsx`, `finder.tsx`, `spotlight.tsx`, `photography.tsx` (optional `sizes` prop) and `tests/e2e/home.spec.ts`.
  - Not touched: `globals.css`, `components/ui/`, `proxy.ts`, lockfiles, Compose, CI, contracts and the API. No new packages.
- **API or database dependencies:** None. Flights are a local planning preview with no fares, availability, booking, storage or network requests. The flight form is a plain `form` with `preventDefault`. The e2e suite asserts no non-GET, fetch, XHR or document requests and an unchanged URL.
- **Decisions:**
  - The owner chose Flights as the default tab with an editable local trip review, kept Holidays as its own tab, and kept sample itineraries, Saved and the guide.
  - This overrides `docs/design/REVIEW.md`, which hid flights and deferred dates and passengers. REVIEW.md and DESIGN.md need an owner-approved update before merge; Cursor did not edit them.
  - Fourteen sample airports. The destination airports for Bali, Dubai, Krabi, Zurich, Jaipur and Cappadocia link from the review to that place's sample holidays.
  - Dates use the server's UTC day for the first render, and the browser's local day when the trip is checked, so hydration stays stable.
  - Limits are 9 travellers, an adult for each infant, at least one adult, and up to 4 multi-city flights in date order.
  - Deck controls change the centre card instantly. Side cards are hidden from assistive technology and can be clicked to bring them to the centre. "View all destinations" swaps the deck for the existing six-card grid.
  - The header text, wordmark and focus rings turn white on the photograph and on the navy band.
  - The owner approved the design and color palette on 22 Dec 2026. At the owner's request, Cursor recorded this in `docs/DESIGN.md` v1.1: status line, section 2 tokens, as-built type scale and layout values, section 3 grids, the approved homepage in section 5, and the section 10 checklist. The file is identical on `main` and the UX-03 branch, so the merge stays clean. `docs/design/REVIEW.md`, TASKS and MEMORY are still unchanged.
- **Verification (worktree, 22 Dec 2026):**
  - `prettier --check` on the `format:check` paths passed. A whole-repo check also flags 10 docs and `compose.yaml` files that are outside that script and unchanged since the baseline.
  - `next typegen`, `tsc --noEmit` and `eslint . --max-warnings 0` passed. Vitest: 24 tests in 4 files, including 9 new trip-model tests.
  - `docker compose -p americco-cursor up --build --wait -d` with `WEB_PORT=3100` and `API_PORT=8100` rebuilt the production web image (`next build`). `api`, `web`, `postgres` and `redis` are healthy; `migrate` and `worker` exited 0.
  - Playwright against port 3100: 17 of 17 passed.
    - Seven widths from 320 to 1920 px: no horizontal overflow, webp hero sizes, lazy card images, 0s transitions under reduced motion, controls at least 44 px, skip link, arrow keys on the tabs, same-origin requests and no console errors.
    - Axe at 320, 390, 768 and 1440 px, plus inside the travellers, review and itinerary dialogs.
    - The new flight test covers the same-city and past-date messages tied to their fields, focus on the first problem, return before departure, swap, traveller limits, cabin, one way and "Add a return", adding and removing multi-city flights, the review summary, "Edit trip" focus, and "See sample holidays in Dubai" opening the filtered results.
    - The existing filters, shortlist, mobile navigation and `/foundation` tests still pass, along with new deck and "Edit search" checks.
  - The first axe run found two "label in name" mismatches: the travellers button, and the centre deck card's "Explore" label. Both were fixed before the final run.
  - Captures at 320, 390, 768, 1024 and 1440 px were reviewed by eye, including error, multi-city, Holidays and both dialogs. The files are in the local temp folder and are not committed.
- **Blockers:** None.
- **Coordination:**
  - `next dev` creates an untracked `apps/web/AGENTS.md` (Next's `agentRules` default). Cursor deleted it after use. Disabling it means changing `next.config.ts`, which needs owner approval.
  - `next dev` reports CSP violations for its own inline styles. The production build reports none.
  - The `americco-cursor` Compose project still runs on ports 3100 and 8100. Stop it with `docker compose -p americco-cursor down`, which keeps its volumes.
  - TASKS and MEMORY are not updated until the owner reviews this work.

## COORD-01 · Adopt the multi-agent protocol

- **Description:** Make the owner's dynamic task-ownership protocol permanent in the agent instructions, create a Git baseline so per-task branches and worktrees are possible, and start this handoff file.
- **Agent:** Cursor, assigned by the owner on 22 Dec 2026.
- **Branch:** `main` in the primary checkout `C:/Projects/americco`. No other branch or worktree existed, and a task branch could not be created before the first commit.
- **Status:** REVIEW. The protocol edits are uncommitted and wait for owner review.
- **Files:**
  - Baseline commit `a6b12adfe04dace3556e417a2b8d6f7e98d028aa` on `main`, local only: the 118 previously untracked files, unchanged. It contains no Cursor edits and approves no task.
  - Uncommitted: `AGENTS.md`, `docs/AGENTS.md`, `docs/handoffs/cursor.md` (new), `docs/TASKS.md` and `docs/MEMORY.md`.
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
- **Blockers:** None for this task. The remote `origin` is still empty. Pushing, branch protection and hosted CI need owner approval.
- **Coordination:**
  - Codex should read `docs/AGENTS.md` section 11 and create `docs/handoffs/codex.md` before its next task.
  - The owner decides whether to commit these doc edits to `main` and whether to push the baseline.
  - A second worktree needs a separate Compose project name and ports. The running stack uses the default `americco-local` project on ports 3000 and 8000.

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
