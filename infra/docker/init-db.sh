#!/bin/sh
set -eu
export READER="$(cat /run/secrets/reader)"
export MIGRATOR="$(cat /run/secrets/migrator)"
export SEED="$(cat /run/secrets/seed)"
psql -X -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv reader READER
\getenv migrator MIGRATOR
\getenv seed SEED
CREATE ROLE americco_reader LOGIN PASSWORD :'reader';
CREATE ROLE americco_migrator LOGIN PASSWORD :'migrator';
CREATE ROLE americco_seed LOGIN PASSWORD :'seed';
REVOKE ALL ON DATABASE americco FROM PUBLIC;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE americco TO americco_reader, americco_migrator, americco_seed;
GRANT USAGE ON SCHEMA public TO americco_reader, americco_seed;
GRANT USAGE, CREATE ON SCHEMA public TO americco_migrator;
SQL
unset READER MIGRATOR SEED
