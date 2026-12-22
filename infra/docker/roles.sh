#!/bin/sh
# Adds login roles introduced after the first database start. Safe to run on every start.
set -eu
export PGPASSWORD="$(cat /run/secrets/postgres_admin)"
export INTAKE="$(cat /run/secrets/intake)"
psql -X -q -v ON_ERROR_STOP=1 -h postgres -U postgres -d americco <<'SQL'
\getenv intake INTAKE
SELECT NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'americco_intake') AS missing \gset
\if :missing
CREATE ROLE americco_intake;
\endif
ALTER ROLE americco_intake LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT PASSWORD :'intake';
GRANT CONNECT ON DATABASE americco TO americco_intake;
GRANT USAGE ON SCHEMA public TO americco_intake;
SQL
unset PGPASSWORD INTAKE
