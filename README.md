# Americco Holidays

The [approved homepage](docs/DESIGN.md) opens on **Flights**. Plan and review a trip locally, or switch to **Holidays** to filter sample itineraries. Browse the featured destinations and save ideas for this visit. Switching tabs preserves edits; refreshing clears the drafts and shortlist. The **Try flight search** link opens the development-only flight discovery preview at `/flights`, which returns one clearly labelled synthetic itinerary for sample routes. See [flight discovery](docs/FLIGHT-DISCOVERY.md).

This is a local, noindex preview. It does not check live fares or availability, book trips, take payments or contact FastMyTrip. **Ask an expert** on the Flights, Hotels and Bus review summaries stores a test enquiry, encrypted, in the local database for 180 days. Nobody is notified, so use test details only. See the [screenshots and discovery notes](docs/design/REVIEW.md) and [desktop and mobile layouts](docs/design/layouts.html).

> **Private and proprietary.** This repository belongs to Americco Holidays. See [LICENSE](LICENSE). Read [CONTRIBUTING](CONTRIBUTING.md) before making changes, report vulnerabilities privately as described in [SECURITY](SECURITY.md), and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Start locally

Run from the root of the primary checkout (`main`). You only need one stack. Use Python 3.14 and Docker Desktop running Linux containers with Compose v2.24+ or v5. The first build needs registry access. In PowerShell, start Docker Desktop first if necessary with `docker desktop start`.

```powershell
python infra/init_local.py
docker compose up --build --wait -d
docker compose ps -a
```

Open **[http://127.0.0.1:3100/](http://127.0.0.1:3100/)**. [Flight discovery](http://127.0.0.1:3100/flights) needs the default `development_mock` mode and otherwise shows that search is unavailable. The [connection check](http://127.0.0.1:3100/foundation) shows **API connected** and the development mock disclosure. The API stays on port 8000: [liveness](http://127.0.0.1:8000/health/live), [readiness](http://127.0.0.1:8000/health/ready) and [versioned status](http://127.0.0.1:8000/api/v1/status). The development flight routes are `GET /api/v1/flights/capabilities`, `GET /api/v1/airports/search` and `POST /api/v1/flights/preview`. Test enquiries use `POST /api/v1/enquiries`. Local newsletter signup uses `POST /api/v1/newsletter` and `POST /api/v1/newsletter/unsubscribe`. Published affiliation marks use `GET /api/v1/affiliations`. Both services bind to loopback. PostgreSQL and Redis have no published host ports.

If upgrading from the previous preview, remove any old `WEB_PORT` override from `.env` and your shell (`$env:WEB_PORT = $null` in PowerShell). Stop any separate preview using 3100, then rerun the startup command. Docker's `3100->3000` mapping is one website: 3100 is the browser port and 3000 is internal to the container.

- The setup script generates local credentials once under ignored `.local/`. Keep that folder private and paired with the development volumes. Use synthetic data only. No real secrets or credentials are needed.
- Optional `.env` overrides are listed in `.env.example`. The Compose defaults work without copying it. The API accepts only local development or test environments. Compose explicitly enables `development_mock`. Use `FASTMYTRIP_MODE=disabled` to disable it. No live mode exists.
- PostgreSQL initializes separate login roles on first startup, and the `roles` job adds any newer ones to existing volumes. The migration job runs Alembic once, then the one-shot worker inserts a disabled development service idempotently and deletes expired enquiries. All three should exit with code 0. The API reads with a read-only role and stores enquiries with a role that can only insert them. Redis uses a restricted ACL.
- After pulling changes that add credentials, rerun `python infra/init_local.py` before starting. It only creates missing files and keeps existing ones.
- Local staff sign-in uses `/staff/login`. The worker creates `editor@americco.local` from the ignored `.local/staff_bootstrap` secret. Never commit that file or paste the password.
- To rebuild after source changes, rerun the Compose startup command. To stop while keeping named data volumes, run `docker compose down`. Avoid deleting credentials or volumes when diagnosing startup.
- If readiness fails, inspect `docker compose ps -a` and `docker compose logs --tail 30 roles migrate worker api` locally. Check that ports are available, Docker has access to local secret files, and the original secrets are paired with existing volumes. Avoid sharing raw logs.

## Local development and checks

Use Node 24 (24.11 or later), npm 11, Python 3.14 and uv 0.10.7. Node and Python dependencies are locked in `package-lock.json` and `apps/api/uv.lock`. Run the following in PowerShell. Use `npm` in place of `npm.cmd` on Linux or macOS.

```powershell
npm.cmd ci --ignore-scripts
uv sync --project apps/api --locked
npm.cmd exec -- playwright install --only-shell chromium
```

For frontend hot reload with the default API port, run `docker compose stop web` after starting the stack, then `npm.cmd run dev`. The Next.js dev and start scripts also use 3100. Stop the dev server before restarting Compose or building. Only the Next.js server accesses FastAPI. The allowlist for this local test is the internal API service and loopback port 8000.

```powershell
npm.cmd run contracts:check
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd audit --audit-level=high

Push-Location apps/api
uv run --locked ruff format --check . ../../infra/init_local.py
uv run --locked ruff check . ../../infra/init_local.py
uv run --locked mypy
uv run --locked python -m pytest -q -m "not integration"
Pop-Location
```

The next checks require the running Compose stack, including the built web app with the mock enabled. Playwright defaults to 3100. If testing an isolated Compose project, set `WEB_PORT` in the test shell to match its published web port.

```powershell
docker compose run --rm --no-deps migrate alembic current
docker compose run --rm --no-deps migrate alembic check
docker compose run --rm --build --no-deps checks
npm.cmd run test:e2e
uv export --project apps/api --locked --format requirements-txt --no-emit-project -o .local/requirements.txt
uvx pip-audit==2.10.1 --require-hashes --disable-pip -r .local/requirements.txt
```

Run `npm.cmd run contracts` after changing FastAPI schemas. Review the generated TypeScript diff and test incompatible runtime responses. Review migrations before startup. The initial registry migration refuses destructive downgrade. Later schema changes require reviewed recovery steps.

## Production

The public site runs from `compose.prod.yaml` on one VPS with enquiries off. Destination drafts, labelled sample holidays and the labelled sample flight search are shown until the client supplies replacement docs. Setup, deploys, rollback and backups are in [DEPLOY](docs/DEPLOY.md). Deploys and pushes need the owner's approval.

## Keeping secrets safe

- Run `python infra/init_local.py` to generate local credentials. They stay in `.local/`, which Git and Docker both ignore. Never move them elsewhere in the repository.
- Put optional overrides in `.env`, never in `.env.example`. `.gitignore` blocks `.env` files, keys, certificates, credential JSON, `.npmrc`, Terraform state and database dumps.
- Never commit real customer data, real booking details or production credentials. The project needs none of them to run locally.
- Before committing, check that `git status` lists only the files you meant to change. CI runs Gitleaks to catch secrets that slip through.
- If a secret is committed, rotate it first, then follow [SECURITY](SECURITY.md).

## Project map

| Path                       | Purpose                                                                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `apps/web`                 | Next.js App Router, strict TypeScript, Tailwind tokens, shadcn/ui Button, Radix Dialog and Slot, Vitest and Playwright |
| `apps/api`                 | FastAPI, Pydantic, SQLAlchemy, Alembic, Redis, development adapter and pytest                                          |
| `packages/contracts`       | Offline OpenAPI generation and TypeScript declarations                                                                 |
| `infra`                    | Local credential initialization, image recipes and database roles                                                      |
| `.github/workflows/ci.yml` | Read-only checkout, tests, builds, migrations and security scans, with no deployment job                               |
| `docs`                     | Original specifications, task evidence, decision history and [security boundaries](docs/FOUNDATION.md)                 |

Start with [AGENTS.md](AGENTS.md) and [CONTRIBUTING](CONTRIBUTING.md). Review [TASKS](docs/TASKS.md) and [MEMORY](docs/MEMORY.md) before starting the next milestone. Each agent records its work in its own file in [docs/handoffs](docs/handoffs/).

## Licence

Proprietary. Copyright © 2026 Americco Holidays. All rights reserved. See [LICENSE](LICENSE).
