#!/bin/bash
# The lead's merge check, run after merging a task branch into ccr-91b3ed11-fx445c in BOTH local clones.
#   usage: SCRATCH=<your scratch folder> build/handover/tools/mcheck.sh <tag> [api spec folders...]
#   e.g.   SCRATCH=$S build/handover/tools/mcheck.sh g10 src/modules/weddings src/modules/wishes
# Prints one "<step> EXIT n" line per step and DONE; the full logs are $SCRATCH/mc-<tag>-*.log.
# Every step must say EXIT 0 before you push. Run it in the background (next build takes ~5 minutes).
# API lint and web gates were added on 8 Dec: GitHub CI runs both, and without them here CI went red unnoticed.
# 9 Dec: the always-run specs in tools/invariants.txt run on every merge; API_ONLY=1 skips the web steps for an API-only merge.
T=$1; shift
: "${SCRATCH:?set SCRATCH to your scratch folder}"
API=${API_DIR:-/home/user/Firstwish-API}; WEB=${WEB_DIR:-/home/user/Firstwish-web}
L=$SCRATCH/mc-$T; W=$SCRATCH/build/wt/lead$T-web; mkdir -p $SCRATCH/build/wt
( cd $API
  npx tsc --noEmit -p tsconfig.json >$L-tsc.log 2>&1; echo "api tsc EXIT $?"
  npm run lint >$L-lint.log 2>&1; echo "api lint EXIT $?"
  bash scripts/gates.sh >$L-gates.log 2>&1; echo "api gates EXIT $?"
  npm run contracts:export >$L-cx.log 2>&1; echo "contracts:export EXIT $?"
  diff -q contracts/firstwish-contracts.d.ts $WEB/lib/contracts/firstwish-contracts.d.ts >/dev/null 2>&1; echo "contracts equal EXIT $?"
  git status --porcelain | head -5
  # 9 Dec: a container restart stops Postgres and Redis; the spec step then fails in one second with "Connection refused". Say so plainly.
  pg_isready -q -h 127.0.0.1 -p 5432 || echo "POSTGRES IS DOWN (a restart stops it): run scripts/stack.sh up lead 6900 once, then scripts/stack.sh down lead, and run this check again"
  INV=$(grep -v '^#' "$API/build/handover/tools/invariants.txt" | grep . | tr '\n' ' ')
  TEST_DB_PREFIX=lead$T node scripts/test-runner.mjs $INV "$@" >$L-test.log 2>&1; echo "api specs (always-run list + $# given) EXIT $?"; grep -E "^Tests:" $L-test.log
  if [ "${API_ONLY:-0}" = 1 ]; then echo "web steps SKIPPED (API_ONLY=1: use only when the merge touched no web file and no contract)"; echo DONE; exit 0; fi
  git -C $WEB worktree add --detach $W HEAD >/dev/null 2>&1; cp -al $WEB/node_modules $W/node_modules
  cd $W
  npx tsc --noEmit >$L-wtsc.log 2>&1; echo "web tsc EXIT $?"
  python3 scripts/gates/run.py >$L-wgates.log 2>&1; echo "web gates EXIT $?"
  npm run lint >$L-wlint.log 2>&1; echo "web lint EXIT $?"
  npm run test:client >$L-tc.log 2>&1; echo "test:client EXIT $?"
  npx next build >$L-build.log 2>&1; echo "build EXIT $?"
  cd /; git -C $WEB worktree remove --force $W
  echo DONE ) > $L.log 2>&1
cat $L.log
