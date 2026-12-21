# Americco Holidays

Local, noindex homepage prototype for a guest-first travel storefront. [Review the design and discovery notes](docs/design/REVIEW.md) and open [the desktop and mobile layouts](docs/design/layouts.html) in a browser. All itineraries are samples. No customer data, live availability, payments or partner handoffs are enabled.

> **Private and proprietary.** This repository belongs to Americco Holidays. See [LICENSE](LICENSE). Read [CONTRIBUTING](CONTRIBUTING.md) before making changes, report vulnerabilities privately as described in [SECURITY](SECURITY.md), and follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Start locally

Run from the repository root with Python 3.14 and Docker Desktop running Linux containers with Compose v2.24+ or v5. The first build needs registry access. In PowerShell, start Docker Desktop first if necessary with `docker desktop start`.

```powershell
python infra/init_local.py
docker compose up --build --wait -d
docker compose ps -a
```

Open [the homepage](http://127.0.0.1:3000/) to filter, inspect and shortlist sample trips. Reload to clear the list. The separate [connection check](http://127.0.0.1:3000/foundation) shows **API connected** and the development mock disclosure. Check [liveness](http://127.0.0.1:8000/health/live), [readiness](http://127.0.0.1:8000/health/ready) and [the versioned status](http://127.0.0.1:8000/api/v1/status). The API and web ports bind to loopback. PostgreSQL and Redis have no published host ports.

- The setup script generates local credentials once under ignored `.local/`. Keep that folder private and paired with the development volumes. Use synthetic data only. No real secrets or credentials are needed.
- Optional `.env` overrides are listed in `.env.example`. The Compose defaults work without copying it. The API accepts only local development or test environments. Compose explicitly enables `development_mock`. Use `FASTMYTRIP_MODE=disabled` to disable it. No live mode exists.
- PostgreSQL initializes separate login roles on first startup. The migration job runs Alembic once, then the one-shot worker inserts a disabled development service idempotently. Both should exit with code 0. The API uses a read-only role. Redis uses a restricted ACL.
- To rebuild after source changes, rerun the Compose startup command. To stop while keeping named data volumes, run `docker compose down`. Avoid deleting credentials or volumes when diagnosing startup.
- If readiness fails, inspect `docker compose ps -a` and `docker compose logs --tail 30 migrate worker api` locally. Check that ports are available, Docker has access to local secret files, and the original secrets are paired with existing volumes. Avoid sharing raw logs.

## Local development and checks

Use Node 24 (24.11 or later), npm 11, Python 3.14 and uv 0.10.7. Node and Python dependencies are locked in `package-lock.json` and `apps/api/uv.lock`. Run the following in PowerShell. Use `npm` in place of `npm.cmd` on Linux or macOS.

```powershell
npm.cmd ci --ignore-scripts
uv sync --project apps/api --locked
npm.cmd exec -- playwright install --only-shell chromium
```

For frontend hot reload with the default API port, run `docker compose stop web` after starting the stack, then `npm.cmd run dev`. Stop the dev server before restarting Compose or building. Only the Next.js server accesses FastAPI. The allowlist for this local test is the internal API service and loopback port 8000.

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

The next checks require the default running Compose stack, including the built web app with the mock enabled. Playwright uses port 3000 unless `WEB_PORT` is set in the shell.

```powershell
docker compose run --rm --no-deps migrate alembic current
docker compose run --rm --no-deps migrate alembic check
docker compose run --rm --build --no-deps checks
npm.cmd run test:e2e
uv export --project apps/api --locked --format requirements-txt --no-emit-project -o .local/requirements.txt
uvx pip-audit==2.10.1 --require-hashes --disable-pip -r .local/requirements.txt
```

Run `npm.cmd run contracts` after changing FastAPI schemas. Review the generated TypeScript diff and test incompatible runtime responses. Review migrations before startup. The initial registry migration refuses destructive downgrade. Later schema changes require reviewed recovery steps.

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
