#!/bin/sh
# Nightly PostgreSQL dumps kept for 14 days on the server. `backup.sh once` takes one dump and exits.
set -eu
umask 077
PGPASSWORD="$(cat /run/secrets/postgres_admin)"
export PGPASSWORD

dump() {
	stamp="$(date -u +%Y%m%dT%H%M%SZ)"
	target="/backups/americco-$stamp.dump"
	pg_dump -h postgres -U postgres -d americco --format=custom --file="$target.partial"
	mv "$target.partial" "$target"
	find /backups -name 'americco-*.dump' -mtime +14 -delete
	echo "backup written: $(basename "$target")"
}

if [ "${1:-}" = "once" ]; then
	dump
	exit 0
fi
while true; do
	dump || echo "backup failed" >&2
	sleep 86400
done
