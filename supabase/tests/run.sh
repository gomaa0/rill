#!/usr/bin/env bash
# Rebuilds a throwaway database called rill_test and runs every check. Set PGHOST/PGUSER as needed.
set -euo pipefail
cd "$(dirname "$0")/.."
dropdb --if-exists rill_test; createdb rill_test
p() { psql -X -q -v ON_ERROR_STOP=1 -d rill_test "$@"; }
p -f tests/stub_supabase.sql
for f in migrations/*.sql; do p -f "$f"; done
p -f seed.sql
p -At -f tests/access_test.sql 2>&1 | grep -v '^$' | sed 's/^psql:[^ ]* NOTICE:  //'
