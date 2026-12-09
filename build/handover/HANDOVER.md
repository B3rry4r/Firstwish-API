# Firstwish build: handover (8 Dec 2026, updated late that day: work in flight, see section 2)

Read this first in a new chat. It is the map: what Firstwish is, what is live, how the build is run, the tools, what is next.
The older map (24 Nov) is `HANDOVER-2026-11-24.md`; keep it only for history (the video maker, the first build phases).

Reading order, before spending anything:
1. this file;
2. `PROTOCOL.md` (how chats work together, what every chat must write down);
3. `JOURNAL.md` from the LAST entry upward until the "Single release (2026-12-08)" entry;
4. `../rulings.md` R18 to R27 (the owner's December words) and the END of `../rulings-phase3.md` (the lead's defaults);
5. the owner's skills: load by name if the account has them (`build-orchestration`, `contract-driven-backend`,
   `frontend-surface-build`, `verification-harness`, `qa-audit`, `project-analysis`), else read the copies in `skills/`.

## 1. What this is

Firstwish (Moxn Africa): "wishes" made from photos and words, sealed until a moment, opened on a phone. Styles, a Studio
where creators design styles, a social feed ("Now Showing"), Pro tools for photographers and businesses, emails, payments.

| repo | local path | GitHub | push ONLY this branch |
|---|---|---|---|
| server: NestJS 11, Prisma 6, PostgreSQL 16, Redis + BullMQ | `/home/user/Firstwish-API` | `B3rry4r/Firstwish-API` | `ccr-91b3ed11-fx445c` |
| web: Next.js 16, React 19 | `/home/user/Firstwish-web` | `B3rry4r/Firstwish-web` | `ccr-91b3ed11-fx445c` |

`claude/sleepy-mayer-f0hkb8` is the first chat's old branch: everything on it is already in `ccr-91b3ed11-fx445c`. No pull
requests unless the owner asks. If your session is given a different push branch, create it from `ccr-91b3ed11-fx445c` and
record it at the top of JOURNAL.md (PROTOCOL.md section 2).

## 2. State right now (8 Dec 2026, late: WORK IN FLIGHT, read this whole section)

- LIVE (unchanged since the single release): web https://firstwish.moxnafrica.com (Vercel dpl_BvopTVLyMCpp49CwzcF1eKq2abEK, web
  eb95ceb); server https://api-production-693c69f8.up.railway.app from API 3d75664; render worker live.
- Pushed heads: API = the commit holding this file; web 6710b09 (eb95ceb + CLAUDE.md + CI-green naming; nothing visible).
- GitHub CI: web green. API: lint, types, gates, contracts, migrate, seed green; the FULL SUITE has 11 failures in 3 suites
  (task CI-SUITE below). Read CI with `gh api "repos/B3rry4r/<repo>/actions/runs?head_sha=<sha>"`.

### THE DESIGN REFERENCE (new, and the most important fact in this file)

The designed web app is web commit **71113ca** (16 Nov 2026, the last commit before the screens were wired to the server).
Every screen's STRUCTURE must match that commit unless the owner changed it in words (rulings) since. See it with
`git show 71113ca:<path>`, or build it in a detached worktree (`git worktree add --detach $S/build/wt/design 71113ca`; it runs
on its own device data, no server). If the clone is shallow: `git fetch --unshallow`. A verifier of any screen task compares
THREE ways: design (71113ca), base, branch. Never brief a screen from a sentence; name the design files.

### What went wrong (owner rulings R24 to R27, 8 Dec; the owner is angry, with reason)

1. HOME IS NOT THE DESIGN. The designed Home (/app: tabs For you / Following / Styles, story circles, one wish per screen
   snapping with a social rail, promo cards, end card, desktop aside, overlays; `components/app/feed/{Feed,Stories,Rail,Cards,
   Live,Aside,Player,Gallery}.tsx`) was deleted by wiring task W3 (web 5203eb4, 16 Nov) and replaced by `Home.tsx` (greeting,
   a card, a list, "Your wishes"). QB2 (6 Dec) built on the wrong layout. No check compared screens with the design. Full
   cause: `notes/skills-rework/PLAN.md` section 1.
2. STUDIO TEXT. Raising a text's size on a style (pinboard) makes the heading snap small; letter spacing does nothing. Cause of
   the first: SW-NAMES (web 57c47a8, 7 Dec) added `lib/engine/fit-words.ts`, which writes inline font-size on the same words
   the Studio rig (`components/app/studio/rig.ts` ~380-490) sizes from the creator's setting. Last good: 5ab32be. Letter
   spacing: cause not yet known.
3. Also deleted since the design (the drift audit covers them): `components/wish/WishPlayer.tsx` (W7 46d2b21),
   `components/app/Pay.tsx` (W6 9309ca1); `components/app/maker/Maker.tsx` heavily rewritten (partly owner-asked).

### In flight when this was written (agents die with the chat; their work so far is saved as patches in `wip/`)

| task | tier | branch (local only) | brief | saved so far | what is left |
|---|---|---|---|---|---|
| HOME-RESTORE | T1 | MERGED and CHECKED 9 Dec (merge check `hr` all EXIT 0): API pushed (merge bc95df2); web merged LOCALLY (inside web ccr 6717c7c, not pushed: R23) | `../prompts/HOME-RESTORE.md`, `HOME-RESTORE-R1.md` | `wip/web-ccr-unpushed.patch` (all unpushed web work, apply on web 6710b09) | rides release train 1 |
| STUDIO-TEXT | T1 | `studio-text` web b1d874d (first pass INCOMPLETE: both causes fixed, matrix 35 of 43 styles, 94 failing cells; second pass STUDIO-TEXT-2 RUNNING) | `../prompts/STUDIO-TEXT.md`, `STUDIO-TEXT-2.md`, verifier `V-STUDIO-TEXT.md` | `wip/studio-text-web.patch` | STUDIO-TEXT-2 hand-back (ports 6970-6972, prefix st2); then V-STUDIO-TEXT; merge (TRAIN 2) |
| CI-INT6 | T1 | DONE 9 Dec: on ccr as fd4fc96 (HC2 follows the list's cursor) and 3a989de (erase-late and join4-erase run only their own jobs). Test-only | `../prompts/CI-INT6.md`; JOURNAL 9 Dec | - | read GitHub's full run on the pushed head until GREEN (it gates the release) |
| CI-SUITE | T2 | merged 9 Dec (API 39f3f0e), merge check green, GitHub CI full suite GREEN on 7d52eea | - | - | done |
| ERASE-LATE | T2 | MERGED and pushed (API ccr 8e8d03f, origin aeb9981; verifier: merge; merge check `el` EXIT 0, 85 suites 674 tests) | `../prompts/ERASE-LATE.md`, `V-ERASE-LATE.md`; rulings in JOURNAL 9 Dec; attack specs `notes/erase-late/*.txt` | - | read GitHub CI for aeb9981; goes out with train 1 |
| DESIGN-DRIFT | audit | none | `../prompts/DESIGN-DRIFT.md` | DONE: `notes/design-drift/REPORT.md` (0 HIGH, 2 MED, 7 LOW) | - |
| DRIFT-FIX-1 | T1 | MERGED LOCALLY 9 Dec: web ccr 6717c7c (verifier: merge; web tsc 0; full merge check with the train) | `../prompts/DRIFT-FIX-1.md`, `V-DRIFT-FIX-1.md` | `wip/web-ccr-unpushed.patch` | rides release train 1 |
| DRIFT-FIX-1B | T1 | MERGED LOCALLY 9 Dec: web ccr b444505 (verifier: fix, one medium; round 1 accepted on the lead's diff read and the layout counts) | `../prompts/DRIFT-FIX-1B.md`, verifier `V-DRIFT-FIX-1B.md`; JOURNAL 9 Dec | inside `wip/web-ccr-unpushed.patch` | rides release train 1 |
| DRIFT-FIX-2A | T1 build, T2 verify | `drift-fix-2a` web 7bf8609 + API eb98c8b: VERIFIED (re-check: merge). WAITS for LOCK-ORDER, then merge (ccr must be merged into the branches first: they sit on old bases) | `../prompts/DRIFT-FIX-2A.md`, verifier `V-DRIFT-FIX-2A.md`; rounds in JOURNAL 9 Dec; specs `notes/drift-fix-2a/` | `wip/drift-fix-2a-{web,api}.patch` | after LOCK-ORDER merges: merge 2A, re-run the edit-versus-open race (15 of 20 deadlocked before), mcheck, train 2. OWNER QUESTION open: may a sealed wish change style |
| DRIFT-FIX-2B | T1 | MERGED LOCALLY 9 Dec: web ccr 3b91bec (verifier: fix, one medium; round 1 accepted on the lead's diff read, 30 product lines; check-pro-reveal-frames 29 of 29, red 5 of 29 on the base; API untouched) | `../prompts/DRIFT-FIX-2B.md`, verifier `V-DRIFT-FIX-2B.md`; JOURNAL 9 Dec | inside `wip/web-ccr-unpushed.patch` | rides release train 1 |
| DRIFT-FIX-1C | T0 | MERGED LOCALLY 9 Dec: web ccr 6f4ac86 (one CSS rule, app-feed.css:247-248; accepted on the lead's diff read and picture) | JOURNAL 9 Dec | inside `wip/web-ccr-unpushed.patch` | rides release train 1 |
| DRIFT-FIX-1D | T1 | not started (train 2) | SWEEP.md row "Home player on a phone: the close X sits on bottom-centre WORDS of some styles"; JOURNAL 9 Dec (DRIFT-FIX-1C entry) | - | write the brief: 43 styles x play states in the Home player at 360 and 390 (a matrix like check-played-layout), move each style's bottom-centre words above the X in `.ff-player` on a phone; the X stays. OWNER may choose the other way (X at the top right) |
| DRIFT-FIX-2C | T1 (+ roles) | MERGED 9 Dec in both repos: API merge 638ddb3, web merge 1d699cf (local, not pushed: R23). Merge check `t1a`/`t1b` | `../prompts/DRIFT-FIX-2C.md`, verifier `V-DRIFT-FIX-2C.md`; rounds in JOURNAL 9 Dec | web: inside `wip/web-ccr-unpushed.patch` | rides the next release (DEC-359/360) |
| LOCK-ORDER | T2 | `lock-order` API b2f0ba3 (work branch merged in; 22 product files): fix round 1 of 2 BACK (take-down and staff resend reordered; filter by error code; test-mode statement watch `common/db/lock-watch.ts`; showing decide reordered). VERIFIER RE-CHECK RUNNING (prefix vlo2, ports 6980-6982) | `../prompts/LOCK-ORDER.md`, verifier `V-LOCK-ORDER.md`; verdict, round and re-check text in JOURNAL 9 Dec; the verifier's detector and race specs in `notes/lock-order/` | `wip/lock-order-api.patch` (head b2f0ba3) | verdict merge: merge into ccr, mcheck with the money and wish spec folders, push, read GitHub; then DRIFT-FIX-2A merges on top. Verdict fix: round 2 of 2, then the lead rules |
| CI-R3 | T1 | DONE 9 Dec: merged d592945 + lead follow-up bc452db, pushed (r3 case 7 counts own rows; case 4 accepts 404 or 410; IE2 mixed-case id fixed). Test-only | JOURNAL 9 Dec | - | read GitHub's run on bc452db or newer |
| DRIFT-2 | audit | none | `../prompts/DRIFT-2.md` | parts B+C DONE: `notes/design-drift/REPORT-2BC.md` (9 rebuild items, 4 ledger entries); part A NOT started | A: render admin and seeded screens when a heavy slot frees; the 3 "needs render" rows of REPORT-2BC go with it |
| REGRESSION-SWEEP | audit | not started | (write from R26) | - | for every bundle merged since 6 Dec that touched `lib/engine/**`, `components/styles/**`, `components/engine/**`: check every consumer (played wish, maker preview, Studio canvas and Preview, render page, feed player) |
| Skills rework | lead | - | `notes/skills-rework/PLAN.md` | DONE: `skills/` (12 folders), `skills-packaged/*.skill`, all sent to the owner | install the design-lock gates in the web repo (pin 71113ca, ledger from the rulings, add to `tools/mcheck.sh` and web CI) after the drift rebuilds are cut |

To pick a task up in a new chat: create the branch from the base sha on the patch's first line, `git apply --index --binary
<patch>`, read the brief, spawn a Sonnet builder with "continue from this state" (or start clean from the brief if the patch is
small). Save again any time with `SCRATCH=$S tools/save-wip.sh <task>:<worktree folder>:<api|web>`. Delete a patch once its
branch is merged. Ports in use by these tasks: 6970-6972 (studio-text), 6980-6982 (home-restore), 6984-6986 (drift), 6990-6991.

### Then

ONE release (R23, R24: "fix with immediate effect and deploy"): when HOME-RESTORE, STUDIO-TEXT and CI-SUITE are merged and the
merge check is green: push web, `tools/release.sh`, one Vercel deployment, `tools/livecheck.cjs`, status page v62, journal.
Drift rebuilds found by DESIGN-DRIFT ride the same release if ready, else the next one. The static design gate already ran:
`notes/design-drift/static-gate-71113ca-vs-6710b09.txt` lists 23 routes whose designed components are no longer rendered (/app feed parts;
`app/Pay` on six routes; `pro/vault`; `admin/Wishes`, `admin/b/parts`; `site/LivePoster` on /showing and /styles; `site/WishFrames`;
`app/pick` on sign-in and sign-up). Each is a candidate: owner-change (quote the ruling), regression (rebuild), or undrawn (ledger). The published status page (v61) still says
"everything live". The v62 text is already in `status-page.html` (a "Wrong now" section) but is NOT published: publish it with the release
(one publish, R23), after updating it with the drift list.

## 3. The owner's rules in force (exact words in `../rulings.md`)

- Talk: short, plain words. Every update ends with "This is what you need to settle: ..." (or "nothing to decide").
  Everything that needs the owner goes on the ONE status page: https://claude.ai/artifact/Snnx1819iKQG8ViUb5enmw
  (source `status-page.html` here; republish to the same URL with a label like "v62 ...", never a new page). R19.
- Agents find the bugs, not the owner. The owner's QA team only confirms, once, from `human-confirm.md`. R20.
- "Don't change the design." "I never want to see any bug again." A fix changes only what its finding names. R21.
- ONE release, not a deploy per fix: merge and check each fix locally; push the web branch and deploy only when every open fix
  is merged and checked; then push, one Railway upload (api + worker), one Vercel deploy, one live check, one status page
  update. Keep approval-needing calls (Vercel, Railway, artifact publishes) to a minimum. API pushes to GitHub are fine. R23.
- Every agent runs on Sonnet (`model: "sonnet"` on every spawn). R17.
- Don't ask the owner obvious product questions: decide, record it as "Default (lead), owner may override" at the END of
  `../rulings-phase3.md`, and list it under "Decided for you" on the status page.
- Older rules still in force (R10 to R16): nothing stored in the browser; email only (no SMS/WhatsApp); Resend for email;
  browser dictation only, no audio to AI; copy rules (say "kind", never "forever", "launch", "coming soon", "diaspora", no emojis,
  no dead controls).
- Privacy: never write the owner's email or the test accounts' addresses into a file, commit, picture or report (say
  "test account"). Never print secrets; read Railway and Vercel variables by NAME only. Never type a password. Buy, publish and
  submit nothing on the live site. Builders use stand-in providers only (no real charge, no real email).

## 4. How the build is run

- The lead (you) orchestrates, rules, merges and releases. It writes NO task code; a small merge fix-up is allowed.
- A builder (Sonnet) gets a brief of 25 lines or fewer: `../prompts/fixbatch/BUILDER.md` is the shared builder frame,
  `VERIFIER.md` the verifier frame; per-task briefs live in `../prompts/` (e.g. `G10-PLANNER.md`). Tiers: T0 (lead reads the
  diff), T1, T2 (money and identity: full verifier with money attacks). A SEPARATE verifier checks every T1/T2 task and says
  MERGE or FIX. At most 2 fix rounds (resume the same builder or verifier with SendMessage), then the lead rules. A fix of 30
  lines or fewer may be accepted on the lead's diff read.
- The lead pre-creates each task branch in both repos from `ccr-91b3ed11-fx445c`; agents add worktrees WITHOUT `-b`, ONLY
  under `$S/build/wt/` (`$S` = your session's scratch folder), never inside the repos. Agents never push.
- Local stack per agent: API `scripts/stack.sh up <id> <apiport>` (starts Postgres itself, writes the email outbox to
  `$STACKS_DIR/<id>.outbox.jsonl`), web `next build && next start` on its own port. Give each agent its own ports (66xx/67xx/68xx/69xx
  were used) and `TEST_DB_PREFIX=<id>`. API tests only via `node scripts/test-runner.mjs <specs>` or `npm test` (never bare jest).
- Machine: 4 CPUs, 15 GB. At most about 4 heavy agents (browser/stack/build) at once. Kill only processes you started, by PID;
  an orphan `next-server` may be stopped only when `/proc/PID/cwd` ends in "(deleted)". There is no `ss` command.
- Low findings go to `../prompts/fixbatch/SWEEP.md` (the current list) and `../sweeps/*.md` (older); one sweep agent drains them.
- Write down as you go (PROTOCOL.md section 4): JOURNAL.md line per spawn, hand-back, verdict, merge, release; push the API.

## 5. Hosting and services (names only; values live in Railway and Vercel)

- Railway project "firstwish" `696a1849-343d-4363-b834-47f1411337a6`, environment `930fc81c-80db-4e16-89f3-20c116377e8c`:
  service api `55bac595-9a2c-41ea-a3a9-221875ccc07a` (PROCESS_ROLE=web, pre-deploy `npm run migrate && npm run seed`),
  render-worker `42730e36-1618-4feb-a878-a2407d9485c6` (Chromium + ffmpeg), Postgres, Redis, bucket "photos".
  Railway's GitHub app CANNOT read the repo: a git push does not deploy; code reaches Railway only by `railway up` (`tools/release.sh`).
  Shared variables reach a service only when referenced (`${{shared.X}}`).
- Vercel team `team_tr3q1SVmpXPycUB8rfwMGwe5`, project `prj_fZsDdWOArJjVGbN0GjE6tK0fk7vc` (firstwish-web), domain
  firstwish.moxnafrica.com. API_ORIGIN points at the Railway api; the web proxies `/v1` to it. NEXT_PUBLIC_SITE_URL falls back
  to Vercel's own production address.
- Providers are LIVE with the owner's TEST keys: Paystack (test mode), Resend, Google sign-in, Anthropic, S3-style bucket.
- Test accounts on the live site are the owner's Gmail with "+" tags; sign-in codes may be read with the Gmail connector,
  Firstwish sign-in code emails ONLY. Put addresses only in a spawn prompt, never in a file. Erase test accounts when done.

## 6. Tools (in `tools/`; set `S` to your scratch folder first)

| tool | what |
|---|---|
| `SCRATCH=$S tools/mcheck.sh <tag> [api spec folders]` | the merge check after merging a branch into both clones: api tsc, lint, gates, contracts export and equal, specs; web tsc, gates, lint, test:client, next build (clean worktree). Every line EXIT 0 before you push. Run in background (~15 min). |
| `python3 tools/union-pkg.py package.json` | resolves a `package.json` merge conflict by union (web scripts block; expect 2 "TZ=" occurrences after) |
| `SCRATCH=$S tools/release.sh` | engine half of a release: `railway up` api + worker, waits, prints health. Needs `npm i --prefix $S/rwcli @railway/cli` |
| `SCRATCH=$S tools/save-wip.sh <task>:<worktree>:<api\|web> ...` | saves unfinished agent work (committed or not, new files too) as `wip/<task>-<repo>.patch`; run before any stop and commit it |
| `node tools/livecheck.cjs` | the one live check: main pages at 390 and 1280, status, sideways scroll, console errors |
| `scripts/merge18.sh`, `scripts/webmerge.sh`, `scripts/lead-drive.sh` | older full-suite merge and whole-live-test scripts (paths inside point at an old scratch folder: change them) |

Website half of a release: ONE call of the Vercel connector `create_deployment` with teamId above, `forceNew: "1"`, requestBody
`{name:"firstwish-web", project:"prj_fZsDdWOArJjVGbN0GjE6tK0fk7vc", target:"production", gitSource:{type:"github", org:"B3rry4r",
repo:"Firstwish-web", ref:"ccr-91b3ed11-fx445c", sha:<web head>}}`; then one `get_deployment` to see READY. After a web merge that
touches `lib/`, re-run `WEB_REPO=/home/user/Firstwish-web node scripts/export-seed-data.mjs` in the API and commit `prisma/seed-data/`.

## 7. What is next, in order

1. Finish what is in flight (section 2): HOME-RESTORE, STUDIO-TEXT, CI-SUITE, each with its verifier; DESIGN-DRIFT report
   into `notes/design-drift/`, one rebuild task per HIGH/MED drift; REGRESSION-SWEEP.
2. The skills rework (R25): `notes/skills-rework/PLAN.md`. Once the new `design-lock` gates exist, install them in the web
   repo (pin 71113ca in `.pipeline-ui/design-ref.json`, ledger `design-changes.json` with the owner's own changes since 16 Nov)
   and add them to `tools/mcheck.sh` and web CI, so this class cannot return.
3. ONE release; status page v62; journal; refresh this file.
4. The sweep: open rows in `../prompts/fixbatch/SWEEP.md` and `../sweeps/web.md`, `api.md` (one T1 bundle per repo + verifier).
5. New features, briefs ready (T1, API + web): `../prompts/G10-PLANNER.md`, `G11-PREMIERE.md`, `G12-AI.md` (source list
   `notes/doc-gap/REPORT.md`). Studio "add, delete and reorder scenes" has no brief yet. Check ports, migration stamps and paths
   against today before spawning, and name the design source in every brief.
6. A whole live test of the real web against the real server, then release under R23.

## 8. Only the owner (also in "Needs you" on the status page)

- A Google account for hello@moxnafrica.com with the Firstwish logo as its photo (Gmail then shows the logo on emails).
- In Paystack test mode: one refund and one creator payout (only run against stand-ins so far).
- Later: one Pro card renewal in test mode once Pro billing is used; print and scan one QR card.
- The QA team walks `human-confirm.md` once.
- Open questions with lead defaults standing: see the "Decided for you" section of the status page and the older list in
  `../owner/website-copy-audit-16nov.md`.

## 9. Where everything else is

| what | where |
|---|---|
| The owner's words (R1 to R27) / the lead's rulings (newest at END) | `../rulings.md` / `../rulings-phase3.md` |
| The diary (newest LAST) | `JOURNAL.md` |
| The QA team's one-pass confirmation list | `human-confirm.md` |
| Status page source (artifact Snnx1819iKQG8ViUb5enmw) | `status-page.html` |
| Every brief ever given | `../prompts/` (fix batch: `../prompts/fixbatch/`) |
| Verifier verdicts (older work) | `verdicts/` |
| The 6 Dec section audits, the qa8 full-app sweep result, the doc-gap report (promises vs built) | `notes/audit7/`, `notes/qa8/`, `notes/doc-gap/REPORT.md` |
| Contract registry and decisions | `.pipeline/registry.json`, `.pipeline/declared/`, `.pipeline/env-manifest.json` (API root) |
| Web gates and accepted list | web `scripts/gates/`, `scripts/gates/baseline.json` |
| Seed data exported from the web | API `prisma/seed-data/` (`SOURCE.json` holds the web files' hashes) |
| The owner's skills (copies; updated ones replace these when the rework lands) | `skills/` |
| Unfinished work as patches / why the layout broke and the skills plan | `wip/` / `notes/skills-rework/PLAN.md` |
| The design reference | web commit 71113ca (section 2) |

## 10. Refused by safety checks (never work around; tell the owner)

Editing the web gates' settings; stopping a process group with its folder; some `rm -rf` loops and `git worktree remove` inside
agents; deleting another agent's mail log; reading `~/.claude/remote`, `/run/ccr` or heap snapshots; editing the session's
launcher or hook files. A refused command is reported as NOT RUN, never done another way.
