# Contributing

This is a private, proprietary project (see [LICENSE](LICENSE)). Only people and AI agents authorized by the owner may contribute. Everything you contribute belongs to Americco Holidays.

## Before you start

1. Get a task from the owner. Work only on assigned task IDs from [TASKS](docs/TASKS.md).
2. Read [AGENTS](docs/AGENTS.md), including [the sole-agent rules](docs/AGENTS.md#11-sole-agent-ownership), then [PRD](docs/PRD.md), [ARCHITECTURE](docs/ARCHITECTURE.md), [RULES](docs/RULES.md), [DESIGN](docs/DESIGN.md), [TASKS](docs/TASKS.md) and [MEMORY](docs/MEMORY.md).
3. Follow the [README](README.md) to start the stack locally.

## Branches and worktrees

- Use one branch per task, named `feat/<TASK-ID>-short-name` or `fix/<TASK-ID>-short-name`.
- Reserve web port `3100` and API port `8000` for the primary checkout. Use the [approved homepage](docs/DESIGN.md) as the design reference.
- Cursor implements in `C:\Projects\americco-cursor`. The retained Codex worktree is archival. For a parallel preview, use separate local credentials, a unique Compose project and free ports, for example `docker compose -p americco-cursor up --build --wait -d` with `WEB_PORT=3200` and `API_PORT=8100` in that shell. Keep the same `WEB_PORT` for Playwright.
- Never commit, push, merge or deploy without the owner's approval.

## Ask first

Get the owner's approval before changing any of these:

- API contracts or `packages/contracts`
- Database migrations
- `package-lock.json`, `apps/api/uv.lock` or new dependencies
- `compose.yaml`, `infra/`, `.github/workflows/` or other infrastructure
- Shared docs in `docs/`, and shared UI in `apps/web/components/ui/` or `apps/web/app/globals.css`

## Checks before review

Run the checks in the README's "Local development and checks" section. At minimum, all of these must pass:

- `npm run format:check`, `npm run lint`, `npm run typecheck` and `npm test`
- `npm run build`
- `npm run test:e2e` against the running stack
- For API changes: Ruff, mypy and pytest in `apps/api`

Never report a check as passing unless you ran it.

## Safety rules

- Never commit secrets, credentials, customer data or real booking details. Local secrets belong in `.local/` only.
- Keep FastMyTrip disabled outside local mock tests, and never send requests to FastMyTrip or the live site.
- Never invent booking confirmations, prices, availability or reviews.
- Don't weaken security controls (CSP, noindex, validation, access checks) to get past an error.
- Report vulnerabilities privately as described in [SECURITY](SECURITY.md).

## Handoff

Record what you changed, the checks you ran and their results in `docs/handoffs/cursor.md`. Keep `docs/handoffs/codex.md` as an archive. Update TASKS and MEMORY from observed evidence after owner review, except when the owner asks for a documentation handover.

## Conduct

Everyone working on this project follows the [Code of Conduct](CODE_OF_CONDUCT.md).
