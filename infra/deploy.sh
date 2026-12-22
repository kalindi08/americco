#!/usr/bin/env bash
# Run on the server as the deploy user from the repository root. See docs/DEPLOY.md.
#   bash infra/deploy.sh             deploy origin/main
#   bash infra/deploy.sh <commit>    deploy or roll back to a commit
set -euo pipefail

ref="${1:-origin/main}"
compose=(docker compose -f compose.prod.yaml)

test -f .env || { echo "Missing .env with SITE_HOST and ACME_EMAIL" >&2; exit 1; }
set -a
# shellcheck disable=SC1091
. ./.env
set +a
: "${SITE_HOST:?Set SITE_HOST in .env}" "${ACME_EMAIL:?Set ACME_EMAIL in .env}"

if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
	echo "Tracked files changed on the server; refusing to deploy" >&2
	exit 1
fi
git fetch --quiet origin
git checkout --quiet --detach "$ref"
echo "Deploying $(git log -1 --format='%h %s')"

python3 infra/init_local.py

if "${compose[@]}" ps --status running --services | grep -qx postgres; then
	"${compose[@]}" run --rm --no-deps backup once
fi

"${compose[@]}" build
"${compose[@]}" up -d --wait --remove-orphans

status() {
	curl -sS -o /dev/null -w '%{http_code}' --resolve "$SITE_HOST:443:127.0.0.1" "https://$SITE_HOST$1" || true
}
# The first certificate needs DNS pointing here and can take a minute.
for _ in $(seq 30); do
	[ "$(status /)" = 200 ] && break
	sleep 3
done
for path in / /destinations /our-offices /flights; do
	code="$(status "$path")"
	echo "$path $code"
	[ "$code" = 200 ] || { echo "Smoke test failed for $path" >&2; exit 1; }
done
code="$(status /foundation)"
[ "$code" = 404 ] || { echo "/foundation must not be public (got $code)" >&2; exit 1; }
code="$(curl -sS -o /dev/null -w '%{http_code}' --resolve "www.$SITE_HOST:443:127.0.0.1" "https://www.$SITE_HOST/" || true)"
[ "$code" = 301 ] || { echo "www.$SITE_HOST must redirect (got $code)" >&2; exit 1; }
echo "Deployed $(git rev-parse --short HEAD) to https://$SITE_HOST"
