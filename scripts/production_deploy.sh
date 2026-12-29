#!/usr/bin/env bash
# production_deploy.sh — Pull, backup, build, migrate, restart, smoke-test.
# Americco Holidays VPS equivalent of the JobsRow production_deploy.sh flow.
# This host uses Docker Compose behind Caddy, not systemd app units.
#
# Push the approved commit to GitHub main first. Then on the VPS, as root or komal:
#   bash /home/komal/projects/americco/scripts/production_deploy.sh
#
# Optional:
#   bash scripts/production_deploy.sh <commit>     deploy or roll back to a commit
#   DEPLOY_REF=<commit> bash scripts/production_deploy.sh
#   SKIP_PULL=1 bash scripts/production_deploy.sh  rebuild the current checkout
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEPLOY_USER="${DEPLOY_USER:-komal}"
REF="${1:-${DEPLOY_REF:-origin/main}}"
compose=(docker compose -f compose.prod.yaml)

if [ "$(id -u)" -eq 0 ]; then
	echo "Running as root; switching to $DEPLOY_USER"
	exec runuser -u "$DEPLOY_USER" -- env \
		SKIP_PULL="${SKIP_PULL:-0}" \
		DEPLOY_REF="${DEPLOY_REF:-}" \
		DEPLOY_USER="$DEPLOY_USER" \
		AMERICCO_DEPLOY_STAGE="${AMERICCO_DEPLOY_STAGE:-}" \
		AMERICCO_DEPLOY_PREV="${AMERICCO_DEPLOY_PREV:-}" \
		bash "$ROOT/scripts/production_deploy.sh" "$@"
fi

if [ "$(id -un)" != "$DEPLOY_USER" ]; then
	echo "ERROR: run as $DEPLOY_USER, or as root which switches to $DEPLOY_USER." >&2
	exit 1
fi

if [ ! -d "$ROOT/.git" ]; then
	echo "ERROR: $ROOT is not a git checkout." >&2
	exit 1
fi

cd "$ROOT"

if [ "${AMERICCO_DEPLOY_STAGE:-}" != "run" ]; then
	echo "=== [1/6] Git sync ==="
	PREV="$(git rev-parse --short HEAD)"
	if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
		echo "ERROR: tracked files changed on the server; refusing to deploy" >&2
		exit 1
	fi
	if [ "${SKIP_PULL:-0}" = "1" ]; then
		echo "SKIP_PULL=1 — keeping current checkout $PREV"
		NEW="$PREV"
	else
		git fetch --quiet origin
		git checkout --quiet --detach "$REF"
		NEW="$(git rev-parse --short HEAD)"
		echo "Updated: $PREV -> $NEW"
		echo "Deploying $(git log -1 --format='%h %s')"
	fi
	export AMERICCO_DEPLOY_STAGE=run
	export AMERICCO_DEPLOY_PREV="$PREV"
	exec bash "$ROOT/scripts/production_deploy.sh" "$@"
fi

PREV="${AMERICCO_DEPLOY_PREV:-$(git rev-parse --short HEAD)}"
NEW="$(git rev-parse --short HEAD)"

test -f .env || {
	echo "ERROR: missing .env with SITE_HOST and ACME_EMAIL" >&2
	exit 1
}
set -a
# shellcheck disable=SC1091
. ./.env
set +a
: "${SITE_HOST:?Set SITE_HOST in .env}" "${ACME_EMAIL:?Set ACME_EMAIL in .env}"

echo "=== [2/6] Pre-deploy backup ==="
python3 infra/init_local.py
if "${compose[@]}" ps --status running --services | grep -qx postgres; then
	"${compose[@]}" run --rm --no-deps backup once
else
	echo "Postgres is not running; skipping backup"
fi

echo "=== [3/6] Build images ==="
"${compose[@]}" build

echo "=== [4/6] Migrate, seed, restart ==="
echo "Compose runs Alembic and the insert-only content import before api and web start."
"${compose[@]}" up -d --wait --remove-orphans
"${compose[@]}" ps

echo "=== [5/6] Container health ==="
for service in postgres redis api web caddy retention; do
	if "${compose[@]}" ps --status running --services | grep -qx "$service"; then
		echo "$service running"
	else
		echo "ERROR: $service is not running" >&2
		exit 1
	fi
done

status() {
	curl -sS -o /dev/null -w '%{http_code}' --resolve "$SITE_HOST:443:127.0.0.1" "https://$SITE_HOST$1" || true
}

echo "=== [6/6] HTTPS smoke tests ==="
# The first certificate needs DNS pointing here and can take a minute.
for _ in $(seq 30); do
	[ "$(status /)" = 200 ] && break
	sleep 3
done
for path in / /destinations /our-offices /flights /holidays /contact /packages/pilgrimage /destinations/israel/jerusalem; do
	code="$(status "$path")"
	echo "$path $code"
	[ "$code" = 200 ] || {
		echo "Smoke test failed for $path" >&2
		exit 1
	}
done
for slug in baitul-muqaddas-ziyarat holy-land-pilgrimage holy-land-with-petra; do
	for suffix in "" /brochure; do
		path="/holidays/$slug$suffix"
		code="$(status "$path")"
		echo "$path $code"
		[ "$code" = 200 ] || { echo "Smoke test failed for $path"; exit 1; }
	done
done
code="$(status /foundation)"
echo "/foundation $code"
[ "$code" = 404 ] || {
	echo "/foundation must not be public (got $code)" >&2
	exit 1
}
code="$(status /destinations/maldives)"
echo "/destinations/maldives $code"
[ "$code" = 200 ] || {
	echo "Smoke test failed for /destinations/maldives (got $code)" >&2
	exit 1
}
code="$(curl -sS -o /dev/null -w '%{http_code}' --resolve "www.$SITE_HOST:443:127.0.0.1" "https://www.$SITE_HOST/" || true)"
echo "www $code"
[ "$code" = 301 ] || {
	echo "www.$SITE_HOST must redirect (got $code)" >&2
	exit 1
}

echo "=== Deploy complete ==="
echo "Updated: $PREV -> $NEW"
echo "Live: https://$SITE_HOST"
