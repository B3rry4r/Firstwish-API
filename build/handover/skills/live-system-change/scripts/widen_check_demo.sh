#!/usr/bin/env bash
# Runnable proof of the worked example in references/migrations.md:
# widen two CHECK constraints on live-shaped rows, then roll back safely.
#
#   widen_check_demo.sh [--admin-url postgresql://user:pass@host:5432/postgres] [--dir DIR]
#
# Creates a throw-away database named lsc_demo_test_<pid>, runs the SQL files in
# assets/examples/widen_check (or --dir), prints one PASS/FAIL line per check,
# then drops the database. Needs psql and a local Postgres you may create
# databases in. Use it as a model: copy the five files, swap in your table,
# your old rows and your new rules, and keep the same twelve checks.
# Exit 0 when every check passes.
set -u
HERE="$(cd "$(dirname "$0")/.." && pwd)"
DIR="$HERE/assets/examples/widen_check"
ADMIN="${LSC_ADMIN_URL:-postgresql://postgres:postgres@localhost:5432/postgres}"
while [ $# -gt 0 ]; do
  case "$1" in
    --admin-url) ADMIN="$2"; shift 2 ;;
    --dir) DIR="$2"; shift 2 ;;
    -h|--help) sed -n 2,13p "$0"; exit 0 ;;
    *) echo "unknown option $1"; exit 2 ;;
  esac
done
command -v psql >/dev/null || { echo "psql not found"; exit 2; }
DB="lsc_demo_test_$$"
URL="${ADMIN%/*}/$DB"
P() { psql -X -q -v ON_ERROR_STOP=1 "$URL" "$@" 2>&1; }
Q() { psql -X -q -t -A -v ON_ERROR_STOP=1 "$URL" -c "$1" 2>&1; }
pass=0; fail=0
ok()   { pass=$((pass + 1)); echo "PASS $1"; }
bad()  { fail=$((fail + 1)); echo "FAIL $1"; }
# expect_fail LABEL SQL: the statement must be refused by the database.
expect_fail() {
  local out; out=$(P -c "$2")
  case "$out" in
    *"violates check constraint"*) ok "$1" ;;
    "") bad "$1 (was accepted)" ;;
    *) bad "$1 (refused for another reason: $(echo "$out" | head -n 1 | cut -c1-80))" ;;
  esac
}
expect_ok()   { if P -c "$2" >/dev/null; then ok "$1"; else bad "$1 (was refused)"; fi; }

psql -X -q "$ADMIN" -c "CREATE DATABASE \"$DB\"" >/dev/null 2>&1 || { echo "cannot create $DB on $ADMIN"; exit 2; }
trap 'psql -X -q "$ADMIN" -c "DROP DATABASE IF EXISTS \"$DB\"" >/dev/null 2>&1' EXIT

HASH="md5(concat_ws('|', id, email, status, \"amountKobo\", \"paidKobo\", \"paidAt\", \"txId\"))"
P -f "$DIR/00_old_schema.sql" -f "$DIR/01_live_rows.sql" >/dev/null || { echo "setup failed"; exit 2; }
OLD_DEFS=$(Q "SELECT string_agg(conname || ':' || pg_get_constraintdef(oid), ' ' ORDER BY conname) FROM pg_constraint WHERE conrelid = '\"Signup\"'::regclass")
BEFORE=$(Q "SELECT string_agg($HASH, ',' ORDER BY id) FROM \"Signup\"")

# 1 the migration applies in one transaction
if P -1 -f "$DIR/02a_widen.sql" -f "$DIR/02b_seed.sql" >/dev/null; then ok "1 migration applies cleanly on live-shaped rows"; else bad "1 migration failed"; fi
# 2 every old row is unchanged, and the new column is NULL on all of them
[ "$(Q "SELECT string_agg($HASH, ',' ORDER BY id) FROM \"Signup\"")" = "$BEFORE" ] && ok "2 every old row byte-identical" || bad "2 an old row changed"
[ "$(Q "SELECT count(*) FROM \"Signup\" WHERE \"refCode\" IS NOT NULL")" = "0" ] && ok "3 new column is NULL on every old row" || bad "3 old rows got a code"
# 4 the seed exists once, and a second run changes nothing
P -f "$DIR/02b_seed.sql" >/dev/null
[ "$(Q "SELECT count(*) FROM \"RefCode\" WHERE code = 'LAUNCH1'")" = "1" ] && ok "4 seed present once after a second run" || bad "4 seed missing or doubled"
# 5 to 6 the widened checks still refuse, for rows without a code, what they refused before
expect_fail "5 amount 0 without a code is still refused" "INSERT INTO \"Signup\"(id,email,\"amountKobo\") VALUES ('n1','n1@example.test',0)"
expect_fail "6 paid without a tx id, no code, is still refused" "INSERT INTO \"Signup\"(id,email,status,\"amountKobo\",\"paidKobo\",\"paidAt\") VALUES ('n2','n2@example.test','paid',200000,200000,now())"
# 7 the new, intended rows are allowed only with a code
expect_ok "7 a free coded paid row is accepted" "INSERT INTO \"Signup\"(id,email,status,\"amountKobo\",\"paidKobo\",\"paidAt\",\"refCode\") VALUES ('n3','n3@example.test','paid',0,0,now(),'LAUNCH1')"
# 8 rollback refuses while the free row exists, and changes nothing
if P -1 -f "$DIR/03_rollback.sql" >/dev/null; then bad "8 rollback ran while a free row existed"; else
  [ "$(Q "SELECT count(*) FROM information_schema.columns WHERE table_name='Signup' AND column_name='refCode'")" = "1" ] \
    && ok "8 rollback refuses while it would lose data, nothing changed" || bad "8 rollback refused but changed something"; fi
# 9 once the free row is settled, rollback restores the old rules exactly
RC_BEFORE=$(Q "SELECT count(*) || ':' || string_agg(md5(r::text), ',' ORDER BY code) FROM \"RefCode\" r")
P -c "DELETE FROM \"Signup\" WHERE id = 'n3'" >/dev/null
P -c "UPDATE \"Signup\" SET \"refCode\" = 'LAUNCH1' WHERE id = 's1'" >/dev/null
if P -1 -f "$DIR/03_rollback.sql" >/dev/null; then
  NEW_DEFS=$(Q "SELECT string_agg(conname || ':' || pg_get_constraintdef(oid), ' ' ORDER BY conname) FROM pg_constraint WHERE conrelid = '\"Signup\"'::regclass")
  [ "$NEW_DEFS" = "$OLD_DEFS" ] && ok "9 rollback restores the old constraints exactly" || bad "9 constraints differ after rollback"
else bad "9 rollback failed"; fi
# 10 attribution was copied out before the column dropped
[ "$(Q "SELECT count(*) FROM \"Signup_refCode_backup\"")" = "1" ] && ok "10 attribution copied out before the column dropped" || bad "10 attribution lost"
# 11 the code table was copied out whole before it was dropped: same rows, same count, and not an empty copy
RC_AFTER=$(Q "SELECT count(*) || ':' || string_agg(md5(r::text), ',' ORDER BY code) FROM \"RefCode_backup\" r")
[ -n "$RC_BEFORE" ] && [ "${RC_BEFORE%%:*}" -ge 1 ] 2>/dev/null && [ "$RC_AFTER" = "$RC_BEFORE" ] \
  && ok "11 code table copy holds every row (${RC_BEFORE%%:*} rows, same hashes)" || bad "11 code table copy differs from the table ($RC_BEFORE vs $RC_AFTER)"
# 12 the migration can be applied again
P -1 -f "$DIR/02a_widen.sql" -f "$DIR/02b_seed.sql" >/dev/null && ok "12 rolls forward again after a rollback" || bad "12 re-apply failed"

echo "widen_check_demo: $pass pass, $fail fail"
[ "$fail" -eq 0 ]
