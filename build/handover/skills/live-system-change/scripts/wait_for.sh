#!/usr/bin/env bash
# Wait for CI or a deploy with a shell loop, so no tokens are spent until it ends.
#
#   wait_for.sh -c 'COMMAND' -m 'OK_REGEX' [-f 'FAIL_REGEX'] [-t 1200] [-i 20]
#
# Runs COMMAND every -i seconds and tests the last line of its output.
#   matches OK_REGEX    -> prints "OK after Ns: <line>", exit 0
#   matches FAIL_REGEX  -> prints "FAILED after Ns: <line>", exit 2
#   after -t seconds    -> prints "TIMEOUT after Ns: <line>", exit 1
# Prints exactly one line. Examples:
#   wait_for.sh -c 'gh run view 123 --json conclusion -q .conclusion' -m '^success$' -f '^(failure|cancelled)$'
#   wait_for.sh -c 'curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/health' -m '^200$'
# Start it in the background and read its one line when it finishes. Gate on
# this script's own line, not on a background job's exit code.
set -u
CMD="" OK="" FAIL="" T=1200 I=20
while getopts "c:m:f:t:i:h" opt; do
  case "$opt" in
    c) CMD="$OPTARG" ;;
    m) OK="$OPTARG" ;;
    f) FAIL="$OPTARG" ;;
    t) T="$OPTARG" ;;
    i) I="$OPTARG" ;;
    h) sed -n 2,15p "$0"; exit 0 ;;
    *) exit 2 ;;
  esac
done
[ -n "$CMD" ] && [ -n "$OK" ] || { echo "usage: wait_for.sh -c CMD -m OK_REGEX [-f FAIL_REGEX] [-t 1200] [-i 20]"; exit 2; }

start=$(date +%s)
last=""
while :; do
  last=$(bash -c "$CMD" 2>&1 | tail -n 1 | cut -c1-160)
  now=$(( $(date +%s) - start ))
  if printf '%s' "$last" | grep -Eq "$OK"; then echo "OK after ${now}s: $last"; exit 0; fi
  if [ -n "$FAIL" ] && printf '%s' "$last" | grep -Eq "$FAIL"; then echo "FAILED after ${now}s: $last"; exit 2; fi
  if [ "$now" -ge "$T" ]; then echo "TIMEOUT after ${now}s: $last"; exit 1; fi
  sleep "$I"
done
