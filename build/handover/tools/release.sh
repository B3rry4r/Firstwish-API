#!/bin/bash
# Engine half of a release: upload the API repo to Railway for the api and render-worker services, wait, then check health.
# The website half is one Vercel production deployment made with the Vercel connector (see HANDOVER.md section 6).
#   usage: SCRATCH=<scratch folder> build/handover/tools/release.sh
# Needs the Railway CLI: `npm i --prefix $SCRATCH/rwcli @railway/cli`. The token is injected by the session's proxy
# (RAILWAY_API_TOKEN=proxy-injected is a placeholder, never a real key). Railway's GitHub app cannot read the repo, so a
# git push does NOT deploy: this upload is the only way code reaches Railway. Pre-deploy runs `npm run migrate && npm run seed`.
: "${SCRATCH:?set SCRATCH}"
PROJECT=696a1849-343d-4363-b834-47f1411337a6; ENVIRONMENT=930fc81c-80db-4e16-89f3-20c116377e8c
API_SVC=55bac595-9a2c-41ea-a3a9-221875ccc07a; WORKER_SVC=42730e36-1618-4feb-a878-a2407d9485c6
cd ${API_DIR:-/home/user/Firstwish-API}
ids=""
for svc in $API_SVC $WORKER_SVC; do
  out=$(RAILWAY_API_TOKEN=proxy-injected $SCRATCH/rwcli/node_modules/.bin/railway up --project $PROJECT --environment $ENVIRONMENT --service $svc --detach 2>&1)
  echo "$out" | tail -1; ids="$ids $(echo "$out" | grep -oE 'id=[0-9a-f-]{36}' | cut -d= -f2)"
done
for i in $(seq 1 60); do
  out=""; for d in $ids; do
    s=$(curl -s https://backboard.railway.com/graphql/v2 -H 'Authorization: Bearer proxy-injected' -H 'Content-Type: application/json' \
      -d "{\"query\":\"{ deployment(id: \\\"$d\\\") { status } }\"}" | grep -oE '"status":"[A-Z_]+"'); out="$out $s"; done
  echo "$out"; case "$out" in *BUILDING*|*DEPLOYING*|*INITIALIZING*|*QUEUED*|*WAITING*) sleep 20;; *) break;; esac
done
curl -s https://api-production-693c69f8.up.railway.app/v1/health; echo
