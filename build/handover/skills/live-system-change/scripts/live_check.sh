#!/usr/bin/env bash
# Read-only live check. Run by the lead only, after the server deploy and before the web.
#
#   live_check.sh [-e 200] [-t 10] BASE_URL PATH [PATH ...]
#
# GET only. No body, no credentials, no redirects followed to other hosts.
# Prints one line per path: status, seconds, path. Ends with a count.
# Refuses a path that looks like it moves money or changes state (pay, charge,
# checkout, transfer, withdraw, refund, webhook, verify, settle, login, token).
# Set LIVE_CHECK_ALLOW_WORDS=1 only after reading the route and confirming it
# is a pure read. Agents never run this against a live host; they use stand-ins.
# Exit 0 when every path answered the expected status, 1 otherwise, 2 on refusal.
set -u

EXPECT=200
TIMEOUT=10
while getopts "e:t:h" opt; do
  case "$opt" in
    e) EXPECT="$OPTARG" ;;
    t) TIMEOUT="$OPTARG" ;;
    h) sed -n 2,13p "$0"; exit 0 ;;
    *) exit 2 ;;
  esac
done
shift $((OPTIND - 1))
BASE="${1:-}"
[ -n "$BASE" ] && [ "$#" -ge 2 ] || { echo "usage: live_check.sh [-e 200] [-t 10] BASE_URL PATH..."; exit 2; }
shift
BASE="${BASE%/}"

DENY='pay|charge|checkout|transfer|withdraw|refund|webhook|verify|settle|login|token'
bad=0
total=0
for p in "$@"; do
  case "$p" in /*) ;; *) p="/$p" ;; esac
  if [ "${LIVE_CHECK_ALLOW_WORDS:-0}" != "1" ] && printf '%s' "$p" | grep -Eqi "$DENY"; then
    echo "REFUSED $p (looks like money or state; read the route first)"
    exit 2
  fi
  total=$((total + 1))
  out=$(curl -sS -o /dev/null -X GET --max-time "$TIMEOUT" -A "live-check/1" \
        -w "%{http_code} %{time_total}s" "$BASE$p" 2>&1) || out="ERR ${out}"
  code="${out%% *}"
  echo "$out $p" | cut -c1-160
  [ "$code" = "$EXPECT" ] || bad=$((bad + 1))
done
echo "live_check: $((total - bad)) ok, $bad not $EXPECT"
[ "$bad" -eq 0 ]
