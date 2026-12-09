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

## 2. State right now (9 Dec 2026, midday: RELEASE TRAIN 1 IS LIVE; train 2 in work)

- LIVE since 9 Dec (release train 1): web https://firstwish.moxnafrica.com (Vercel dpl_BQecHQGK2tWe5Urv5qpP4WepmyuD, web
  6f4ac86); server https://api-production-693c69f8.up.railway.app and the render worker from the API tree at 993ff61
  (product = 63dea60 + test-only commits). It carried: HOME-RESTORE, DRIFT-FIX-1, 1B, 1C, 2B, 2C (web), ERASE-LATE and the
  2C server reads (API). No migration, no seed change. Live check green; status page v62 published.
- Pushed heads: API = the commit holding this file; web 6f4ac86 (= live; nothing unpushed).
- GitHub CI: web green. API: full suite green on 63dea60 and d889474; two flaky specs fixed in CI-R3 (bc452db); read the newest
  run with `gh api "repos/B3rry4r/<repo>/actions/runs?head_sha=<sha>"`.
- TRAIN 2 (the next single release): LOCK-ORDER (verifier says MERGE: merge it), then DRIFT-FIX-2A on top, STUDIO-TEXT (third
  pass needed), DRIFT-FIX-1D (Home player X over style words), REGRESSION-SWEEP, DRIFT-2 part A, the design-lock gate.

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
| HOME-RESTORE | T1 | LIVE 9 Dec (train 1) | `../prompts/HOME-RESTORE.md`, `HOME-RESTORE-R1.md` | - | owner retest |
| STUDIO-TEXT | T1 | web, all local: `studio-text` 381fe7c (Runway and Invitation fixed; the work branch merged in; script fixes; B4b RUNNING on it, prefix st3b, ports 6950-6952); `studio-text-b3` (the rig: B3 RUNNING, prefix st3, ports 6970-6972); `studio-text-b5` d204e75 (played-wish letter spacing: B5 DONE, read by the lead, waits for the merge); `studio-text-3` (two script commits, already cherry-picked) | `../prompts/STUDIO-TEXT-3.md` (diagnosis, done), `STUDIO-TEXT-3-B12.md` (done), `-B4.md` (done; B4b = the journal entry of 9 Dec night), `-B3.md`, `-B5.md` | `wip/studio-text-web.patch`, `wip/studio-text-b3-web.patch`, `wip/studio-text-b5-web.patch`; causes `notes/studio-text-3/CAUSES.md` | OPEN: (1) B4b: why check-end-card fails for Gele at 1440 as a visitor on the merged head and not on either parent (must be explained before any merge); the played-wish ratio cell (played ratio = editor ratio within 3%). (2) B3: rig.ts: the hold (Constellation, Mosaic, Owambe), Gold Card Preview, Lullaby base, the Preview "no element" cells (Cap Toss, Midnight, Milestone, The Question), and C12 the made draft's chapter titles at 28px for 70px (rig.ts inFrame ~413-428, from QF4). (3) B5 is back: Cinema, Aso-ebi and The Question letter spacing fixed in the played wish (helper lib/engine/creator-track.ts); Reel's played wish is never dressed and the cause is in the rig or made/StudioHost.tsx: given to B3 (C10); two played size cells unexplained (Cinema 147.6 for 176.0, The Question 64.8 for 72.0). THEN: merge b3 and b5 into studio-text, ONE full matrix on all 43 styles + CHECK_MADE=1 at 390 (and 1280 for changed styles) at 0 FAIL, check-studio-held, -title, -reload, -bars, -positions, -canvas, check-end-card and check-played-layout against the base; V-STUDIO-TEXT (a fresh agent); squash-merge into the work branch. |
| CI-INT6 | T1 | DONE 9 Dec: on ccr as fd4fc96 (HC2 follows the list's cursor) and 3a989de (erase-late and join4-erase run only their own jobs). Test-only | `../prompts/CI-INT6.md`; JOURNAL 9 Dec | - | read GitHub's full run on the pushed head until GREEN (it gates the release) |
| CI-SUITE | T2 | merged 9 Dec (API 39f3f0e), merge check green, GitHub CI full suite GREEN on 7d52eea | - | - | done |
| ERASE-LATE | T2 | LIVE 9 Dec (train 1) | `../prompts/ERASE-LATE.md`, `V-ERASE-LATE.md`; rulings in JOURNAL 9 Dec; attack specs `notes/erase-late/*.txt` | - | - |
| DESIGN-DRIFT | audit | none | `../prompts/DESIGN-DRIFT.md` | DONE: `notes/design-drift/REPORT.md` (0 HIGH, 2 MED, 7 LOW) | - |
| DRIFT-FIX-1 | T1 | LIVE 9 Dec (train 1) | `../prompts/DRIFT-FIX-1.md`, `V-DRIFT-FIX-1.md` | - | owner retest |
| DRIFT-FIX-1B | T1 | LIVE 9 Dec (train 1) | `../prompts/DRIFT-FIX-1B.md`, verifier `V-DRIFT-FIX-1B.md`; JOURNAL 9 Dec | - | owner retest |
| DRIFT-FIX-2A | T1 build, T2 verify | MERGED 9 Dec (squash): API 9b177ab, web ee256db (web local, unpushed until the release) | `../prompts/DRIFT-FIX-2A.md` | in the work branches; web part inside `wip/web-ccr-unpushed.patch` | Nothing to build. Verifier fourth pass: MERGE, no finding; the photo limit and paid clips are enforced on the server (facts in the journal). Rides train 2. Owner question open: may a sealed wish change its style. |
| DRIFT-FIX-2B | T1 | LIVE 9 Dec (train 1) | `../prompts/DRIFT-FIX-2B.md`, verifier `V-DRIFT-FIX-2B.md`; JOURNAL 9 Dec | - | owner retest |
| DRIFT-FIX-1C | T0 | LIVE 9 Dec (train 1) | JOURNAL 9 Dec | - | owner retest |
| DRIFT-FIX-1D | T1 | `drift-fix-1d` web 759a880 (from ac53581) | `../prompts/DRIFT-FIX-1D.md` if present, else the journal entries of 9 Dec | `wip/drift-fix-1d-web.patch` | Fix round 1 RUNNING (the 1B/1C builder; prefix df1d, ports 6940-6942). The X is at the top right and the check exists, but the builder drew the wish below a 66px black band and moved "Tap to open" to the top: both refused by the lead (no band: the wish fills the player, styles clear the X by the wish link's `--fe-menu-clear` / `--fe-drop`; the pill sits where the wish link has it). Then V-DRIFT-FIX-1D by the sweep part B agent (its own 43-style walker; menu clearance values in the Studio canvas and maker preview; "Tap to open" counts on embedded hosts; whether Mixtape and Tinsel open on a repo-seeded stack). Train 2. |
| DRIFT-FIX-2C | T1 (+ roles) | LIVE 9 Dec (train 1; DEC-359/360) | `../prompts/DRIFT-FIX-2C.md`, verifier `V-DRIFT-FIX-2C.md`; rounds in JOURNAL 9 Dec | - | owner retest |
| LOCK-ORDER | T2 | MERGED 9 Dec: API merge 5502146 + contracts stamp 9875910 (web copy ac53581, local). Verified (re-check: merge). Merge check `lo2` | `../prompts/LOCK-ORDER.md`, verifier `V-LOCK-ORDER.md`; JOURNAL 9 Dec; `notes/lock-order/` | - | read GitHub's full run on the pushed head; goes out with train 2 |
| CI-R3 | T1 | DONE 9 Dec: merged d592945 + lead follow-up bc452db, pushed (r3 case 7 counts own rows; case 4 accepts 404 or 410; IE2 mixed-case id fixed). Test-only | JOURNAL 9 Dec | - | read GitHub's run on bc452db or newer |
| DRIFT-2 | audit | none | `../prompts/DRIFT-2.md` | DONE 9 Dec: parts B+C `notes/design-drift/REPORT-2BC.md`, part A `notes/design-drift/REPORT-2A.md` (60 screen states, 23 admin routes: 3 regressions, 1 ledger entry) | Nothing to audit. The parts it could not render (list at the end of REPORT-2A) go to the whole live test. Paste the ledger entry when the design-lock gate is wired. |
| DRIFT-FIX-3 | T1 build, T2 verify (part 1) | MERGED 9 Dec (squash): API 1f671b1, web f59b4f9 (web local, unpushed until the release) | `../prompts/DRIFT-FIX-3.md`, verifier `V-DRIFT-FIX-3.md` | in the work branches; web part inside `wip/web-ccr-unpushed.patch`; verifier attack scripts `notes/drift-fix-3/` | Nothing to build. Rides train 2. Left on the tidy-up list: the Support role and the Payments section (table, routes and design disagree), dead link of wish rows with no number, empty-chip wording, counts query cost. |
| REGRESSION-SWEEP | audit | none (findings only) | part A `../prompts/REGRESSION-SWEEP.md` DONE 9 Dec; part B `../prompts/REGRESSION-SWEEP-B.md` DONE 9 Dec | `notes/regression-sweep/REPORT-A.md` (4 findings: menu clearance on embedded hosts -> in DRIFT-FIX-1D; "Tap to open" on embedded hosts -> measure, then cut; section spacing changed by QF3 -> DRIFT-2; made-wish chapter titles 28px in the Studio -> STUDIO-TEXT) and `REPORT-B.md` (Home close X on six open buttons -> DRIFT-FIX-1D). Rows in `../prompts/fixbatch/SWEEP.md`. |
| SECTION-PAD | T1 | `section-pad` web (from f59b4f9; local) | `../prompts/SECTION-PAD.md` | - | RUNNING since 9 Dec (prefix sp, ports 6960-6962). QF3 made the space between sections smaller on every page on 6 Dec with no ruling; put the design value back (styles/cinema.css:44) and compare the parts built since. Train 2. |
| Skills rework | lead | - | `notes/skills-rework/PLAN.md` | DONE: `skills/` (12 folders), `skills-packaged/*.skill`, all sent to the owner | install the design-lock gates in the web repo (pin 71113ca, ledger from the rulings, add to `tools/mcheck.sh` and web CI) after the drift rebuilds are cut |

To pick a task up in a new chat: create the branch from the base sha on the patch's first line, `git apply --index --binary
<patch>`, read the brief, spawn a Sonnet builder with "continue from this state" (or start clean from the brief if the patch is
small). Save again any time with `SCRATCH=$S tools/save-wip.sh <task>:<worktree folder>:<api|web>`. Delete a patch once its
branch is merged. Ports in use by these tasks: 6970-6972 (studio-text), 6980-6982 (home-restore), 6984-6986 (drift), 6990-6991.

### Then

Release train 1 went out on 9 Dec (see the top of this section). The next release is ONE release again (R23): when every train 2
task above is merged and the merge check is green: push web, `tools/release.sh`, one Vercel deployment, watch the live site for
the switch (the chunk list of /w/house-status changes; do not poll Vercel), `tools/livecheck.cjs`, status page v63, journal.
The static design gate's first run is in `notes/design-drift/static-gate-71113ca-vs-6710b09.txt` (23 routes whose designed
components were no longer rendered at 6710b09; Home and the items of DRIFT-FIX-1/2 are now rebuilt; DRIFT-2 part A covers the rest).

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
3. ONE release (train 1 went out 9 Dec; train 2 is the next one); status page; journal; refresh this file.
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
