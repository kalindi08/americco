#!/usr/bin/env bash
# Compatibility wrapper. Prefer scripts/production_deploy.sh.
#   bash infra/deploy.sh             deploy origin/main
#   bash infra/deploy.sh <commit>    deploy or roll back to a commit
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
exec bash "$ROOT/scripts/production_deploy.sh" "$@"
