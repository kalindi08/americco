#!/usr/bin/env bash
# production_deploy.sh — Pull GitHub main, rebuild, and smoke-test the live site.
# Same idea as the ETE Digital and JobsRow VPS scripts.
#
# Push from the laptop first. Then on the VPS:
#   bash /home/komal/projects/americco/scripts/production_deploy.sh
#
# Optional:
#   bash scripts/production_deploy.sh <commit>   deploy or roll back to a commit
#   SKIP_PULL=1 bash scripts/production_deploy.sh   rebuild the current checkout
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REF="${1:-origin/main}"

if [ ! -d "$ROOT/.git" ]; then
	echo "ERROR: $ROOT is not a git checkout." >&2
	exit 1
fi

cd "$ROOT"
PREV="$(git rev-parse --short HEAD)"

if [ "${SKIP_PULL:-0}" = "1" ]; then
	echo "SKIP_PULL=1 — deploying current checkout $PREV"
	exec bash infra/deploy.sh "$PREV"
fi

echo "=== [1/2] Git sync ==="
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
	echo "ERROR: tracked files changed on the server; refusing to deploy" >&2
	exit 1
fi
git fetch --quiet origin
echo "Updated: $PREV -> $(git rev-parse --short "$REF")"

echo "=== [2/2] Build, restart, smoke-test ==="
exec bash infra/deploy.sh "$REF"
