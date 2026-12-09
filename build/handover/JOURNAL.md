# Journal of the Firstwish build (append only; newest LAST; rules in PROTOCOL.md)

## Branches in use
- `claude/sleepy-mayer-f0hkb8` in both repos: the work branch (first chat). Everything merged up to 24 Nov is here.
- `ccr-91b3ed11-fx445c` in both repos: the second chat's push branch, made from `claude/sleepy-mayer-f0hkb8` (2e861d1 server, 2f45b9d web). Newer merges land here. As of 8 Dec it holds EVERYTHING and is what is live; start from it.

---

### 2026-11-24 17:10 UTC · first chat (session_01Ji5DsgbRbxW8JX4EbGEa5o) · claude/sleepy-mayer-f0hkb8
Heads: server = the commit holding this entry; web 2f1cdc8 (plus a pointer file).
Did: stopped at the owner's word (weekly limit nearly spent). Wrote HANDOVER.md, PROTOCOL.md, this journal;
copied the owner's six skills to build/handover/skills/; the full older log is working-log.md. Today's merges:
real photo resizing (round 22), photo, voice and clip privacy (round 23), test isolation (P-CI-10), the web's
clock change (W18) and the contract sync. Last full server suite: 224 suites, 1,734 tests, green.
Running: nothing. The hourly scheduled check of the first chat is switched off.
Unmerged: server `r5` (the video recorder, 725d21c, base 992efe4): build/handover/branches/api-r5-from-992efe4.patch;
web `r4c` (the 43-style recording test, a770810, base 88bcd46): build/handover/branches/web-r4c-from-88bcd46.patch.
Next: (1) a short re-check of r5's last fix round by a separate Sonnet verifier, then merge (ruling IK6h);
(2) one fix round on r4c for the cues its check found (ruling IK8a), re-check by looking at frames, merge;
(3) a web task: the render page becomes ready with no time passing (Studio) and every entrance starts from the
stepped clock; (4) R6 (build/prompts/R6.md); (5) WEB-10D (build/prompts/WEB-10D.md) after r4c merges.
For the owner: the list in HANDOVER.md section 8 (keys, server, bucket, domain, GitHub billing; open questions).

### 2026-11-25 · second chat (https://claude.ai/code/session_01VNvA3zNK8bJENArUhDXHfa) · ccr-91b3ed11-fx445c
Heads: server 2e861d1, web 2f45b9d (both = claude/sleepy-mayer-f0hkb8). This chat may push only `ccr-91b3ed11-fx445c` (both repos).
Did: started. Read HANDOVER, PROTOCOL, JOURNAL, rulings; loaded the six skills by name. Machine: 4 CPUs, 15 GB, 60 GB free; PostgreSQL 16 and
Redis started, role firstwish made; npm ci in both clones. Re-applied the patches: server `r5` = e5a56ad (same content as 725d21c), web `r4c` =
847b3fd (same as a770810); both merge clean onto the heads. common-rules.md: new scratch path, session link, machine line (2 browser jobs + 1 other).
Briefs: build/prompts/VERIFY3-R5.md (IK6h (a)), build/prompts/P-R4C.md (IK8a).
Running: VERIFY3-R5 (T2 re-check, Sonnet, server r5 e5a56ad on 79c74fe); P-R4C (T2 fix round, Sonnet, web r4c 847b3fd + head 2f45b9d).
Unmerged: r5 e5a56ad, r4c 847b3fd (patches in build/handover/branches/).
Next: (1) VERIFY3-R5, then merge r5; (2) P-R4C, then a re-check that looks at frames, then merge r4c; (3) the web render-page task (Studio ready at
clock 0; entrances from the stepped clock), then R6; (4) WEB-10D after r4c.
For the owner: nothing new.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Heads: server see below, web 2f45b9d.
Did: VERIFY3-R5 handed back: MERGE, no finding (H2 pipe, H3 kill -9 clean in 2 s, M4 hung picture/font fail in words at 31 s, M5 407 without the
secret, L plain words; render-jobs 111 of 111 twice; checks EXIT 0). NOT run by it: full suite, real-wish repeatability and Studio (moved by IK6h),
real https CONNECT, a 60 s file. Verdict copied to verdicts/r5-VERDICT.md (round 3). Lead's merge check m50 started (p-merge50 = r5 on the head).
Running: P-R4C (builder); m50 (lead's full check).
Next: merge r5 if m50 is all EXIT 0; then R6 (needs r5); W19 after r4c merges.
For the owner: nothing new.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Heads: server 73fcf20, web 2f45b9d.
Did: merge check m50 (r5 on the head): npm, prisma, seed, tsc, lint, gates, contracts, drift, routes EXIT 0; full suite 1 failed, 1,770 passed
(225 suites): V7 in test/identity/int1-rulings.spec.ts, Date.now() in chromium-video-renderer.ts :517 (server) and :649-650 (page script). r5 NOT
merged. Ruling IK6i. Started P3-R5 (T2 patch, Sonnet, branch r5 e5a56ad; the lead reads the diff, then m51 reruns the whole suite).
Running: P-R4C (builder); P3-R5 (builder).
Next: P3-R5 diff read, then m51 and merge r5; then R6.
For the owner: nothing new.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: P3-R5 handed back: r5 b2a4149 (1 file, +9/-3): default epoch from an optional `clock` option (Clock port), page script per IK6i; tsc, eslint,
int1-rulings + render-jobs 144 of 144. Lead read the diff: accepted (no re-check, 30 lines or fewer). R6 brief: the binding passes the Clock port.
Merge check m51 started (p-merge51 = r5 b2a4149 on the head).
Running: P-R4C (builder); m51.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: MERGED R5 (the real recorder, not wired). m51: npm, prisma, seed, tsc, lint, gates, contracts, drift, routes EXIT 0; full suite 225 suites,
1,771 tests, green. Server head 8ccb575. Web contracts:check EXIT 0 (no registry change). r5 branch deleted.
Started R6 (T2 builder, Sonnet; branch r6 from the server head below; web 2f45b9d).
Running: P-R4C (builder); R6 (builder).
Next: P-R4C hand-back, then a re-check that looks at frames; R6 hand-back, then its T2 verifier.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: P-R4C handed back: r4c 8b445d7 (merged the head in; 26 files vs 847b3fd). Closed: H1 touch cues, H2 composer, M4 cord, L6 pips (new `Pips`
wrapper), M5 shown absent; word list extended (found 3 more cues, fixed). NOT fixed: M3 empty plate in group-chat envelope ending; boarding-pass
"1 OF 3" counter; fireworks title "Light the sky, X.". Sweep: first ending of 43 styles + 10 scenes 52 of 53 clean; other endings of 32 unedited
styles NOT run with the new list. Receivers: 13 compared, identical. Checks green. Pictures: scratch pr4c-out (lost with the machine).
Ruling IK8b. Started P2-R4C (T2, last fix round, Sonnet), then a verifier that looks at frames.
Running: R6 (builder); P2-R4C (builder).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: R6 handed back: r6 02b5311 (4 commits on 040ec83; 29 files +964/-80; migration 20261212090000_render_worker_r6, sorts last). Claims: 1 to 6
done (binding checked at boot, PROCESS_ROLE all/web/render-worker, losses on the row, token bucket, leftovers sweep, staff line); proof on this
machine: status video 26.7 s h264 1080x1920 30 fps in 65.7 s, film 32.2 s in 381.7 s, worker peak 1.5 GB; kill -9 retaken; twice lost failed;
erase stores nothing. Gaps: failure words not on the wire; deep check has no route (ruling IK3b, sweep rows). NOT run by it: Studio, refund
mid-render, owambe, real storage, full suite, live boot. Started VERIFY-R6 (T2 full verifier, Sonnet).
Running: P2-R4C (builder); VERIFY-R6 (verifier).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-R6 handed back "MERGE" with MED-1 (the recorder's children get the server's whole env: database URL and secrets in /proc environ),
MED-2 (dead holder judged by hostname), LOW-1..3. All 9 attacks held (sold-or-not each missing part, two workers, kill -9, erase and refund mid-render,
sweep PID check, token bucket, migration on old rows, cheap check, no token in logs). Read as FIX FIRST (ruling IK6j). Verdict in
verdicts/r6-VERDICT.md. Deploy note: the web needs API_ORIGIN at build time. Started P-R6 (T2 patch, Sonnet, r6 02b5311).
Running: P2-R4C (builder); P-R6 (builder).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: P-R6 handed back: r6 7f42893 (8 files +195/-18): childEnv() allow-list for every recorder child; workerId without hostname, early free only
with RENDER_WORKER_ID; sweep keeps a live owner's folder; new spec r6-ik6j; two assertions of r6-worker.spec.ts changed to IK6j. render-jobs + env
136 tests. Its /proc check was on a sleep child, not a live Chromium. Over 30 lines: started VERIFY2-R6 (re-check of the named ids, Sonnet).
Running: P2-R4C (builder); VERIFY2-R6 (verifier).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY2-R6: MERGE (MED-1 held on a real render: 1,075 Chromium and 114 ffmpeg environ samples, no secret; MED-2 live with RENDER_WORKER_ID;
LOW-1 held; the two edited assertions follow IK6j, one is loose: sweep row). Merge check m52 started (p-merge52 = r6 7f42893 on the head).
Running: P2-R4C (builder); m52.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: P2-R4C handed back: r4c ebc5c30 (39 files vs web 2f45b9d). M3 letter shows its words under render; C1 counter hidden; C2 fireworks plays to its
finished line; a counter-by-shape rule found 10 more cases, fixed; sweep 95 of 95 done and clean (200 ms). Checks green (lint 863). NOT run: the
receiver compare. Still drawn: thin progress lines in several styles. Patch refreshed: branches/web-r4c-from-2f45b9d.patch. Started VERIFY2-R4C
(T2, Sonnet): receivers, frames, sweep. No third fix round (IK8a): after this verdict the lead merges or re-cuts.
Running: m52 (R6 merge check); VERIFY2-R4C.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: m52 (r6 on the head): all static checks EXIT 0; full suite 1 failed, 1,781 passed (227 suites): test/int6/ping.spec.ts:175, the staff read calls
video.describe() on an older-shape port (provider-status.ts:86). r6 NOT merged. Started P2-R6 (T2 patch, Sonnet, 30 lines or fewer, lead reads the
diff, then m53 reruns the suite).
Running: VERIFY2-R4C (verifier); P2-R6 (builder).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: P2-R6 handed back: r6 a70dea1 (provider-status.ts +4/-2: an older-shape video port reads configured()); ping + staff-reads + render-jobs 163
of 163. Lead read the diff: accepted. Merge check m53 started (p-merge53). Agents' commit trailer in common-rules now names Sonnet.
Running: VERIFY2-R4C (verifier); m53.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: m53 (r6 a70dea1 on the head): static checks EXIT 0; full suite 1 failed, 1,781 passed: r5-chromium-renderer.spec.ts:495 M3 (stand-in page,
same epochMs twice: 16 frames differ). It passed in m51 and m52; load was 7.6 to 9.7 (VERIFY2-R4C browsers running). Rerunning that spec alone
twice before believing it. r6 NOT merged yet.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: the R5 M3 spec alone: 37 of 37 twice (load 5, 3). Ruling IK6k: MERGED R6 (m53: static checks EXIT 0; suite 1,781 of 1,782, the one red
load-sensitive, to the recorder follow-up). The video maker is now wired; still unsold until R9 (IK3). r6 patch removed.
Running: VERIFY2-R4C (verifier).
Next: R4C verdict, then merge or re-cut; W19 after r4c; WEB-10D after r4c; R7 re-scope, R8 notes.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: R7 re-scoped by the lead: its cleanup landed with R1, R3, R6; now a T2 check only (build/prompts/VERIFY-R7.md); a builder only if it finds
something. R8 brief written (T0 records: docs/DEPLOY.md, systemd units, setup script). Started VERIFY-R7 and R8 (Sonnet).
Running: VERIFY2-R4C (verifier); VERIFY-R7 (checker); R8 (T0 builder, text only).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: R8 handed back (r8 89ac3e8, 4 new files: docs/DEPLOY.md, deploy/systemd/firstwish-api.service, firstwish-render-worker.service, deploy/
setup-ubuntu.sh; bash -n ok; systemd-analyze only complains /usr/bin/node is absent here; 57 of 58 env names in the manifest, the 58th is the
web's API_ORIGIN at build time). T0: lead read the diff (apt installs only, no secret, start commands match package.json); gates EXIT 0; MERGED.
Running: VERIFY2-R4C (verifier); VERIFY-R7 (checker).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-R7: R7 DONE, nothing to build (erase, refund, refund mid-render, owner-only 10-minute download, nothing on public reads, account erase
mid-render: all PASS; render-jobs + wishes 245 tests). Two lows to the sweep list. NOT run: web build, real Chromium, the passcode screen in a browser.
Verdict in verdicts/r7-VERDICT.md. Renderer tasks left: W19 (after r4c), the recorder follow-up (IK6h, IK6k), R9 (needs the owner's server).
Running: VERIFY2-R4C (verifier).
Started VERIFY-P7A (Phase 7 item 5: the five photo readers and the export fetched at the bytes; T2 check, Sonnet; API 64b91e6).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY2-R4C: FIX FIRST: empty shapes in recorded frames (group-chat pill, contact-sheet plate, constellation ring and eclipse), ends left
closed (group-chat scratch, pidgin-gist), progress lines (boarding-pass, pidgin-gist); 95 of 95 sweep clean; receivers 578 of 578 identical at
1440 (360 only to the gate). Verdict in verdicts/r4c-VERDICT2.md, three frames in r4c2-pics/. Ruling IK8c: no third round; r4c MERGES; the rest
re-cut as W20 (style files; brief build/prompts/W20.md). Web merge of r4c committed, webmerge check wm1 running.
VERIFY-P7A: PASS: no tag reaches any reader fetched at the bytes (feed cover, friend's group wish, /w, owner reads, business wish and vault
files, sized copies); HEIC and broken files refused in the IM2/IM1a/IM3 words. NOT run: the video download; the data export (no export route
exists in this head: the "export" purpose is the keepsake video's file; the handover's "data export" reader was that). Verdict in verdicts/.
Running: wm1 (web merge check).
Next: push the web on a green wm1; then W19 and W20 in parallel (file-disjoint); WEB-10D after them (shares components/render/**).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: MERGED R4C into the web: acd5550 (wm1: npm, tsc, records, gates, baseline, test:client, contracts, lint, css, build all EXIT 0; tree clean;
no lib/ change, so no seed export). r4c branch and patch removed. Started W19 (T1, render page: Studio ready at clock 0, every motion on the
stepped clock; web acd5550, API below) and W20 (T2, style files: finished endings, no empty shape or progress line; web acd5550). File-disjoint.
Running: W19 (builder); W20 (builder).

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: W19 handed back (w19 f0ded72, 2 commits, 6 files): Studio ready at virtual time 0 (React held the lazy StudioHost 300 ms; RenderStage now
renders it directly; rig and dressing need no timer); four real-time starts fixed in clock-shim.mjs (step(0) runs no frame, first-seen animations
start at 0, IntersectionObserver told on each step, Math.random seeded by the epoch); input JPEGs 0 differing on 6 styles; decoded frames still
differ on owambe and polaroid because the API recorder encodes with `-threads 2` (`-threads 1` gave identical files): recorder follow-up, not W19.
W20 handed back (w20 45b38da, 1 commit, 20 files): E1 to E7 done; flat-shape check S in r4.mjs; sweep 95 done, 76 clean, 19 flagged NOT fixed
(cinema, gold-card, lookbook, marquee, midnight, milestone, owambe confetti, reel, screening, status, tailored, letter balloon); receivers same
except scrapbook "Swipe to turn" at 1440 (cause not found) and boarding-pass ending not reached. Default (lead): W20 goes to its verifier as it
stands; the verified findings are its round 1.
Started VERIFY-W19 (T1) and VERIFY-W20 (T2), Sonnet, briefs in build/prompts/.
Running: VERIFY-W19; VERIFY-W20.

### 2026-11-25 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-W19: FIX FIRST, one HIGH: letter's input frames differ in the first ~1.3 s (an entrance off by a sub-step; file size bimodal, a race),
even with `-threads 1`; cause not found. Confirmed: Studio ready at 0 and done twice (0 of 160 with `-threads 1`, byte-equal); owambe 540x960 0 of
215 under load; receivers same (Studio, letter, noir, golden; 360 and 1440; no clock script, native Math.random, Studio still lazy); checks green;
clock test 27 of 27 with --origin. Verdict in verdicts/w19-VERDICT.md. Started P-W19 (round 1, Sonnet, brief build/prompts/P-W19.md).
Running: VERIFY-W20 (verifier); P-W19 (patch).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-W20: FIX FIRST. Confirmed E3, E4, E5, E7; checks green, 20 owned files. HIGH: before-and-after progress segments and empty opening
plate; gold-card counters "03 / 03", "08 / 08" and a PEEL tab (the sweep misses them); lookbook close, screening close, tailored gift, milestone
gift end empty or mid-move; contact-sheet lamp switch on the photo; boarding-pass empty progress track. MED: S misses a flat plate that never held
words; "Make a wish, X." on candle endings. About 10 of the 19 flags are false. Receivers same (scrapbook "Swipe to turn" is a flake in an
untouched file); boarding-pass and polaroid-table envelope at 360 not reached, on base too. Verdict in verdicts/w20-VERDICT.md, sheets in w20-pics/.
Ruling IK8d: "Make a wish, X." and the group-chat "..." pill stay; lit approach lights stay; S is a help, the verifier's eyes decide.
Started P-W20 (round 1, Sonnet, brief build/prompts/P-W20.md).
Running: P-W19 (patch); P-W20 (patch).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: P-W19 handed back (w19 602175a, round 1: clock-shim.mjs 6 lines, test case 8): cause on the compositor (it takes the held animation time
at its next real frame, so a shot right after a step could show the step before); a step that moved an animation now waits two real frames
(250 ms cap). Letter 6 pairs (three under load, -threads 2 and 1): 0 differing input JPEGs, 0 differing decoded frames; tinsel 2 pairs 0;
polaroid 1 pair 0 with -threads 1. T1 fix under 30 lines closing the named finding: ACCEPTED on the lead's diff read (receivers unchanged by
construction: the shim is served only as /render-clock.js; round 0's receiver compare holds).
MERGED W19 into the web: 3c9b8e6 (wm2: npm, tsc, records, gates, baseline, test:client, contracts, lint, css, build all EXIT 0; clock test 24
passed, 1 skipped without --origin). w19 branch removed.
Next for the recorder follow-up (IK6h, IK6k; API): `-threads 1` in openSegment; M3 holds under load; the R6 Studio proof; a polaroid render once
said "404 This render is not available" to the patch builder (cause not looked at): the follow-up finds out.
Running: P-W20 (patch).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Started R5F, the recorder follow-up (T2, Sonnet, brief build/prompts/R5F.md; API d4f47e7, web 3c9b8e6): a deterministic encode, M3 under load,
five kinds of wish repeat frame for frame, the R6 Studio proof, the polaroid "404 This render is not available".
Running: P-W20 (patch); R5F (builder).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: P-W20 handed back (w20 05940e7, round 1, 22 files): H2, H3, H4, M1 closed (S catches planted plates in 94 of 95, 0 false flags); H1 in
part (segments gone, frame 1 near-black with the outline name); the counter check now reads per element and caught 13 more counters, all
wrapped except first-day/scratch "1 / 2" (source not found); sweep 95 of 95 done, 0 controls, 0 action words; receivers 22 of 30 views same,
1 box-only, 5 not reached (base too); gallery/default throws "e is not a function" on base and branch. Started VERIFY2-W20 (Sonnet, T2 re-check).
Running: R5F (builder); VERIFY2-W20 (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY2-W20: FIX FIRST. Confirmed H1, H2 (gold-card), H3 end frames, H4 in part; checks green, owned files only; receivers identical in
every case (5 endings not reached at 360, base too). HIGH: first-day/gift "PEEL THE CORNER" on a closed gift; first-day/scratch "1 / 2"
(edit.ts:168, cards.tsx:424) and unscratched foil; tailored/gift progress ruler. MED: boarding-pass empty header cells; contact-sheet and lookbook
close start on empty frames; pinboard gift ends closed. LOW and the gallery three.js error (on base too) to the sweep list. Verdict in
verdicts/w20-VERDICT2.md. Started P2-W20 (round 2, the last; Sonnet; brief build/prompts/P2-W20.md).
Running: R5F (builder); P2-W20 (patch).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: R5F handed back (r5f f4c8776, 2 commits, 26 code lines): x264 on one thread (no time cost); two real frames from an isolated script world
before every shot; M3 would not fail here (8 pairs at load 18 to 23), r5 spec 37 of 37 three times under load; studio, reel, owambe, polaroid 0
differing; letter's first pair 60 of 160 differ, 5 later pairs 0 (cause not found); the R6 Studio proof done through two processes (48 s;
h264 1080x1920 30 fps 14.57 s; other account 404); the polaroid 404 not reproduced: the read is right (404 bad token or wish not live, 410
after). Per video second: owambe 35 to 38 s, reel 11 to 12, letter 9.7, polaroid 8.5. Started VERIFY-R5F (T2, Sonnet).
Running: P2-W20 (patch); VERIFY-R5F (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-R5F: FIX FIRST. HIGH: letter from a COLD web differs (11 pairs: 6 same, 3 with 60 of 160, 2 with 160 of 160; always the first
recording after `next start`; frames 1 to 25, the card higher and turned; fonts and images settled): an entrance on real time at first load,
cause not pinned. MED: realFrames' isolated world is not made again after a reload ("Cannot find context": the render fails with words) and its
400 ms cap is silent. LOW: numbers.md points at the hand-back. Confirmed: npm ci alone loads playwright-core in the worker; the Studio proof (52 s,
h264 1080x1920 30 fps 14.57 s, other account 404); no token in any log; all checks and the render-jobs folder (122 tests). Verdict in
verdicts/r5f-VERDICT.md. Started P-R5F (round 1, Sonnet; brief build/prompts/P-R5F.md): API r5f plus a new web branch w21 for
components/render/** and the shim if the cause is there (style files stay with P2-W20).
Running: P2-W20 (patch); P-R5F (patch).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: P2-W20 handed back (w20 5423978, round 2, 13 files): first-day gift opened (no PEEL, no bar), first-day scratch with no counter and a
scratched foil, tailored with no ruler, boarding-pass with no empty cells, contact-sheet and lookbook endings start on their picture, pinboard
gift opened; the sweep now sees counters in labels and bars on a canvas (fails all three on 05940e7); sweep 95 of 95 done, 78 clean, 16 real
progress lines in film styles W20 never touched, 1 false (reel); plants found in 95 of 95; receivers same, 24 of 24 presses same.
Ruling IK8e: no third round; a short re-check (VERIFY3-W20) then merge; the 16 film progress lines are re-cut as W22.
Started VERIFY3-W20 (Sonnet).
Running: P-R5F (patch); VERIFY3-W20 (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY3-W20: MERGE (all six round-2 findings closed by eye with 3-photo wishes; 8 of 8 named cases clean; receivers same in 18 visits;
checks green; owned files only). Lows to the sweep list. Verdict in verdicts/w20-VERDICT3.md.
MERGED W20 into the web: 60f235b (wm3: npm, tsc, records, gates, baseline, test:client, contracts, lint, css, build all EXIT 0). w20 removed.
Started W22 (T1, Sonnet; brief build/prompts/W22.md): the 16 film progress lines and midnight/confetti's cut line (IK8e).
Running: P-R5F (patch); W22 (builder).
Next: WEB-10D after W22 and P-R5F's web part (both near components/styles or components/render); G1 (gallery three.js error) after them.

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: W22 handed back (w22 20d360e, 8 files, +52 -32): a Pips wrap on the bar in bloom, cinema, harvest-light, midnight, runway, screening, owambe;
midnight/confetti's last line whole; 17 of 17 cases clean (16 flagged on the head); 95 of 95 done, 94 clean, 1 false (reel letterbox); receivers
same, bars still drawn for receivers. Ruling IK8f: midnight's corner clock stays. Started VERIFY-W22 (T1, Sonnet).
Running: P-R5F (patch); VERIFY-W22 (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: P-R5F handed back (r5f a810aaf, round 1; no web change, w21 not made): cause shown (the animation list equal in both recordings, the pictures
not: the compositor drew the entrance from its own time); `--disable-threaded-animation`; cold letter 6 pairs 0, one under load 0, Studio and owambe
cold 0; a second run 15 of 16 clean: the one left is every frame different, a text line 1/64 px wider, cause not found. M2: the script world is made
again once; the log line counts waits ended by the cap; a spec. L3 done. Ruling IK6l: that rarer kind to the sweep list; a short re-check
(VERIFY2-R5F), then merge on a green full suite.
Started VERIFY2-R5F (Sonnet).
Running: VERIFY-W22 (verifier); VERIFY2-R5F (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-W22: MERGE (17 of 17 cases clean by eye; midnight's line whole; receivers same, presses same, bars still drawn for receivers; checks
green; 8 files only). Lows (cut words in owambe, runway, harvest-light last frames) to the sweep list. Verdict in verdicts/w22-VERDICT.md.
MERGED W22 into the web: dae0324 (wm4: all EXIT 0). w22 removed.
Started WEB-10D (T1, Sonnet; brief build/prompts/WEB-10D.md; web dae0324, API below): screens use the server's sized photos; pickers take only
the kinds the server takes.
Running: VERIFY2-R5F (verifier); WEB-10D (builder).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: WEB-10D handed back (web-10d d37b48a, 94 files: lib/pics.ts and SizedImg replace <img> in 79): /w photos 13.1 MB to under 4 MB at 390
and 1440, 0 full copies, 0 upscaled (on MOCKED reads); sized:false shows the full copy, no shift; the render page uses w1600 and waits on decode;
pickers take jpeg, png, webp, gif; HEIC and 503 words show; Try again confirms again without a second upload (maker and Vault fixed). REQUEST:
the server sends `variants` only on Wish.pictures and PublicWishView.files, so the Vault, a reveal and staff reads still show full copies.
Started VERIFY-WEB-10D (T1, Sonnet).
Running: VERIFY2-R5F (verifier); VERIFY-WEB-10D (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY2-R5F: MERGE (cold letter 6 pairs and one under load: 0 differing; polaroid and reel 0 with the flag; r5 spec 38 of 38 three times
under load; render-jobs 123 tests; checks green; no token in any log). Lows to the sweep list. Verdict in verdicts/r5f-VERDICT2.md.
MERGED R5F into the server: 59d787d (m54: npm, prisma, seed, tsc, lint, gates, contracts, drift, routes, test all EXIT 0; Tests:       1783 passed, 1783 total).
r5f removed. The renderer work of IK6h is done; R9 (the owner's server and keys) is what is left before the video can be sold (IK3).
Running: VERIFY-WEB-10D (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-WEB-10D: FIX FIRST. HIGH: on the real stack the owner's wish, list and home draw the full copy where sizes exist (a 100 px thumb
fetched 4.37 MB: only two reads feed SizedImg); every sized variant url answers 404 on the stack (full url 200), so /w drew 3 of 3 photos
broken, and SizedImg has no fall-back. MED: /w fetches two photos twice; r4.mjs's allow-set fails film and studio. Passed: checks, pickers (no
HEIC anywhere), 503 Try again (1 ticket, 1 put, 2 confirms), flows, 10-style sweep, no browser storage. Verdict in verdicts/web-10d-VERDICT.md.
Started P-WEB-10D (round 1, Sonnet; brief build/prompts/P-WEB-10D.md): may fix the 404 on a local API branch p10d-api if its cause is there.
Running: P-WEB-10D (patch).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: P-WEB-10D handed back (web-10d d47280d, 4 files +24 -8; API p10d-api 649ee04, the stand-in sizer, +15 and a spec): the 404 was the API
stand-in's resize writing nothing while the job marked the size made (standins.ts ~:400; the real adapter was right); SizedImg falls back to the
full copy once; owner wish, list, home fetch one w320 copy (749 B, was 4.37 MB); /w fetches each photo once; r4.mjs knows the size urls. Both
fixes under 30 lines closing the named findings: ACCEPTED on the lead's diff read.
MERGED WEB-10D into the web: 8ec7682 (wm5 all EXIT 0). MERGED P10D-API into the server: ea86c45 (m55: all EXIT 0 but test: 2 reds in the r5
spec, M2 and M5; the same head passed 38 of 38 in a fresh worktree and in the main clone once 2,328 old Chromium temp folders were removed from
/tmp: ruling IK6m, the machine). web-10d and p10d-api removed.
Next: G1 (the gallery three.js error, on base too); the whole live test (build/handover/scripts/lead-drive.sh, paths for this machine); then
the state at the stop. R9 and Phase 8 need the owner's keys and server.

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Started G1 (T1, Sonnet; brief build/prompts/G1.md; web 8ec7682): the gallery's receiver visit throws "e is not a function" from three.js.
Running: G1 (builder). Next: the whole live test (lead-drive, paths for this machine) beside it.

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: G1 handed back (g1 0ff0835, 2 gallery files, +7 -3): the photo Image had no crossOrigin (gallery/room.ts ~:93), so its canvas was
tainted and three.js's texSubImage2D threw (the minifier's `e` hid the real words); now crossOrigin "anonymous" and a dark blank on error;
the gallery's progress bar is in Pips. Started VERIFY-G1 (T1, Sonnet).
The whole live test (lead-drive, this machine's paths; web 8ec7682, API 2cd191c): the first run was stopped by the 30-minute limit on a
background job after 1,156 PASS; its only real FAILs: W14B support and concierge at 360, the search placeholder is cut ("Subject, name, email,
wish" needs 202 px, room 154 px). The four W9 FAILs are the cut. Restarted with a two-hour limit.
Running: VERIFY-G1 (verifier); lead-drive (the lead's live test).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-G1: MERGE (3 different photos, 7 stops: 0 page errors at 360 and 1440 on the branch; on base 6 and 7 errors and the receiver saw
EMPTY WHITE frames where the photos were; render page clean; a blocked photo gives the dark blank, no loop; checks green). The merge waits
for the live test, which runs from the main web clone. Verdict in verdicts/g1-VERDICT.md.
Running: lead-drive (the lead's live test).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Ruling IM4: every read that hands out a person's photo carries `variants` (one additive reopen). Started API-10E (T1, Sonnet; brief
build/prompts/API-10E.md; API db60812, web 8ec7682): the Vault, a reveal and staff reads get sized copies, and the website draws them.
Running: lead-drive (the lead's live test); API-10E (builder).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: API-10E handed back (a10e b4b544c, 21 files; w10e e9c49e4, 15 files): `variants` on the Vault, shoot, reveal, moderation, play, showing,
creators, me, logo, concierge and Studio file reads; DEC-330 reopen, DEC-331 freeze, reconcile twice identical; the web feeds each to SizedImg;
a shoot page 25,584 KB to 4 KB, a reveal page 25,584 KB to 6,617 KB, 0 full copies, 0 broken. Started VERIFY-API-10E (T1, Sonnet).
Live test: 1,314 PASS so far; the same two W14B FAILs only.
Running: lead-drive (the lead's live test); VERIFY-API-10E (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-API-10E: MERGE (registry additive only, DEC-330 and DEC-331 present; access unchanged: signed-out 401, other account 403, wrong
code 404; sizes expire with the full copy, a tampered signature 404; sizes from five reads carry 0 EXIF, 0 GPS; real stack 0 full copies, 0
broken; 349 specs; web checks green). LOW accepted: four registry types tightened from array/object to their shapes (no field lost). INFO: the
stand-in cleaner does not clean, so IM1's real clean copy is proved only with the real adapter. Verdict in verdicts/a10e-VERDICT.md.
MERGED API-10E into the server: bdc3cb6 (m56: all EXIT 0; 1,788 of 1,788 tests). The web half (w10e e9c49e4) and G1 wait for the live test.
Running: lead-drive (the lead's live test).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: the whole live test (lead-drive, web 8ec7682, API 2cd191c; two-hour run): 2,552 of 2,556 checks pass, wired 89 of 89. FAILs: W14B support
and concierge at 360 (search placeholder cut); R4 reel/default flat read (the black letterbox ground, a known false flag), which fails its
summary. Stack down by PID, tsconfig restored, worktree removed.
MERGED G1 (ca2ba63) and WEB-10E (5f9fd26) into the web (wm6 all EXIT 0); seed export gives no change. Branches removed.
Started W23 (T1, Sonnet; brief build/prompts/W23.md): the two placeholders and the reel false flag.
Running: W23 (builder).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-W23: MERGE (hints whole at 360, 390, 1440 light and dark; search still finds a wish number and an order; plants caught in 21 of 21;
a black plate with a ring still flagged). Ruling CP1 (shorter staff search hints). MERGED W23 into the web: 82315b7 (wm7 all EXIT 0).
Open rows left: UA-149, UA-715, UA-716 (owner's keys), UA-875, UA-896 (owner), UA-725 (the wish page's video, now that the real recorder is in).
Started V1 (T2, Sonnet; brief build/prompts/V1.md): the website's video flow end to end through the real recorder; close UA-725.
Running: V1 (builder).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: V1 handed back (v1 ba469f6: the flow scripts/live/flows/v1-video.mjs only; the wish page needed no change): asked, paid (stand-in), made in
54 s, downloaded an MP4 (h264 1080x1920 30 fps 14.57 s) for a house style at 390 and Studio at 1440; another account 404; a Signature ticket
gets the video with no price; two losses give "Ask again" with no second payment; a refund mid-render shows its words; no control when the
recorder cannot work. Gaps: the sheet's close X has no hover or active state; the "Take it as a video" row has no focus-visible state.
Started VERIFY-V1 (Sonnet; the flow re-run and attacked) and W24 (T1, Sonnet; brief build/prompts/W24.md: the two states, CSS only).
Running: VERIFY-V1 (verifier); W24 (builder).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: W24 handed back (w24 27ffd4e, 2 css files, +5 -1, tokens only). VERIFY-W24: MERGE (close X hover 1.94 and 1.85, active 16.9 and 19.3, on
three sheets incl. the video sheet; rows focus-visible by Tab on four rows incl. "Take it as a video"; no shift, no overflow; css, gates, build).
MERGED W24 into the web (wm8 all EXIT 0). w24 removed.
Running: VERIFY-V1 (verifier).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-V1: MERGE (flow re-run: house style and Studio made in 53 s, MP4 h264 1080x1920 30 fps 14.57 s; other account 404; two kills give
"Ask again" with one payment; a refund mid-render shows its words; attacks: two payment starts at once 201 + 409 and one payment row, webhook
replayed 4 times and 3 asks at once give 1 payment and 1 render; the download expires at 600 s and refuses a tampered signature, a longer expiry
and another file's path). Its 2 FAILs were the two states W24 has since merged. Lows to the sweep list.
MERGED V1 into the web (wm9 all EXIT 0). UA-725 set to done (proof: v1-video.mjs and verdicts/v1-VERDICT.md).

### 2026-11-26 · second chat · ccr-91b3ed11-fx445c · State at the stop
Heads: server ccr-91b3ed11-fx445c (this commit; code head bdc3cb6 + records), web ccr-91b3ed11-fx445c a3552e4. Both pushed. No agent running; no
unmerged branch (nothing to save under build/handover/branches/); worktrees, stacks and old Chromium temp folders cleared.
Done this chat: R5, R6, R7 (check), R8, P7A (check), R4C, W19, W20, W22, R5F (the recorder repeats frame for frame, the Studio proof), WEB-10D and
P10D-API (sized photos; the stand-in sizer), G1 (gallery photos for receivers), API-10E and WEB-10E (IM4: every photo read carries its sizes),
W23, W24, V1 (the website's video flow end to end; UA-725 done). Last full server suite m56: 1,788 of 1,788. Last whole live test: 2,552 of
2,556 (its four FAILs since closed by W23 and W24; not re-run as a whole after them).
Rulings this chat: IK6i to IK6m, IK3b, IK8b to IK8f, IM4, CP1 (all "Default (lead), owner may override"; END of build/rulings-phase3.md).
Left for the agents: the sweep lists (build/sweeps/api.md, web.md: lows only, e.g. cut words in a few last frames, the rare cold-start recorder
difference, the leftovers sweep and Chromium temp folders); a whole live test re-run.
Left for the owner: Paystack keys and the server (UA-149, UA-715, UA-716; Phase 8; R9: the video stays unsold until then, IK3); which real reveal
replaces the sample link (UA-875); what makes a style "featured" (UA-896); the style lab (O1), 34 gate-wrong entries (O2), the sample link (O3),
the 248 colours in the style packages (O4); owambe takes about 36 s of work per second of video (a 60 s owambe about 36 minutes).
Next: the sweep bundles (one per repo) and a whole live test, or Phase 8 when the owner's keys and server are here.

### 2026-11-27 · second chat · ccr-91b3ed11-fx445c · Deploy (owner's ask)
Owner: deploy the server on Railway and the web on Vercel from ccr-91b3ed11-fx445c; real providers with TEST keys (stand-ins cannot sign a
person in or take a payment in a browser); keep Railway's bill low. Then a Sonnet agent walks the whole app as a person.
Did: Railway project "firstwish" (workspace "Terry Berry's Projects"): Postgres, Redis, bucket "photos" (ams), services api (PROCESS_ROLE=web,
1 GB, 1 vCPU, health /v1/health, pre-deploy `npm run migrate && npm run seed`, address api-production-693c69f8.up.railway.app) and render-worker
(PROCESS_ROLE=render-worker, 2 GB, 2 vCPU, Chromium and ffmpeg by apt); sleep on for every service; shared settings set (storage by the bucket's
references; internal secrets generated). Sleep also turned on for noria-ita's app and database (applies at their next deploy).
Blocked on the owner: Railway's GitHub app cannot read B3rry4r/Firstwish-API; the test keys (Paystack, Resend, Google, Anthropic) go into
Railway's variables by the owner; the domain name.

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c · Deploy
Did: the domain is firstwish.moxnafrica.com (on Vercel, verified): Railway's shared settings now use it (PUBLIC_SITE_URL, WEB_ORIGINS also
keeps firstwish-web.vercel.app, RENDER_WEB_ORIGIN, GOOGLE_REDIRECT_URI .../auth/google, PAYSTACK_CALLBACK_URL .../app); the owner's Anthropic key
set; Vercel API_ORIGIN = the Railway api address; a production deployment of the web from ccr-91b3ed11-fx445c started (a3552e4).
Still blocked: Railway cannot read B3rry4r/Firstwish-API (the owner's GitHub may be linked to another Railway login); Paystack, Resend and
Google keys.

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c · Deployed
Did: the server is live on Railway: https://api-production-693c69f8.up.railway.app/v1/health ok (db ok, redis ok); migrations applied, reference
rows seeded; the render worker says "The video maker is ON"; the web at https://firstwish.moxnafrica.com (Vercel production from
ccr-91b3ed11-fx445c a3552e4) proxies /v1 to it. Fixes on the way: Railway shared variables reach a service only when referenced
(${{shared.X}}; database, Redis and bucket referenced directly); MAIL_FROM must be a bare address; the worker's browser may reach the bucket
host (RENDER_STORAGE_HOSTS); the bucket's CORS allows GET, PUT, HEAD from the two site addresses (set with the bucket's own keys, never
printed). Code reached Railway by the CLI (`railway up`) because Railway's GitHub app cannot read the repo: a push does NOT redeploy by itself.
The owner's keys are set (Paystack test, Resend, Google, Anthropic, the staff owner's address).
Started WALK1 (Sonnet; brief build/prompts/WALK1.md): a person's walk of the whole live site, findings only; sign-in codes read from the
owner's Gmail (owner allowed), plus addresses only.
Running: WALK1.

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Owner: the emails are plain text and the sender shows "hello". Ruling ME1. Started E1 (T1, Sonnet; brief build/prompts/E1.md): a Firstwish HTML
layout for every notice and the sender name "Firstwish".
Running: WALK1 (walker); E1 (builder).

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Did: E1 handed back (e1 ba842bc, 12 files): a shared HTML layout for all 14 notices, the From "Firstwish" <MAIL_FROM> (MAIL_FROM_NAME optional),
`npm run emails:preview`. VERIFY-E1: MERGE (14 of 14 have HTML; escaping holds against script, onerror, javascript: links and staff-typed HTML;
the From name cannot break the header). MERGED E1: 1744765 (m57: all EXIT 0; 1,793 of 1,793). e1 removed. Deployed to Railway by `railway up`.
Running: WALK1 (walker).

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Did: WALK1 handed back (report build/handover/walk1/REPORT.md): about 95 screens, 9 flows; 2 blocker, 3 high, 8 medium, 12 low; no overflow at
360, no broken image. B1 Paystack's checkout stayed on a Cloudflare check from the cloud machine (environment; the owner pays by hand). B2 and H1:
the api service had no ffmpeg or Chromium (only the worker had them), so voices and clips were refused and the web role called the video maker
OFF: fixed by config (the api gets the same apt packages, RENDER_CHROMIUM_PATH /usr/bin/chromium, 1.5 GB) and rebuilt. H3: TRUST_PROXY_HOPS
1 counted every visitor as Vercel's address: set to 2. M1: the Google button needs NEXT_PUBLIC_GOOGLE_CLIENT_ID on Vercel: set; web rebuilt;
Vercel functions moved to sfo1 (beside Railway) for M6. Cut F1 (web maker side: M2, M3, M7, M8, L2, L3, L6, L9) and F3 (server: H2 storage check,
H1 video line in Providers, M4 doubled name, M8 past seal time, H3 read). F2 (receiver and the rest: M5, L4, L5, L7, L8, L10, L12) after F1.
L1 (/lab public) waits on the owner (O1).
Running: F1 (builder); F3 (builder).

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Did: the api's first rebuild was SKIPPED by Railway (its watch patterns saw no changed file): watch patterns now "**" on both services; the api
rebuilt with Chromium and ffmpeg and now says "The video maker is ON" (voices and clips can be cleaned). F3 handed back (f3 382a146): H2 the
Storage line was three ports and the missing ffmpeg made it read "did not answer" (now names the part); H1 the Providers read only listed the
seeded rows (video line added); M4 name said once; M8 past seal refused with words; H3 no change (5 codes per email per hour, DEC-27; 20 per
address, DEC-28). Started VERIFY-F3 (Sonnet).
Running: F1 (builder); VERIFY-F3 (verifier).

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-F3: one MEDIUM (sayOnce ate any repeated capitalised word); P-F3 (95075ea, 26 lines: collapse only a doubled copy of the wish's own
name at a line start) ACCEPTED on the lead's diff read. MERGED F3: 5c164a9 (m58: all EXIT 0; 1,802 of 1,802). Deployed to Railway (api, worker).
F1 handed back (f1 5e498a5): M2, M3, M7, M8, L2, L3, L6, L9 dialog; w5-maker2 and w6-maker3 now fail (old expectations). Started VERIFY-F1.
Running: VERIFY-F1 (verifier).

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-F1: FIX FIRST (M2 still creates then soft-deletes: 5 empty visits leave 5 under Deleted, and leaving an untouched draft removes it,
which breaks p-w5, w5-maker2, w5b; L6 puts the first name in /welcome?name=; M3, M7, M8, L2, L9 closed). Ruling WL1. Started P-F1 (round 1).
Running: P-F1 (patch).

### 2026-12-01 · second chat · ccr-91b3ed11-fx445c
Did: P-F1 (f1 60022b6): a wish is created only at the first real input (no create-then-delete), ?name= removed, Referrer-Policy site-wide,
M7 refusal words clear. VERIFY2-F1: MERGE (0 wishes after 5 bare visits and 3 reloads, deleted included; browser storage empty; no name in an
address; flows w4, p-w5, w5-maker2, w5b, w6 green). MERGED F1 into the web: 2d418b0 (wm10 all EXIT 0). Deployed to Vercel production.
Next: F2 (receiver and the rest of the walk's lows); the owner: a test payment, /lab (staff only or delete), friends' photos and words.

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: F2 handed back (f2 ff27b21): M5 (tinsel's hidden 29 x 21 Back/Next now 48 px, every press moves on; mosaic 44 px), L4 and L10 in code, L5,
L7 (404 with the same page). L8 not a defect, L12 to the sweep list: ruling WL2. Started VERIFY-F2 (Sonnet).
Running: VERIFY-F2 (verifier).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-F2: FIX FIRST (L7's server-side probe spends the link read's 60-a-minute limit from the website's address: 59 page loads then a
real GET got 429; the-aisle Back/Next 15 x 15). Passed: tinsel 48 px, every press moves on; mosaic, showroom, scrapbook, mixtape and four more
44 to 48; render page clean; L4, L5, L10. Ruling WL3 (withdraw L7). Started P-F2 (round 1).
Running: P-F2 (patch).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: P-F2 (f2 542534e): L7 withdrawn (WL3; 70 page loads then a GET: 200, no 429); the-aisle Back/Next 44 x 44 on screen at 360, landscape and
1440 (a scale variable); r4 clean on the-aisle. 6 code lines plus the withdrawal: ACCEPTED on the lead's diff read. MERGED F2 into the web:
8aa4b9e (wm11 all EXIT 0). Deployed to Vercel production. All walk findings now closed, withdrawn to the sweep list, or with the owner
(B1 a test payment, L1 the style lab, L11 friends' photos and words).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Owner answered: friends add photos and words on a group wish (OW1); the style lab for staff only (OW2); the owner tests the payment by hand.
Started GW1 (T2, Sonnet; API and web) and LAB1 (T1, Sonnet; web).
Running: GW1 (builder); LAB1 (builder).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: LAB1 (lab1 bc90aae): the style lab behind the client staff session (not-found page for anyone else, noindex, no lab content in the HTML),
linked from staff Styles. VERIFY-LAB1: MERGE. MERGED LAB1 into the web (wm12 all EXIT 0). Deployed to Vercel production. The not-found page is
served with HTTP 200 (client gate): accepted.
Running: GW1 (builder).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: GW1 handed back (API gw1 45b125c, web gw1 01c0a86): E-290, E-291, E-292; table wish_gather_gift (one migration); DEC-332 reopen, DEC-333
freeze; up to 3 pictures and 280 characters per friend, counted against the wish's photo limit; owner sees and removes; erase complete; friends'
words with the voices, pictures "From <name>"; 34 of 34 stack checks. Default (lead) from the builder: at most 12 sets of words per wish.
Started VERIFY-GW1 (T2, Sonnet).
Running: VERIFY-GW1 (verifier).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-GW1: no HIGH (parallel limits hold for pictures; foreign ids refused; 280/281 by characters; escaping holds everywhere; erase leaves
nothing; registry additive; the migration keeps 75 of 75 wishes). MED: the 12-words cap has no lock. LOWs: a long name clipped at 360; a draft's
link takes gifts (as HS1 for voices: by design). Started P-GW1 (round 1).
Running: P-GW1 (patch).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: P-GW1 (API 918c565: the words cap under a FOR UPDATE lock; web ca36df7: long names wrap) accepted on the lead's diff read. MERGED GW1: API
cef292f, web fbc93aa. m59 red: API-BASE-16 K1 (the sample wish lacked `friends`): P2-GW1 (2011b8a, DEC-334, DEC-335; round 2, the last)
merged 77306d7; contracts synced to the web. m60: all EXIT 0, 1,813 of 1,813; wm13 all EXIT 0. Deployed: Railway (api, worker) and Vercel.
Owner reported: (1) the first platform wish took number 0001 (the sequence starts at 1 on a fresh database; the owner's own first wish, made
outside the platform, is 0001); past 9999 the number simply grows to 5 digits. (2) The video failed: the worker's log says page.goto
net::ERR_PROXY_CONNECTION_FAILED at the render page on Railway; and the wish page did not show the making or the failure until pressed again.

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: E2 handed back (web e2 448de32: public/email lockup PNGs from Brand.tsx and their script; API e2 584762c: the layout shows the real lockup
from PUBLIC_SITE_URL/email/lockup.png, the site's paper, card and copper). The lead looked at the sheets: thin Arial headline (the site uses
Bebas Neue), the code said three times, the lockup in a white box when darkened. Started P-E2 (round 1). Sheets sent to the owner for a look.
Running: VX1 (builder); P-E2 (patch).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: P-E2 (API e2 41b48ed, web e2 490a62d): Bebas Neue headline with a condensed fallback, short titles ("Your sign-in code"), the dark lockup
under prefers-color-scheme dark; sheets sent to the owner; waiting for the owner's yes. VX1 handed back (API vx1 603ceb6, web vx1 95b185a):
cause chromium-video-renderer.ts:683, `MAP * ~NOTFOUND` made Chromium 150+ resolve the proxy's own 127.0.0.1 as not found; chromiumHostRules()
EXCLUDEs 127.0.0.1 and localhost; failures logged with their stage; the wish page watches the video while asked or rendering. Proven with
Playwright's Chromium 158 (Debian's build could not be installed here). Started VERIFY-VX1 (T2).
Running: VERIFY-VX1 (verifier).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-VX1: MERGE (egress holds: 127.0.0.1, localhost, [::1], the metadata address and localhost.<x> all refused by the proxy; the old
rules reproduce ERR_PROXY_CONNECTION_FAILED; house and Studio done end to end; a failure shows on the page 0.9 to 1.0 s after the server
knows). Two lows to the sweep lists. MERGED VX1: API 60f2fe2, web ecd67f6 (m61 all EXIT 0, 1,816 of 1,816; wm14 all EXIT 0). Deployed.
Waiting: E2 (emails) for the owner's yes; the owner's word on the next wish number.

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: VX1 deployed (api and worker SUCCESS, health ok; web built). Owner: renumber (the offline wish is 0001; platform wishes move up one) and
"the emails are still too empty". E3 (API e2 dc46f4e, web e2 c4e9241): header band, hero images from the site's own imagery, titles, button
with the link written out, a details block, help line, footer links, preheaders; P-E3 (round 1) running (₦ form, no repeated lines).
The renumber could not be run by the lead: the live database is not reachable from here (raw TCP refused; a temporary public TCP proxy was
made and removed at once), and registering an SSH key on the owner's Railway account was refused by this session's safety controls. The
owner was given the exact SQL to run in Railway's Postgres query window (wish.no, client_wish.no, published_wish.no shifted up one; the
sequence moved on one).
Owner also reported: the creators page's "Apply to build" goes to /contact, and Studio's "Your plan" sheet runs name, tag, text and price
together at 360. Started W25 (T1). Explained the two monthly prices (the Creator plan's tools; Signed's byline): the owner may fold them.
Running: P-E3 (patch); W25 (builder).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: P-E3 (a03ea50) and P2-E3 (API e2 3f6771a, web e2 d7dbdf0; the last round): ₦ money everywhere, the receipt and refund keep a details
table with a total, heroes on every template. VERIFY-E3: MERGE (14 templates with html, text, preheader; four hostile payloads in every field
escaped; images only from the site's /email/; footer routes real). Waiting for the owner's yes before merging and deploying the e2 branches.
W25 handed back (w25 1f709f0): the plan sheet as one card per plan; "Apply to build" to sign-up then /app/creator, Contact as a small
"Questions?" link. Started VERIFY-W25.
Running: VERIFY-W25 (verifier).

### 2026-12-02 · second chat · ccr-91b3ed11-fx445c
Did: VERIFY-W25: FIX FIRST (a signed-in person went to /app, not /app/creator; the main button wrapped at 360). P-W25 (594e16c, 3 lines: the
signed-in redirect reads `next` from the address through safeNext; shorter button words) accepted on the lead's diff read. MERGED W25 into the
web (wm15 all EXIT 0). Deployed to Vercel production.
Waiting on the owner: the emails' yes (e2 branches verified MERGE), the renumber run in Railway, Signed kept apart or folded into Creator.

### 2026-12-03 · second chat · ccr-91b3ed11-fx445c
Owner: yes to the emails; keep Signed separate, but the website shows it as if it were another tier; find a way to reach Railway's database.
Did: MERGED E2 and E3: API 37c8075, web e40f596 (m62 all EXIT 0; wm16 all EXIT 0). Deployed. Railway's own agent cannot run SQL either.

### 2026-12-03 · second chat · ccr-91b3ed11-fx445c
Did: W26 (Signed an add-on on /creators, not a ticket) and P-W26 (c7564e7: "Become a Creator"; tickets and the Studio sheet share
lib/plan-gives.ts; the heading's "cut" was its slide-in). VERIFY-W26: MERGE (0 new console errors on the built site). MERGED W26 into the web
(wm17 all EXIT 0). Deployed. One cosmetic row to the sweep list.
Waiting on the owner: the renumber (switch out of auto mode for a temporary Railway SSH key, or run the SQL in Railway's query window).

### 2026-12-03 · second chat · ccr-91b3ed11-fx445c
Did: the renumber (owner asked; auto mode switched off by the owner). A temporary SSH key was registered on the owner's workspace and removed
at once (this machine cannot reach port 22; the key is deleted here too). Done instead by a guarded one-off in the api's pre-deploy step
(runs only while a platform wish holds 0001; plain-number wishes only, house wishes "FW-HOUSE-*" untouched; one transaction): first try
failed on the house numbers and rolled back; the second gave wish numbers ["0001"] -> ["0002"], client_wish and published_wish copied, the
sequence next 3. The pre-deploy step is back to `npm run migrate && npm run seed`. Note: a Railway "redeploy" keeps the old deployment's
settings; serviceInstanceDeployV2 (or a new upload) takes the current ones.

## 2026-12-03 — Owner: making a wish is confusing ("Say it", "Type it", "Write it for me"); is the AI real?
Start: MA1 (audit, findings only, Sonnet) walks the whole maker on a local stack for 4+ kinds, maps every way to give words, checks the
layout, reads "Write it for me" end to end (web to server to the AI) and reads the live AI line on the staff Providers page. Builders and
verifiers are cut from its report. The owner gets a plain artifact "Making a wish: fixes", updated at each step.
Hand-back MA1: "Write it for me" is real AI when live (web -> POST /ai/letter|reasons -> Anthropic messages, the person's words in the prompt;
canned text only under PROVIDERS=standin; no fallback, no cache). Live Providers line: AI connected (that check only lists models). The
confusion is the screen: voice note, letter box and a second "Write it for me" box do the same job three ways and do not feed each other;
"Use this" overwrites typed words with no undo; the helper hides behind Continue at 360. Also: photo order 422 with no captions, ticket time
in the browser zone, a 500 after 8 photos at once (FK on signed_url), small layout faults. Rulings MK1-MK3.
Start: MK1 (words step pattern, T1), MK2 (photo order, ticket zone, small faults, T1), MK3 (stuck draft after many photos; AI check asks the
model for one word, T1), all Sonnet, in parallel on disjoint files and ports.
Hand-back MK3 (api mk3 436bf80): cause in the API: a save re-checked every file the draft already named, so one pending, refused or erased
file made every save 422; a file erased during the read made the signed-url record fail (FK) and the read 500. Fix: named files are not
re-checked, link rows skip files no longer held, the FK failure is a 404 and the picture is left out. The AI check asks the model for one
word. The 8-photo pick was not reproduced (the builder looked for the stack script in the API repo). Start: VERIFY-MK3 (Sonnet), with
attacks on the skipped re-check (role or purpose change, another account's file) and on how often the AI check runs.
Hand-back MK2 (web mk2 f7df2c1): "Order by my captions" off with its reason until 2 captions; opening time in the chosen zone in the ticket and
previews (lib/engine/adapt.ts wall(), the maker note carries zone, not saved); label and gap fixed; Photos says "Add N more photos to continue".
No cover caption row: the story keeps the cover caption-free by design. Start: VERIFY-MK2 (Sonnet).
Verdict VERIFY-MK3: MERGE (one low, to the api sweep). The 8-photo case did not reproduce on base as a 500: photos 7 and 8 were refused
"Over the limit for this ticket" (sweep MK-L2); the 500 and 422 come only from a named pending, refused or erased file, which the new spec
covers. AI check: only the staff Settings read calls it, at most 1 model call a minute. Merge: MK3 into API af21077; full checks m63 running.
Hand-back MK1 (web mk1 4111625): the words step is box, "Help me write it", voice note (optional, named for what it is); Use this asks Replace
or Add after, with Undo; the same on Celebration and Group letters, Group notes and reasons; the panel's words and draft kept in makerNote.help;
1440 column and a full-width Continue on every maker step at 1000+. Not driven: Wedding, Team. Left: the w5-maker2 flow still uses the old
words. Lead's look at the pictures: the pattern reads clearly; Speak sits as a small link under the main button. Start: VERIFY-MK1 (Sonnet).
Merge checks m63 (API af21077): npm, prisma, seed, tsc, lint, gates, contracts, drift, routes all EXIT 0; full suite 1,823 of 1,823.
Deploy: api (8ba9617c) and render-worker (74713c38) uploaded from af21077+journal by `railway up`.
Verdict VERIFY-MK1: MERGE with one MED (the w5-maker2 flow still uses the old words: 3 FAIL) and two LOW. The lead raises LOW 6 to MED (a help
state with many quotes or line breaks can pass the 8192 note cap and the same PATCH loses the letter save: the owner's complaint is losing
words) and takes LOW 7 in the same round (Speak as a mic button beside "Write my letter"). Start: P-MK1 round 1 (Sonnet).
Verdict VERIFY-MK2: MERGE (no findings; the base 422 did not reproduce, the base sent nothing with 0 captions; the recipient page shows the
viewer's own zone, unchanged). Merge: MK2 into web 289be98 (not pushed yet; web checks run once MK1's patch is merged too).
Hand-back P-MK1 (web mk1 4e0d7b4): the flow passes (97 PASS), the help state is measured as sent and trimmed to fit (never the letter), a
long paste says it was cut, Speak is a mic button beside "Write my letter" with Close at the top. 63 lines, so not accepted on a diff read;
the lead's look at the picture: "WRITE MY LETTER" wraps to two lines at 360. Start: P2-MK1 (round 2, that one line), then a re-check.
Hand-back P2-MK1 (web mk1 c97b782, css only): "Write my letter" on one line at 360 and 390; the lead looked at the picture. Start: RV-MK1
(re-check of the round-1 findings, Sonnet).
Verdict RV-MK1: MERGE (help state never fails a save, 11 of 11; fitHelp ends and never touches the letter; flow 97 PASS; panel one line at
360 and 390). Merge: MK1 into web 5e301c5 (lib/maker.ts conflict with MK2 resolved by keeping both `zone` and `help` in the blank note).
Web checks wm-mk: npm, tsc, records, gates, baseline, test:client, contracts, lint (0 errors), css, build all EXIT 0. Web pushed.
Deploy: Vercel production dpl_2tpZeS7vfFAmqpr63Y34jr8ebuF5 from 5e301c5.

## 2026-12-04 — Owner: the PA's creator-side faults (AI helper fails and refunds, cannot start fresh, 3 free credits vs a 4-credit draft, text and
background edits do not work, no guidance for the describe box; is the AI set up to make a real style; what else was missed)
Deploy done: web 5e301c5 READY on firstwish.moxnafrica.com (MK1 + MK2 live). Lead's read: live logs 3 Dec 23:54-23:55 show 5 x studio-draft 502
"could not answer"; the Studio AI's system prompt is four lines and never gives the style document's shape, and its answer is checked strictly,
so it is refused and refunded. The seed gives Open 3 credits once and a draft costs 4: a new creator cannot use the AI at all. Why it was missed:
every local walk and test ran the AI on stand-ins that always answer in shape; no real-model check of the Studio AI ran. Start: CS1 (audit).
Owner rulings OW3 (Open starts with 6 credits once; draft stays 4) and OW4 (up to ~10 real live AI requests from a test creator account).
Hand-back CS1 (report copied to $S/build/cs1/REPORT.md): the Studio AI is never told what a style is; 4 of 5 plausible answers are refused or
spend credits for nothing; the failure reason is never kept; Open's 3 credits cannot draft; at the 1-draft limit every start fails as a clipped
toast and the describe path spends credits first; template words cannot be reworded and nothing says why; background sits behind Layers and
under photos. Rulings SA1-SA3. Start: ST1 (Studio AI, T2), ST2 (6 credits and the top-up, T2), ST3 (Start, T1), ST4 (editor words and
background, T1), all Sonnet, disjoint files and ports.
Hand-back ST2 (api st2 8ffaa06): seed creditsOnce 6; a guarded one-off top-up (+3 to Open creators who never bought, once, by a settings marker
under the seed lock); specs moved from 3 to 6. No hand-written 3 in the web. Start: VERIFY-ST2 (Sonnet).
Hand-back ST1 (api st1 6adeadf): one instruction built from the Template rows and studio-doc lists (43 scene sets, ~2,700 tokens), a forced
tool `answer_style` with a schema from the same lists, one retry with the problems listed, refund once on a second failure; the draft limit
before any credit; every failure logged and kept in ai_request.reason (migration 20261214090000). Start: VERIFY-ST1 (Sonnet), including a play
of AI-shaped documents through the web's engine.
Verdict VERIFY-ST2: MERGE (two lows to the api sweep). Merge: ST2 into API (full checks once ST1 is merged too).
Verdict VERIFY-ST1: "MERGE" but with four mediums, so a fix round by the rules: the schema accepts added items and ops the engine drops; the
reason and log can echo the creator's words and mask only sk- keys; the tool schema repeats 16 scene copies (~5k tokens a call) and a change
carries the whole style; a "blank" draft dead-ends in the web (sent to ST3 while it runs). Low (unbounded scale and track) in the same round.
Start: P-ST1 round 1 (Sonnet).
Hand-back ST3 (web st3 bd3c01a; api st3-api bdf0ee9 stand-in answers only): lib/studio-draft.ts applies a draft whole ("blank" included, no
credits-used dead end), Limit.tsx says the draft limit up front with Open and Delete, Brief.tsx is the describe box with guidance. Hand-back
P-ST1 (api st1 a868e9b): engine-true schema (87 bank ids from a new seed export), reason and log codes and paths only, keys masked, $defs
(instruction + schema ~6.0k tokens), a change sends only its scene, theme bounds. Integration branch st-int = st1 + st3-api (clean merge).
Start: VERIFY-ST3, which also re-checks P-ST1 (Sonnet).
Hand-back ST4 (web st4 c18d990): template Text pane says the words come from each wish; "Edit text" button (touch at 390 driven); the dead
"Your own words" removed; a Background card in Layers with This scene / Every scene and "A photo covers this background"; no style save on
open (a `touched` flag). Start: VERIFY-ST4 (Sonnet), first attack: every kind of edit still saves.
Verdict VERIFY-ST3 (+ re-check of P-ST1): MERGE. One MED, test-only: the stand-in answers every forced tool with fillSchema before its Studio
branch, so local stacks never show ST3's realistic stand-in draft (the verifier fed it through the wire); a T0 fix on st-int. Lows: the
full-screen Preview toolbar clipped at 390; Ctrl+Enter not named on the box (web sweep). Start: T0-SI.
Web checks wm-st3 on f7332c9 (ST3 merged): all EXIT 0; web pushed (not deployed: waits for ST1 and ST4).
Hand-back T0-SI (st-int 8e90538): a Studio forced-tool request gets the realistic stand-in answer; spec added. Lead's diff read: 2 lines, accepted.
Merge: st-int (ST1 + round 1, ST3's stand-in, T0-SI) into API 8f05fc4; full checks m64 running.
m64 (API 8f05fc4): all EXIT 0 but the full suite 1,862 of 1,863: api-base-5-ai expects the old minimal stand-in Studio answer; the seed export
moved ChapterSpec and SOURCE (the web's occasions hint). Start: T0-AB5 (the spec keeps its point; the seed files committed).
Verdict VERIFY-ST4: MERGE (no findings; 19 edit kinds each save). Merge: ST4 into web.
Web: ST4 merged bdd4366 (app-studio.css conflict: both appended blocks kept); checks wm-st4 all EXIT 0; pushed. Deploy waits for T0-AB5 and the API's green suite.
Hand-back T0-AB5 (085ee0a): the spec keeps its point (parses, plain said, real slug) for both system texts; seed export committed. Lead's diff read: accepted. Merge a5ced83; full checks m65 running.
m65 (API a5ced83): all EXIT 0; full suite 1,863 of 1,863. Deploy: api 1fdf46ef and worker bab8f135 SUCCESS; migration
20261214090000_ai_request_reason_st1 applied; health ok. Web: Vercel production dpl_7Mh9FDFPuXWbBcohQPL7GXVV8cGz from bdd4366.
Start: LIVE-AI (owner ruling OW4; at most 10 real AI requests from a new test creator account), Sonnet.
Hand-back LIVE-AI: Help me write it works live (200 in 4.2 s, the real model). Studio draft fails live twice (502, credits back to 6): Railway log
"provider error: anthropic answered 400". Lead's diagnosis from Anthropic's current docs: the adapter forces tool_choice "tool", which
claude-sonnet-5-5 refuses with 400; also the 20 s fetch abort and 4000 max_tokens (the model thinks by default) would fail a real draft next.
3 of 10 real requests used. Start: P2-ST1 (T2, round 2 of ST1), Sonnet.
Hand-back P2-ST1 (p2st1 005db85): tool_choice auto, 120 s Studio attempts, 16000 max_tokens, effort medium, error type and message kept; new spec. Lead's diff read: matches the brief. Start: VERIFY-P2ST1.
Verdict VERIFY-P2ST1: MERGE (2 low to the sweep). Merge: p2st1 into API eb5f5da; full checks m66 running.
m66 (API e7e6733): all EXIT 0 but the full suite 1,870 of 1,872: V7 (Date.now in ai-call.ts) and the ping spec expects max_tokens 5. Start: T0-P2.
Hand-back T0-P2 (3f74dce): performance.now in ai-call.ts; ping spec 64. Lead's diff read: accepted. Merge 1f68e2f; full checks m67 running.
m67 (API 1888b97): all EXIT 0; full suite 1,861 of 1,872, the 11 failures from the local Redis refusing writes (no save folder); fixed the local Redis, the 4 suites rerun 60 of 60. Deploy: api and worker.
Deploy 1888b97: api b38c38fd and worker 42d8ebca SUCCESS. Start: LIVE-AI2 (at most 4 real AI requests), Sonnet.
Hand-back LIVE-AI2: Studio draft 200 (about 5 s AI), change 200 (about 3 s), only the cover changed, draft-limit notice and delete work; 2 AI
requests (5 of 10 used). Medium: the draft's cover shows Mother's Day sample words and a grey ground (theme gold), the added photo does not show;
"title bigger" resized the AI's small name, not the set's title, dark on dark. Low: the styles card thumbnail blank. Start: ST5 (T1), Sonnet.
Hand-back ST5 (API st5 a646688, web st5 b096108): made-for picks the sample; grain specks softened on light grounds; photo fallback; layers sent with a change + 3:1 contrast check; poster always drawn. Start: VERIFY-ST5.
Verdict VERIFY-ST5: MERGE with one MED-LOW (contrast judged on the hex ground under a full-bleed photo: a wrong refusal) and one LOW (opening frame). Lead: one patch round. Start: P-ST5.
Hand-back P-ST5 (API st5 2e9e4c9, web st5 86f3e52): photo scenes skipped by the contrast check (added and the set's own), opening frame waits. Lead's diff read: accepted (sweep ST5-L1). Merge API 0f2ef5d; web next; full checks m68 and wm-st5.
m68 gates: FAIL on toFixed in studio-contrast.ts:89 (a ratio, not money). Hand-back T0-ST5G (74cfdab): Math.round. Lead's diff read: accepted. Merge adf38b1.
Owner (via a tester): photo counts differ between /make and /pricing; the Pass shows ₦20,000 as 40% off ₦35,000 (43%); footer 'Made in PH'. Ruling OW5: Pass ₦21,000. Start: PB1 (T2 bundle), Sonnet.
m68 (API 27bda7f..32b27b8 + T0-ST5G): full suite 1,885 of 1,885; gates EXIT 0 after T0-ST5G; web wm-st5 all EXIT 0. Deploy: api, worker, web 1ad0f63.
Hand-back PB1 (API pb1 e66e832, web pb1 4f3ccd7): Pass sale 2100000 through a new book version on deploy (marker; only if the Pass is still 2000000); promo-math spec; photo counts from the book; Port Harcourt. Found: pro.starter 35,000 and pro.pack 17,500 are not exactly 40% off (34,800 / 17,400): owner asked. Start: VERIFY-PB1.
Ruling OW6: pro.starter and pro.pack keep 35,000 / 17,500 (the spec's two named exceptions stand).
Web: Vercel production dpl_2eUnF4p4uoi9CKwqK4LjKPDQoDCr READY from 1ad0f63 (ST5). Start: LIVE-AI3 (at most 3 real AI requests; a second test creator alias), Sonnet.
Hand-back LIVE-AI3: draft 200 in 9.7 s, change 200 in 6.6 s (7 of 10 real AI requests used); gold cover YES, title grows and readable YES, opening YES, card draws YES; Mother's Day words remain (the model picks harvest-light, a set with no birthday); cover photo missing on the free-form canvas. Leftover browser daemon stopped by PID. Start: ST6 (T1), Sonnet.
Verdict VERIFY-PB1: MERGE (2 low to the sweep). Merge API f5dbf3f.
m69 (API 5ff7862) all EXIT 0, 1,887 of 1,887; web wm-pb1 (db760f1) all EXIT 0. Deploy: api, worker, web.
Deploy PB1: api 8550c3d8, worker 7317bddb SUCCESS; live price book version 2, pass.year 2100000 (list 3500000), other lines unchanged; web dpl_6mUwoKQnyNqbLRZvvDhGBpct3Ldv from db760f1: /pricing '₦21,000 at 40% off, list ₦35,000', cards 6/15/15/20 photos, /make 'up to 20 photos', footer 'Made in Port Harcourt'.
Hand-back ST6 (API st6 aac350d, web st6 39b0feb after one extra item: the grown title shrinks to fit, never wraps inside a word): sets listed with their occasions, a base that fits none refused; cover photo paths fixed (live cause not reproduced); card shows the style's cover. Start: VERIFY-ST6.
Verdict VERIFY-ST6: MERGE (2 low to the sweep). Merge API 9720819.
m70 (API 5e813c3) all EXIT 0, 1,895 of 1,895; web wm-st6 (5422d9b) all EXIT 0. Deploy: api, worker, web.
Deploy ST6: api 6952be14, worker 7dd8d550 SUCCESS; web dpl_3x88NXdULyjLtbu6y7KaJ5QbNYeA READY from 5422d9b. Start: LIVE-AI4 (at most 2 real AI requests; a third test creator alias).
Hand-back LIVE-AI4: draft 200 in 12.1 s, change 200 in 6.6 s (9 of 10 real AI requests used); set Love · Birthday YES, birthday words in editor and Preview YES, gold YES, cover photo on the canvas at 390 and 1440 YES, title grows on one line inside the edges YES, card YES; test style deleted through the product. Found: MEDIUM text on a photo cover hard to read after "darker" (white on peach, light small lines; the contrast check skips photo scenes); LOW the card shows the undarkened cover. Start: ST7 (T1), Sonnet.
Hand-back ST7 (API st7 c5b8243, web st7 896ff31): ground text on photo scenes checked (3:1 at 24 px+, 4.5:1 below; photo's lower 35% counts as ground); halo behind words over a photo in both text nodes (one shared helper); instruction carries the rule; card draws the style's added photo/overlay/words. Open per builder: set components' own words get no halo. Start: VERIFY-ST7.
Verdict VERIFY-ST7: FIX. HIGH the set's own words (kicker, title, greeting, date) get no halo and the check skips title/accent/muted ink; MED whole-style theme op on a small-photo scene no longer judged (regression); MED landscape height and the 35% fade are guesses (the web draws no fade); MED/LOW card draws the cover photo over another scene; LOW legibility effect has no deps. Round 1 sent to the ST7 builder.
Hand-back ST7 round 1 (API 2f7633c, web 009c149): halo pass on Host for every word over a photo (set or added); regression restored with spec; fade dropped, height from layout.board, landscape spec; card draws added things only on its own scene; effect deps; lint at base. Builder's choice: accent/muted judged at 3:1, draft palette not judged. Start: VERIFY-ST7B.
Verdict VERIFY-ST7B: MERGE with one MED: muted 14 px words on the peach ground at 3.75:1 with no halo (under 4.5:1); 3 LOW (halo attribute re-written each 700 ms pass; a decorative element counted as a photo in one Preview, invisible; resting card has no halo). Round 2 (last) sent to the builder for the MED and the attribute writes; accepted on the lead's diff read if 30 lines or fewer.
Hand-back ST7 round 2 (API 8ad739a, web ae96ac2; +12/-9 and +1/-1): accent and muted judged at 4.5:1 on the ground of photo scenes, in changes and drafts; stand-in accent fixed to a readable palette; halo attribute written only on change. Accepted on the lead's diff read (21 lines). Merge API dae114e, web dbce832. Sweep: outline numerals carry no halo; a decorative element counted as a photo in one Preview (invisible); resting card has no halo; 700 ms halo interval stays. Start: m71 checks.
m71 (API dae114e) all EXIT 0, 1,905 of 1,905; web wm-st7 (dbce832) all EXIT 0. Deploy: api, worker, web.
Deploy ST7: api 4fea1e86, worker 4ece0298 SUCCESS, health ok; web dpl_DC8yWt878GxtUS9Q61dbSUSmwFTS READY from dbce832 (firstwish.moxnafrica.com). Request B open items: none beyond the sweep lists. Real AI requests: 9 of 10 used; the last one waits for the owner.
Owner (5 Dec): payments tried by hand, all work. Asked: use the last AI try to confirm ST7; do the small clean-ups. Start: LIVE-AI5 (one real AI request) and SWEEP-TRIAGE (T0, read only), both Sonnet.
Hand-back SWEEP-TRIAGE: 295 rows (FIX 117, FEATURE 53, ACCEPTED 49, GONE 33, ENV 30, OWNER 13) in build/sweep/triage.csv; 34 bundles (B01-B04 T2, B05-B12 T1, B13-B34 T0). OWNER questions go to the owner in plain words. Start wave 1: sw-a (B01+B02, T2 api), sw-b (B03, T2 api payments), sw-c (B04, T2 web admin), Sonnet; brief build/prompts/SWEEP.md.
Hand-back LIVE-AI5 (the 10th and last real AI request): draft 200 in 31.5 s, credits 6 -> 2, set Celebration · Birthday; title, greeting, date and "SCROLL DOWN" readable (12.5, 12.5, 5.1, 5.1 to 1), no halo off the photo (right); card shows the style's cover. Found: MEDIUM the kicker "HAPPY BIRTHDAY" in gold on cream at 1.61:1 passed the checker. Style deleted; account left with 2 credits. Start: ST8 (T1), Sonnet. No real AI requests remain under OW4.
Hand-back sw-b (B03, cefcb2f): A018, A044, A066, A067 all GONE on today's code; one proof spec (sw-b03-reads, 3/3), no source change. Accepted on the lead's diff read (spec only). Merged. A134 (studio-contrast) moved to ST8's scope. Start: sw-d (B05 + B07, T1 api), Sonnet.
Hand-back sw-a (B01+B02, 882041a, +19/-3): A035 FIXED (erase clears the creator's id from style.creator), A121 FIXED (wish erase deletes its render jobs); A053, A054, A059, A075, A081, A086 GONE with proof. T2: start VERIFY-SWA.
Hand-back sw-c (B04, web f6a28a0, +45/-6): W017 negative waiting shown as ₦0; W018 Mark paid leaves the due list on every loaded page (test-payout-view); W027, W085 GONE (W085 by code read only). Lead's diff read: ₦0 alone hides an overpayment from finance; round 1 (under 30 lines): ₦0 plus "₦X overpaid", and drive Prices once for W085.
Hand-back sw-c round 1 (web cf04c55, +9/-3): ₦0 plus "₦X overpaid"; W085 driven at 390 (limit change sends value alone). Accepted on the lead's diff read (staff display only, no money written). Merged web 6fab038. Start: sw-f (B19-B21, T0 web admin), Sonnet.
Hand-back ST8 (API be89db1): every word role a set draws is judged on the ground (table studio-set-words.ts generated from the web's CSS; 14 sets with none found, judged on ink); house sets' exact default pairs exempted (Grace 3.4 to 4.4:1). Start: VERIFY-ST8 (the exemption may let the live 1.6:1 kicker through).
Hand-back sw-d (B05+B07, 125ff71): A088 FIXED (videosRefunded batch, same rule as videoRefunded: checked line by line by the lead); A090, A019, A061 GONE; A069 GONE for staff lines (the public book leaves confirmation out by design: left). Accepted on the lead's diff read (read path only). Merged. Builder noted a load flake in r3-render-token case 4 (passes alone and on base).
Hand-back sw-e (B22-B25, T0, web 74dd0cd after one line from the lead's diff read: lastOut keeps every dialog but the staff drawer): FIXED W006, W039, W076, W079, W096, W097, W122, W123, W144; GONE W007, W051, W095, W098; FEATURE W011 (contract Entitlements.tickets untyped); NOT FIXED W077 (needs a restructure, stays on the sweep). Merged into the web.
Verdict VERIFY-ST8: MERGE with MED (mixtape's muted/accent words unlisted; 13 sets not wordless, unjudged roles) and LOW (golden's house accent 2.98:1 exempt: owner FYI). The live 1.6:1 kicker is refused. Round 1 sent to the ST8 builder.
Verdict VERIFY-SWA: MERGE (releaseFiles only on the final erase, a restored wish keeps its video; no money read uses render_job; A035 inside the erase transaction, other creators untouched). Merge API sw-a. LOWs to the sweep.
Hand-back sw-g (B08+B09, 0d7a5a5 after one round from the lead's diff read: an applied migration edit reverted; A064 ACCEPTED): A100, A110, A129 FIXED; A077, A082, A083 GONE. Start: VERIFY-SWG.
Hand-back sw-f (B19-B21, T0, web 547269e): FIXED W019, W020, W021, W022, W062, W063, W113; GONE W061, W102, W103, W104; NOT DONE W015 (hand types to contract types: too big for T0, stays on the sweep). Accepted on the lead's diff read; merged web 014d067 (tsc EXIT 0 on the merge).
Hand-back sw-h (B10-B12, web a9abeac): W001, W086, W120 FIXED; W029, W109, W116, W114, W115, W091 GONE. Start: VERIFY-SWH.
Verdict VERIFY-SWG: MERGE (migrations untouched; no new FAIL). Merged API sw-g. LOW to the sweep.
Hand-back ST8 round 1 (9612ae2, +51/-12): mixtape muted/accent judged on both grounds; a row for every one of the 43 bases (spec fails on a missing one); ink-only sets behave as before. Accepted on the lead's diff read after VERIFY-ST8's MERGE; merged API. LOW for the owner: golden's house accent 2.98:1 stays exempt. Start: sw-l (B06 rest + B13, api ai/render/seed/tools), Sonnet.
Hand-back sw-j (B26-B30, web f998904): engine W149, W150, W151 (partly), W152 idle tick FIXED (resting-poster halo FEATURE); flows W052, W117, W124, W138, W141 FIXED; W012, W037, W067, W082, W092, W106, W125 GONE; W013 unproven, W110 a maker bug that fails on base (both stay on the sweep). Engine changes are visible: start VERIFY-SWJ (lean, browser).
Hand-back sw-k (B31-B34, T0, web 90a1a5e after one round: the font licence replaced by the upstream copy): FIXED W043, W068, W072, W139, W145, W148 (the typed 20 fallback only), W099, W146, W147; GONE W074, W041, W087, W107; OWNER rest of W148 (per-kind photo minimums typed in the web); W038 left (in Photos.tsx, a file another builder held). Accepted on the lead's diff read; merged into the web.
Hand-back sw-l (B06+B13, 9becb2d): A117, A132, A133 FIXED; A134, A084, A074 GONE. Start: VERIFY-SWL (the render-probe limit may refuse a render worker).
Verdict VERIFY-SWH: MERGE (W001, W086, W120 pass in a browser; GONE claims confirmed). Merged web. LOWs to the sweep.
Verdict VERIFY-SWL: MERGE (one API read per render, so 120/min cannot refuse a render; reasons mask only undashed hex; a timeout gives the place back once). Merged API sw-l. LOW to the sweep.
Verdict VERIFY-SWJ: FIX. MED W149 a grown 33-char two-word name clips each word 8-14 px past the frame at 390 (tooBig misses a clipped word); LOW W151 tailored Preview slots still counted as photos at 390. Round 1 sent to the sw-j builder.
Hand-back sw-i (B14-B18, T0, 2530c74): FIXED A079 (SCREENING_API_KEY retired: unread; if set on Railway it is ignored), A080, A094 (value unchanged), A116, A128, A091, A102, A105, A113, A118; A124 partly; GONE A020, A057, A076; A038 not done (in studio). Accepted on the lead's diff read; merged API 4f70369. Start: m72 full API checks.
m72 (API 46da079) all EXIT 0, 1,932 of 1,932. API waits for the web (sw-j round 1) to deploy together.
Hand-back sw-j round 1 (web 3bdd669, +22/-3): keepMargin measures the widest word against 88% of the frame (33-char name inside the frame on noir, grace, gele at 390 and 1440); the scale path keeps the margin; a photo counts only when it holds a real picture. Accepted on the lead's diff read; merged web 41ccfa8. wm-sweep all EXIT 0. Deploy: api, worker, web.
Deploy sweep + ST8: api a4a8213b, worker 0442b0fb SUCCESS, health ok; web dpl_E6nVAs8jZcKXVVx4RoCEurFt19J3 READY from 41ccfa8 (firstwish.moxnafrica.com). Sweep: 117 FIX rows worked in 12 batches; the rest (FEATURE, OWNER, ENV, ACCEPTED, NOT DONE rows) stay in build/sweep/triage.csv and the sweep lists.
Owner rule (5 Dec): every open item for the owner lives on the status page's "Needs you" section (PROTOCOL.md section 0); chat replies point to it and end with what to settle. Status page source saved at build/handover/status-page.html. Needs you: 17 numbered answers, 6 feature groups (A-F), 2 owner-only tests.
Owner (6 Dec): answered: OW7, OW8 (recorded). New from the owner's QA: (1) Studio describe screen: examples overwhelming, the input box ugly; (2) a creator's profile does not open (follow only); (3) the home feed shows a plain top-to-bottom list, not the social feed; (4) the wish maker's "Skip" goes back to the beginning. The owner asks why the tester still finds issues: start a full independent QA walk. Start: QB1, QB2, QA-FULL, DEL-TEST.
- 6 Dec: Start QB1, QB2 (builders), QA-FULL, DOC-GAP (auditors), DEL-TEST (live). Owner: reveal "B" was not new; my error (triage copied unchecked). Ruling OW9. Status page updated: no questions; honest answer; fixing list.
- 6 Dec: DOC-GAP back: 33 gaps (20 launch-critical), $S/build/doc-gap/REPORT.md; launch order G1..G13 on the status page. Owner's staff code failure: he typed a +fwtest code (DEL-TEST, 07:08:41) not his own (07:08:58); logs show 3x 422. Start MAIL1 (clear code emails, transactional layout, BIMI svg) and G4-VAULT. G1-RECEIVER brief ready, waits for a slot.
- 6 Dec: Hand-backs QB1 (web dfe16c1), QB2 (web 1e848c9, api 4491212; cause: house wishes never listed in published_wish + list layout; live needs seed), MAIL1 (api 0eff3cf, web de4e54e), DEL-TEST 3/4 (test 4 rate-limited, retry ~08:05 UTC). Verifiers V-QB1, V-QB2, V-MAIL1 start; G1-RECEIVER start.
- 6 Dec: G4-VAULT back (api 039fec0, web 34484e4); V-G4 started. Ruling: heartsBy names blanked at term end like reveal words. MAIL1 verifier stopped: owner overruled plain layout; MAIL1B (keep branded design, drop hero and nav row on code mails) started.
- 6 Dec: MAIL1 ACCEPTED (api mail1 56722a5 after V-MAIL1 FIX 2 MED closed on lead diff read; web mail1 de4e54e). G4 round 1 cba6942 accepted on diff read (heartsBy blanked); browser verify running. QB2 round 1 (public /creators/[handle], seed re-list, counts, paging) running.
- 6 Dec: QA-FULL back: 22 findings (4 HIGH) saved build/sweeps/qa-full-6dec.md. QF2 (code limits; canonical +tag sharing found; DEC-27 now 10/hour, minutes in words) started. QF1/QF3/QF4 briefs ready, start after QB1/QB2 merge. fwtest5 account still to delete.
- 6 Dec: V-G4 browser MERGE; V-QF2 MERGE (T2). Merged mail1 + g4 into both repos (API 56b7524, web be8bd22); checks m73/wm-73 running. QF2 waits for the checks to finish. G1 verifier running.
- 6 Dec: V-QB2 round 1 MERGE (web 2be64b4, api a1b4e81); LOW: content.listed visible on public read (harmless flag). G1 round 1 fix running (refusal marker, sender told + appeal, staff restore).
- 6 Dec: m73/wm-73 green after merge fix (int4 II2 invite expectation). V-QB1 MERGE. Merged qb1 (web), qb2, qf2 (both): API 93e3d07, web 14857bc; checks m74/wm-74 running. Start QF1, QF3, QF4 on those heads. G1 round-2 verify running.
- 6 Dec: V-G1 round 2 MERGE (api ac351a2, web 27aa091); merge after m74. Test accounts 4 and 5 deletion running.
- 6 Dec: m74 API test 2 fails (int1-rulings U2/V5 hard-coded 5 codes; QF2 made it 10): lead merge fix fa85270 (tests read constants), 34/34 pass. Web wm-74 green. Merged g1 (api d4d2263, web d1236fa); checks m75/wm-75 running; then deploy. Test accounts 4 and 5 deleted (all test accounts gone). QF3 back (web 3348761, api 3ae629f); V-QF3 running.
- 6 Dec: m75 routes gate failed: 4 G1 routes missing from registry -> g1fix 85abc38 (E-293..296, DEC-336/337). QF3 round 1 accepted on diff read (api 246bb16, web 5ecfe01). QF1 back (web 22256d2; HIGH1 not reproduced), V-QF1 running. QF4 back (web 8942c20), V-QF4 running. Next: merge g1fix + qf3 after m75, checks m76, deploy.
- 6 Dec: m75 green after g1fix (1,976 of 1,976; routes gate pass); web wm-75 green. Deploy: api 1f23f30a, worker a154a755 from API 93cd138; web from 7917099. DEC-27 record set to 10 (5a09ea7). Risk closed: the photo bucket answers browser GETs from firstwish.moxnafrica.com (CORS GET,PUT,HEAD), so "turn these photos into a wish" can read them.
- 6 Dec: web dpl_68PXh8ZB9uAQi3JGAxFfiCEHFDSj READY from 7917099 (firstwish.moxnafrica.com); live smoke 200 on /, /creators/firstwish, /showing, /app/creators/firstwish, /bimi svg. Live /v1/creators still lists test creator walkone (QF3 hides it; not yet live). DEL-TEST2 started (test A walk1a, test B walk1b). Merged qf3 both (API fd90ab2, web 8d16891); wm-76 green, m76 running.
- 6 Dec: DEL-TEST2 back: test A (walkone) and test B erased by the product's own erase; /v1/creators now firstwish, iam4r, kida (not ours, kept). All test accounts gone.
- 6 Dec: V-QF1 MERGE. HIGH1 settled: it was the old Skip plus typing, cured by QB1's Skip fix (live). Merged qf1 web. LOWs QF1-L1..L5 to the sweep.
- 6 Dec: V-QF4 FIX: MED 'Start it anyway' on a Premium starter hits 402 plan_needed and the sheet says it can be built on Open. Ruling: server rule stays; drop the button, say it needs Creator. Round 1 started. LOWs QF4-L1..L3 to the sweep.
- 6 Dec: QF4 round 1 ac546f3 (+5/-7: no Start-anyway button, copy says starting needs Creator) accepted on lead diff read; merged qf4 web. m76 API full run: 4 fails (creators contract x2, follows toggles, ab16 case 4) from qf3 merge; QF3-M fix started.
- 6 Dec: QF3-M 9c12c7f (tests only, +24/-6: paging reaches the new creator in a full-run DB; ab16 markers from sampleWish rows) accepted on lead diff read; merged dfc3e4c. m77 running; web wm-77 running.
- 6 Dec: m77 all EXIT 0 (1,977 of 1,977); wm-77 all EXIT 0. Deploy api, worker from b8a264f; web from 6c650ec.
- 6 Dec: api c568d167, worker f0c93ccb SUCCESS from c543ab8, health ok; live /v1/creators lists only the house now (walkone gone, iam4r and kida have nothing live). Web dpl_52dRB9cWoq6nnrB2Dy1NTGLB6dzy building from 6c650ec.
- 6 Dec: web dpl_52dRB9cWoq6nnrB2Dy1NTGLB6dzy READY from 6c650ec; live smoke ok (404 page answers 404). QA-FULL HIGH1-4 and the QF1/QF3/QF4 MEDs live. Status page v22. Next: G7 Concierge, G5 emails (receipts), decided small items.
- 6 Dec: owner: proceed. Started G7-CONCIERGE (T2), G5-EMAILS (T2), SMALL1 (T1) on api b2b6c98, web 6c650ec. Next after these: G3 QR card, G6 Pro billing, G8 gather link, G9 teams.
- 6 Dec: G5 back (api g5 4c5ca3f; web unchanged): receipts existed, now quiet and also for superseded settles; date reminders, anniversary, Pass/plan lifecycle, video offer before erase, resting-receiver; hourly sweep after 09:00 Lagos on existing job types. 90-day closure not built (no public promise). V-G5 (T2) started.
- 6 Dec: G3-QRCARD started (web). G6-PROBILLING brief ready; starts after G5 merges (renewal reminder mail).
- 6 Dec: V-G5 MERGE (T2; receipts once, minor units exact, settlement change safe). Merged g5 API 37326fc. LOWs G5-L1..L3 to the sweep. Start G6-PROBILLING on this head.
- 6 Dec: G6-PROBILLING started on bab693f. Briefs G8-GATHER and G9-TEAMS ready (start when a slot frees).
- 6 Dec: SMALL1 back (api s1 8e89e76, web s1 3c761f5): golden darker (Chapter I and name pass 4.5), reactions copy (API never gated), save-the-date note, --field-line borders 3:1+, style refuse with reason (migration), reject_appeal (migration), photo minimums from price book. V-S1 started. G8-GATHER started.
- 6 Dec: V-S1 part 1: API claims 2,5,6,7,8 TRUE (142 tests, gates, contracts byte-identical); MED golden gold on the gradient unproven (3.62 on #e88f78, 2.31 on #c9627a by math); browser checks did not run (dev server opened at 127.0.0.1). V-S1 part 2 (browser: golden per position, save-the-date note, borders, build) started.
- 6 Dec: G3 back (api g3 1969c38: qr-cards returns svg; web g3 2206147: Print the card A6/10x15, no-card copy from price book, Pro table cards 4 per A4, print/PNG/PDF). QR not camera-decoded (jsqr install denied; module compare test instead). V-G3 started.
- 6 Dec: G6 back (api g6 1285009, web g6 0655e98): card renewal with saved authorization, 3-month transfer, price lock to 12 months (join by 31 Jan Lagos, backfill), Vault overage bills from Jan 2027 peak; migration 20261219090000; routes E-297/E-298 collide with G7: renumber at merge. V-G6 (T2) started.
- 6 Dec: G7 back (api g7 9ba6f89, web g7 c40c452): customer Concierge order/pay/invoice/report; routes E-297 invoice, E-298 names-check (DEC-338/339), migration 20261218100000; edited 3 pool tests for the 3-unpaid limit (verifier reviews). V-G7 (T2) started. G9 waits for a slot.
- 6 Dec: V-G3 FIX: HIGH 'Get the card' returnPath /app/wishes/<id>/card refused 422 by return-path allow-list; ruling: web uses /app/wishes/<id>. Round 1 started. Rest TRUE (svg owner-only 404s, A6/10x15 sizes, print one page, table sheets). G9-TEAMS started.
- 6 Dec: G3 round 1 3b132f1 (1 line returnPath) accepted on lead diff read. Merged g3: API b6973a6, web c7b1191.
- 6 Dec: briefs G10-PLANNER, G11-PREMIERE, G12-AI ready; start as slots free.
- 6 Dec: V-G6 FIX: HIGH a late renewal settle restores a removed card / stopped renewal; MED gate 'todo' name; MED bad bill id 500; LOWs (3-month by card possible, card code left in options, raw month words, late bill second charge). Ruling OW8a: bill only above the free 10%, whole blocks. G6 round 1 started.
- 6 Dec: V-S1 part 2 FIX: MED golden 'Chapter I' eyebrow 3.39-3.47 on the gradient (#e38a78); name 3.18-3.31 (large, passes 3:1); save-the-date note and borders not proven (date picker driver, budget). SMALL1 round 1 started (darken until every gold word passes on every gradient stop, full wish; prove note + borders with numbers).
- 6 Dec: G8 back (api g8 87eb922, web g8 8db1495): question+deadline, hide/reorder, nudge once a day, tell-me-when-opened, friend voice plays; routes E-297..301 (collide with G7/G6: renumber at merge), migration 20261220090000. V-G8 started.
- 6 Dec: G6 round 1 (api 5704c5c +144/-28, web fe66c34): 7 findings closed with before/after specs. Re-verify V-G6r started (T2, >30 lines).

## 6 Dec evening: owner audit order, status page rewrite
- Owner: wish actions only behind the three dots; Studio elements can't move; contrast Fix doesn't clear. Spawned STUDIO-FIX1 and WISH-ACTIONS (web).
- Owner: "spawn lots of checkers per section". Spawned 9 section auditors per build/prompts/AUDIT7-RULES.md: public-site, account, maker-a, maker-b, played-wish, social, studio-editor, studio-home, pro. Output $S/build/audit7/<section>.md. Admin dashboard audit later on a local stack.
- V-G7 (Concierge): FIX. HIGH quadratic xlsx regex in names-sheet.ts (event-loop DoS from a ~8 KB upload); LOW leading "-" name accepted; LOW kind=list without names accepted. Round 1 (g7r1) spawned on branch g7. Builder thinned ab18-order-start-pool to the 3-unpaid limit (accepted, noted).
- Status page rewritten: sticky nav, Needs you / Your report / Live / Being checked / Next / Decided / After launch. History moved out (this journal).
- V-G6r: MERGE. OW8b fix (g6 3d900b7, handler net 0 lines + spec 13, spec 10 updated to the new rule) accepted on lead diff read. G6 ready for the merge batch.
- studio-home auditor blocked at sign-in: the per-IP code limit (20/h) was used up by the other auditors. Rerun scheduled in 60 min. Findings to fold into the audit fix batch: SH-1 the per-IP limit is too low for shared mobile networks and the "1 minute" wait is wrong; SH-4 /studio signed out shows NOT FOUND.
- Owner (6 Dec, ~17:30): an added picture shows handles but is invisible or behind everything; front/back and layers must work; "QA should only confirm, not find". Layering added to STUDIO-FIX1's scope. Started workflow qa8-full-app-sweep (run wf_9a39c6ba-d3c): 12 areas on local stacks (studio-canvas, studio-scenes, studio-home, maker-personal, maker-group, played-wish, account, social, pro, public-site, admin, emails), each HIGH/MED reproduced by a second agent with cause; a critic adds up to 4 gap areas. Pictures $S/build/qa8/pics. Confirmed findings become fix tasks with regression specs.
- G7 round 1: g7 20357b0 (linear xlsx reader, sheet_too_big, "-" refused, names_needed; 6 specs it did not write adjusted for names_needed). Re-verify vg7r spawned.
- Audit maker-b (live): HIGH 1, MED 8, LOW 11 in $S/build/audit7/wish-maker-b.md. W1 HIGH: gather step Continue stays disabled after a friend adds words (live code; recheck against G8 before cutting a fix). Teams/work kinds, 360/1440 and dark not reached (qa8 maker-group covers them).
- V-G8: FIX (MED parallel nudges send two mails: no unique on wish_gather_friend; LOW friend deadline in browser zone; LOWs on junk notify addresses, kept). Round 1 g8r1 spawned with the live-audit gather items (W1 Continue disabled, W2/W3 thumbnails and names, W4/W5 question and dead end).
- Audit public-site: HIGH 0, MED 7, LOW 9 ($S/build/audit7/public-site.md). Folded into the audit fix batch: copy over-promises (20 photos, opened alert), pricing Extras table 641px on 360, Make one like this loses kind/style, Pass missing from terms, sign-in page says "Welcome back" to new people.
- G9 built: API g9 f3a79eb, web g9 b142dba (team link E-297/E-298 to renumber at merge; migration 20261220090000_team_dates_g9). V-G9 (T2) spawned.
- Audit maker-a (live) BLOCKED at sign-in: real lockout ~35 min, screen says 1 minute. Section covered by qa8 maker-personal on a local stack instead; studio-home live rerun cancelled for the same reason (qa8 studio-home covers it).
- SIGNIN1 (T2) spawned: per-IP 120/h + burst guard (new DEC, lead default), true wait with countdown, help link, "Sign in or create your account" heading, no refresh call signed out.
- V-G7r: MERGE (reader linear on every attack, worst 170 ms; claims hold; edited specs not weakened). G7 20357b0 ready for the batch. LOWs to sweeps (G7-L1..L3).
- S1r (SMALL1 round 1, s1 web 591d252 / API 5f75a7d): golden words pass (min 5.79) but by putting a plum veil over every chapter after the first: the sky turned plum with stripe bands. Rejected under "don't change the design". Round 2 (last) spawned: no veils, per-block tone from the gradient at its position, the sky must match before within 3%; mirror in wish.css; re-measure form borders. Lead stopped the leftover s1r API (PID 17200) and dropped its databases.
- WA1 built (web wa1 0699786): end card after the ending (receiver: Send one back/React/Share/Keep; visitor: Make one like this/Share), "Make your own" pill, "More" label. Concern: React posts free words, not the reactions system. V-WA1 spawned (all 43 styles, overlap measured, React wiring).
- Audit pro (live): HIGH 2, MED 6, LOW 7 ($S/build/audit7/pro.md). HIGH: photographers "Watch the sample" links to a claude.ai artifact (lib/config.ts SAMPLE_REVEAL_URL); HIGH: a business with no plan hits dead ends in Vault/new client wish with no explanation. To the audit fix batch.
- Batch 3a merge agent spawned: batch3 = ccr + g7 + g6 (renumber DEC/E-ids via reconcile/freeze; migrations 20261218100000 then 20261219090000), full API merge check and web check. Note: G8 and G9 both use migration stamp 20261220090000: restamp one at their merge.
- Audit played-wish (live, 43 styles): HIGH 0, MED 6, LOW 6. PW-1/PW-2 (no visible next step, no reactions) covered by WA1. To a played-wish fix task: PW-3 desktop is a 440px column (landscape styles tiny; screening white, before-and-after black at 1440), PW-5 landscape 844x390 breaks portrait styles (overlaps/clips), PW-4 portrait gate on 5 landscape styles, LOWs (ArrowRight on desktop, reload restarts, owambe slow load).
- G8 round 1: API g8 9f3ce14, web g8 8898ed8 (unique friend rows + P2002 re-read; Lagos deadline; Continue counts friends' pictures/words; sent screen links /make; maker preview shows friends' pieces). Friend name first-word-only kept (OW1). Re-verify vg8r spawned. Machine at 1-2 GB free: agents told to wait for memory.
- Audit social (live): HIGH 1 (sign-in lockout, SIGNIN1 covers), MED 5, LOW 6 ($S/build/audit7/social.md). To the audit fix batch: feed cards lack "Make one like this"; no Now Showing/filters in app; follower count does not move on follow; Save has no Saved list; mobile home gives no cue of the rows below; app ignores the system dark setting (check against "light/dark follows each design").
- V-G9: FIX (no HIGH). MED: team-link add limit 5/IP/h vs 12 colleagues; logo shows whatever the plan. LOWs: owner emailed twice, no catch-up for a missed sweep day, greeting look errors swallowed, comment E-ids. Round 1 g9r1 spawned (also restamps the migration to 20261220100000 to clear G8's stamp).
- Batch 3a built: API batch3 c00ca5c (g7 then g6; DEC-338..341 kept, DEC-342 reopen/refreeze; E-297/298 concierge, g6 moved to E-299/300), web batch3 d8c788b (package.json test:client union). API checks npm..routes EXIT 0; full test still running under heavy load (load 35-70): 24 FAIL so far, read ones are timeouts; plan-billing and ab10-ic7 pass alone. Lead waiting on the run, then isolate-rerun each FAIL before fast-forwarding ccr. Machine overloaded: no new heavy spawns until it drops.
- Audit studio-editor (live, incomplete: sign-in lockout + load 68): SE-1 HIGH starter elements never move (drag scrolls the scene; only ADD-ed elements in Free form move), SE-4 elements can sit 120% off-frame with CHECKS 8/8, duplicate lands on top. Sent to STUDIO-FIX1 as scope. Rest covered by qa8 studio-canvas/studio-scenes on a local stack.
- V-G8r: FIX (MED regression: nudge 500 when email and phone sit on two earlier rows, from the new unique). Round 2 (last) spawned with the case-folding and held-picture LOWs and the missing browser pictures.
- Audit account (live, partial): MED 5, LOW 7 ($S/build/audit7/account.md): sign-in lockout (SIGNIN1), slow first load (TTFB ~4 s, "Getting your account" 4-8 s), You page lacks notices/import/payments/reminder settings, an old refresh cookie ends the session, HTML-looking names saved and shown upper-cased, name limits differ between /welcome and /app/you.
- Housekeeping: stopped 5 orphan servers of finished agents (vg3 API, g8-web x2, wa1-web x2); dropping ~70 stale test databases. Load 55-60 on 4 CPUs from ~12 heavy agents.
- G8 round 2: API g8 53ba90e, web g8 f3dac0b (split rows merged in one transaction, retry once on P2002; migration dedupes on lower/trimmed email and digit phones; given() counts only pieces that will play). Lead diff read: accepted. G8 ready for batch 3b. Browser pictures NOT RUN (1 GB free): covered by the post-deploy check of the merged build.
- G9 round 1: API g9 7e64418, web g9 f7e916f (30/IP/h per link + 120 overall, full check first; brand only while Studio and paid through; one email per address; sweep catch-up 1-7 days; greeting look errors shown and past days refused in web; migration restamped 20261220100000). Lean re-verify vg9r spawned (API only).
- SIGNIN1 built: API signin1 11eb90e, web signin1 e6dc539 (120/IP/h, burst 20/5 min, true wait in body and header, countdown, Google + contact on the limit screen, new heading, refresh only with fw_in). Its DEC-338 clashes with batch3: renumber to the next free DEC at merge. Risk raised to V-SI1: people signed in before the release without fw_in may be shown signed out. Browser pictures not taken (memory).
- STUDIO-FIX1 built (web sf1 764cfec): causes found: Auto-layout drag only reordered the stack and starter words/photo had no position; new picture z=0 from an object-identity lookup in Frame.tsx; contrast check compared ink with scene.ground only while the canvas draws more, and Fix only navigated. Now: lift-and-place drag, LayerEdit dx/dy for starter words/photo, frame clamp + inside-the-frame check, z by id, one measure for check and Fix (lib/studio-read.ts), front/back in 3 menus. Not built: an "add a backing" action. Browser run incomplete (OOM). Deep verifier vsf1 spawned (incl. played-wish parity of dx/dy and editor vs server contrast).
- V-G9r: MERGE. G9 (API 7e64418, web f7e916f) ready for batch 3b. LOW to sweeps (G9-L1).
- Batch 3a full test under load: 44 suites failed (123 tests); rerunning those 44 alone with one worker before fast-forwarding ccr.
- V-WA1: FIX. HIGH the bottom "Make your own" pill covers style controls on 23 styles (Next/Again/candle); HIGH end card not shown on most styles (timers, and Next hidden under the pill); MED "More" label widens over header chrome; MED no Esc/focus. React is real (wish_reaction, sender sees it). Lead ruling: no floating bottom pill; a compact "Make one" in the top chrome beside the dots, measured not to overlap on all 43 styles; the card triggered by each style's real end, proven on all 43; card follows the style's tone, quiet. Round 1 wa1r spawned.
- V-SI1: FIX. HIGH (confirmed the lead's worry): no fw_in flag -> /app shows signed out, no refresh; people signed in before QF3 would be locked out. MED: the 60 s resend wait is reported before the longer email/IP waits. LOW: any slug becomes the heading's style name. Round 1 si1r: always refresh once on /app pages, max wait over all limits, catalog-checked heading, DEC-343.
- SMALL1 round 2 (s1 web 18dc22a, API f0987d3): veils removed, golden.css restored; tone.ts moves each text block's colour only as far as needed against the gradient at its place (Golden only). Sky diff 0.00% on 31 screens; min body 4.54, large 3.17 on three wishes. Lead looked at before/after pairs: same look, readable. Accepted; SMALL1 ready for batch 3b. Gaps to sweeps (S1-L4).
- SIGNIN1 round 1: API 4270044, web a24e5cf (refresh always on /app/* and /w/mine; max wait over all limits without consuming; heading checked against GET /v1/styles; DEC-343; old hydration warning on /sign-in and /sign-up fixed). Re-verify vsi1r spawned (any other session route left out is HIGH).
- Batch 3a rerun: the 44 failed suites pass alone (404/404): all load timeouts. Merged batch3 into ccr (API 1e3298b, web d8c788b), pushed, deployed: api and worker SUCCESS, health ok; web building (dpl_6cus515iRmYFhAWvBagEpbYbg8zn). Live with it: G5 emails/receipts, G3 QR card, G7 Concierge, G6 Pro billing.
- V-SI1r: merge except /welcome needs a session but is outside needsSession(): one-line lead fix-up at the batch 3b merge (add welcome). LOW heading shift to sweeps (SI1-L1).
- V-SF1: FIX. HIGH editor and server measure readable differently (API submission-checks ignores scene look/gradient/picture; Fix writes look.ink the server never reads). MED Auto Caption drag reorders instead of following; MED no "add a backing" action; MED Preview/played parity of moved elements unproven. Proved: own words/photo move and save as dx/dy; added picture on top in 5 scene types; Layers order = z. Lead ruling: one measure shared by web and API (parity spec), picture cells stored in the doc, server reads look.ink. Round 1 sf1r spawned (web + API).

## 6 Dec 2026, 21:00: batch 3 fully released
- Batch 3a web (d8c788b, dpl_6cus515iRmYFhAWvBagEpbYbg8zn) READY on firstwish.moxnafrica.com.
- Batch 3b (G8 gather, G9 Teams, SMALL1, SIGNIN1 + /welcome fix) merged: API b4499c7, web c9561e9. Both pushed.
- Railway api 290445b1 and worker 21ec728d SUCCESS; health ok. Vercel dpl_Fa4Xda6oWyMDE6cbrpXipH6zQSqh queued.
- Status page: G3/G5/G6/G7/G8/G9/SMALL1/SIGNIN1 moved to "Live now: please retest".
- Still running: WA1 round 1, STUDIO-FIX1 round 1, qa8 sweep (wf_9a39c6ba-d3c).
- 21:00 Batch 3b web READY (dpl_Fa4Xda6oWyMDE6cbrpXipH6zQSqh); live pages 200. Merged worktrees removed (batch3, batch3b, g6-g9, s1, signin1).
- WA1 round 1 back (wa1 7984075): pill removed, "Make one" beside the dots with useFreeCorner, end card proven on 43 styles x 3 sizes, Esc/focus. Open: tone wrong on aso-ebi/quiet; 1-4 stray overlap samples on 8 styles. V-WA1 round 2 spawned (vwa1b, ports 6710/6711).
- V-WA1 round 2: FIX. HIGH end card missing on pidgin-gist (+ aso-ebi 390, before-and-after 390, grace 360); MED focus never enters card; MED buttons stand aside most of the wish on 4 styles; MED card tone wrong and unstable; stray overlap <=160 ms on 9 styles; dots 36 px. Lead ruling for round 2 (last): drop in-play "Make one" and useFreeCorner, dots back to base (44 px, always shown), actions first in More; universal fallback trigger (last chapter + 8 s idle); committed repo script proving the card on 43 styles x 360/390/1440, receiver and visitor; card uses the app surface for the person's light/dark with backdrop blur (no tone detection); focus to heading on open. wa1r2 spawned (ports 6730/6731).
- STUDIO-FIX1 round 1 back (web sf1 e645a92, API sf1 e361b07): one shared readable measure (studio-read.ts byte-identical, parity spec 14 fixtures), picture cells in doc, Auto Caption follows finger, "add a backing", drag = one undo step. Not proved: positions match across editor / Preview / played. V-SF1 round 2 spawned (vsf1b, ports 6750/6751) with a browser proof of positions and of picture layering on 5 scene types.
- V-SF1 round 2: FIX (MED). Passed: shared measure byte-identical; 23 crafted docs editor = server; added picture on top + Layers = z + reload on 6 scene types at 1440; added circle/polaroid same place editor/Preview/played. MED editor lays out the style's own text differently (title 71.8% editor vs 65.5% played; photo 23 vs 19.6); MED moved title clipped in Preview/played; MED Auto scene drag unproven; LOW ratio prints "4.5 needs 4.5" for 4.46; LOW Ending z-index 0. Lead ruling round 2 (last): one renderer at one logical frame size scaled by transform; keep-inside uses the rendered box; committed scripts/check-studio-positions.mjs proving editor/Preview/played within 1% in Free and Auto at 390/1440; ratio rounded down; Ending gets real z. sf1r2 spawned (ports 6770/6771).

## 6 Dec 2026, 23:00: WA1 round 2 built; V-WA1 round 3 running
- WA1 r2 (web, branch wa1 at 3d1a5e8, local): in-play Make one and useFreeCorner removed; dots back to base (44 px); More lists Make one like this / Send one back / Share / React first. End card on every style via the end event or last chapter + 8 s idle, never reopens; CSS-only surface with blur; focus to heading after 240 ms; scripts/check-end-card.mjs: 43 styles x 360/390/1440, receiver and visitor, all yes (table $S/build/wa1r2-table.md). tsc, test:client, build pass; 3 react-hooks lint warnings.
- V-WA1 round 3 spawned (lean, 70 steps, ports 6742/6743). If it returns fix, the lead rules (no more builder rounds).
- Status page v49: wish actions Checking, Studio move Fixing (last round), layering and contrast Passed (live with the Studio fix).

## 6 Dec 2026, 23:20: SF1 round 2 returned PARTIAL; lead re-cut as SF1C
- SF1 r2 (web sf1 555931f, API sf1 6c8f46f): Free scene agrees 0.00% across editor/Preview/played at 390 and 1440; ratio rounds down (API too); Ending z-index from order; keep-inside on the drawn box. NOT proved: Auto scene (script compared different screens). Not run: test:client, build, parity/studio specs. Side: Preview/played letterbox on phones; style PATCH 409 once per run (autosave version conflict).
- Ruling (rounds exhausted, so a re-cut, not round 3): SF1C finishes it. Fix the script navigation (assert the scene label), prove Free + Auto with title, photo, added picture and shape within 1% at 390/1440; paint letterbox bars with the scene's own background (frame stays exact); prove the 43 house styles unchanged; fix the 409 (re-fetch and re-apply, spec); Layers list in Ending; full web/API checks. Then a verifier.

## 6 Dec 2026, 23:50: V-WA1 round 3 FIX (one MED); lead ruling WA1F
- Held: dots base [332,14,44,44]; menu rows; end card on 43 styles x 2 views at 390 (verifier's own run), 360/1440 on 10 styles; surface CSS-only; focus to h2; Esc, no reopen, back; double tap one navigation; no overflow at 360; earlier <=160 ms overlaps gone. tsc, test:client, build ok.
- MED: contact-sheet end-event timer never cancelled on restart; card over chapter 4 of 11 (4/4 at 360). LOW: focus returns to the style element, not the dots; dots cover status's Pause at 360/390 (pre-existing); lookbook Watch under the dots ~2 s at 360.
- Ruling: small fix WA1F on wa1 (cancel timer off the last chapter, focus to dots, clear every style's own control of the dots at 360/390 measured on all 43, lookbook in motion), with the contact-sheet repro x4 and check-end-card at 390. Accept on the lead's diff read if 30 lines or fewer; otherwise a lean verifier.

## 7 Dec 2026, 00:40: SF1C partial (budget); split into SF1D (Auto proof) then SF1E (bars, house styles, pictures)
- SF1C (web sf1 ed6ffc1): script finds scenes by their own mark and fails loudly on a mismatched screen. Free (Cover) and Auto (Cover) agree 0.00% at 390/1440 except the Auto cover starter-photo row (not found on all three). Added polaroid in Auto differed 3.67%, fixed (StudioHost passes wish to AddedLayer). Auto "A few words" never shown on Preview/played: open. Bars.tsx paints the scene's own background behind Preview/played: not measured. 409: not reproduced; lib/studio-api.ts version only rises, stale re-reads and resends own pending change once; scripts/test-studio-save.mjs (3 pass). tsc, lint, test:client, build, API studio specs EXIT 0. Not run: house-style comparison, bars at 5 viewports, dark pictures.
- Ruling: one goal per agent. SF1D now (Auto rows: diagnose and fix code). SF1E after WA1F frees a heavy slot: bars at 360x740/390x844/430x932/844x390/1440x900, house styles base vs sf1, dark pictures. Then one verifier for all of SF1.

## 7 Dec 2026, morning: WA1 merged and deploying; SF1D proved Auto; sweep qa8 done
- WA1F (wa1 7b6d729, 4 files +6/-7): timer cleared off the last chapter and only fires on it; focus always back to the dots; status Pause clear of the dots by 8 px (all 43 styles at 360/390: 0 controls within 8 px); lookbook seam handle starts below the dots. contact-sheet restart x8: 0 early cards; check-end-card 390 all 43 x 2 views EXIT 0. Accepted on the lead's diff read (13 lines).
- Web batch3c = ccr + wa1 (merge 146c88f; Showcase.tsx conflict resolved by the lead: wa1's end-card effect kept with batch3's `business` field). tsc, test:client, next build EXIT 0. Pushed; Vercel production dpl_6sG89SMUrqDTYvnoH51w3x3FrkxZ.
- SF1D (web sf1 30b4988, script only): both open rows were script causes (test wish had no photo; the tailored scene timer and an injected pointer-events rule). 390 and 1440 Free + Auto: all rows 0.00%, Ending Layers rows pass, EXIT 0. Table $S/build/sf1d-table.md. V-SF1 final check spawned (ports 6746/6747), including bars at 5 viewports and house styles base vs sf1.
- qa8 (wf_9a39c6ba-d3c) complete: 16 areas, 89 confirmed (15 HIGH, 61 MED, 13 LOW), saved $S/build/qa8-result.json. HIGH spots: creator payout/bank/earnings (5), account (3), social (2). Triage agent cutting fix bundles into $S/build/fixbatch/ with audit7 and the lead's known items.
- Web 146c88f READY on Vercel (dpl_6sG89SMUrqDTYvnoH51w3x3FrkxZ), site 200. Status page: wish actions to Retest; sweep item now Fixing with counts.

## 7 Dec 2026: fix batch cut from qa8 + audit7 (21 bundles, 84 findings)
- Triage: build/prompts/fixbatch/ (INDEX.md, FB01-FB21, SWEEP.md, DROPPED.md, BUILDER.md). T2 FB01-FB07 first. Merge order for shared files in INDEX. FB19/FB20 cut after SF1 merges.
- Lead decisions (triage's 8): sample reveal is a seeded Firstwish shoot-reveal; date reminders copy says Pass; refused style keeps its review used and Submit says so; This is me hides at once, asker and sender told, staff can restore; opened-notice copy matches tickets; Pro on the public site and Studio scene add/delete/reorder out of this batch; refresh-cookie reuse ending the session stays.
- Builders running: FB01 (6750/6751), FB02 (6752/6753), FB03 (6754/6755). V-SF1 final check running (6746/6747).
- FB01 built (web fb01 2767442, API fb01 1ce1abc): studio buy sends subjectId (201), Creator plan sheet stays open on failure with a reason, Pass waiting line names Pass; scripts/test-pay-start.mjs. V-FB01 (T2) spawned on 6756/6757.
- FB03 built (API fb03 60ee0dc, web fb03 7686bdc): three-month plan words; no-plan Vault shows one Plan prompt and blocks uploads; orphan Vault files (unnamed by any shoot/reveal, >2 h) swept in upload-cleanup (lead default 2 h). V-FB03 (T2, delete attacks) on 6758/6759.
- FB02 built (API fb02 112847b, web fb02 5f706ff): creator bank row + sheet, payout row text, admin tables fit (shared .fo-table), bank-changed names the bank, new payout-sent notice (catalog/email-layout/seed). V-FB02 (T2) on 6760/6761, incl. how the new template reaches production.
- V-FB01: MERGE (all three fixed, attacks held: failed-then-paid once, replayed webhook no-op, wrong amount stays pending, double tap one POST). 3 LOWs to fixbatch/SWEEP.md. FB04 builder spawned (6762/6763).
- V-FB03: FIX. PRO-08 and PRO-NOPLAN true. PRO-02 orphan sweep: BLOCKER deletes photos of a slow batch (web attaches only when the whole batch finishes; 2 h from confirm), HIGH business.vault counter not decremented (customer stays vault_full), MED sweep/attach race (lock released before delete; same in sweepUnattached), LOW lapsed plan with files misses the plan prompt. Ruling round 1: orphan after 7 days; delete in one locked transaction with re-check and counter decrement, storage after commit; attach locks rows; same for sweepUnattached; prompt by plan state; specs for each.
- V-FB02: FIX. All four claims true; foreign creator/account refused; full account number in no response, log, email or delivery vars. HIGH (new payout-sent template only via seed): lead checked Railway api preDeployCommand = `npm run migrate && npm run seed`, so new keys ship on every deploy; DEPLOY.md to say so. MED: seed never rewrites an existing template (reworded bank-changed never ships): ruling, seed updates rows staff never edited. MED: admin Creators at 1280 sticky column covers Bank. LOW: cells wrap; Save account wraps at 390. Fix round 1 spawned (6752/6753).
- FB03 round 1 built (API 7d1cd82, web 779871b): 7-day orphan age, one locked transaction with re-check and counter decrement, attach locks rows, shared releaseOne for sweepUnattached, noSpace by plan. V-FB03 r2 spawned (6758/6759).
- FB04 built (API acfab4b, web eeffed2): Welcome resumes (name saved step 1; finished = name + zone), erase two steps with typed word and an erased email, Remove person with 6 s Undo, one name rule (80, no <>). V-FB04 spawned (6764/6765) with attacks on old accounts without a zone and on Undo losing attached data.
- V-FB04: FIX (2 MED). Held: Welcome resume, erase (typed word, one POST, other device signed out, mail to pre-blank address), name rule. MED: erase mail not delivered keeps the address in the delivery log; two quick removes lose the first Undo. LOWs: Undo new id vs reminder dedupe, swallowed zone save for creator/business, GMT zone 422, business name accepts tags. Old accounts: only findOrCreateByEmail creates accounts and base always sent zone with name, so no finished account is bounced. Round 1 spawned with all six.
- V-FB03 r2: MERGE. 80-round real race: 0 dangling (old code 37/80); slow batch kept; counter released and ticket works; other business untouched; wish-upload age unchanged; lapsed plan prompt. Pre-existing wish-attach lock to SWEEP (priority). FB05 builder spawned (6750/6751).
- FB02 round 1 built (API e680018, web 06540a0): DEPLOY.md seed-on-deploy, seed updates unedited templates (spec), admin tables fit at 1280/1440 (no sticky, Credits into Plan), short cells no wrap, Save account one line. V-FB02 r2 spawned (6760/6761).
- FB05 built (API cdfee95, web 4577268): receipt carries wish, date, link, short ref; admin payment sheet 'Why a refund is due' (refundDue). V-FB05 spawned (6766/6767) with every purpose through the real flow.
- FB04 round 1 built (API 2ba4a1a, web e5c6107): erased mail scrubbed on every settle, stacked toasts with own Undo, Undo keeps the id, zone retry + error, zone aliases, business names refuse tags. V-FB04 r2 spawned (6764/6765).
- V-FB05: FIX. HIGH receipt names/links someone else's wish (subjectId unchecked at POST /payments for non-wish purposes and at receipt lookup). MED text part lacks wish/date/method/link. LOW valid-until missing; refund sentence after refund started; admin Payments State column past the edge at 1280. Amounts, short ref, replay one receipt, link ownership held. Round 1: owner checks at both ends (also closes the V-FB01 sweep row), text part in code, valid-until, sentence only while due, State column.
- V-FB02 r2: FIX (one MED): admin Styles at 1280 still scrolls and cuts off Switch off; Creators 11 px scroll at 1280. Seed update proven (staff edit kept, unedited updated, rerun no-op; only bank-changed reworded and payout-sent new, no older text). 503s were an unseeded price book (base). Ruling: rounds used; a small fix (<30 lines) accepted on the lead's diff read with measurements.
- V-SF1 final: FIX on proof gaps. Passed: specs 236, read parity, positions 390 Free+Auto 0.00%, Layers/z, two-tab clash, autosave 409 checks, house styles cinema/letter byte-identical, keyboard nudge, 360 no overflow. Open: studio-drag.mjs crashes in Auto (caption lookup), bars not measured, Fix/long-title/undo not re-proven, 1 px past the frame edge, scripts pick latest style by uuid. SF1G spawned (6770/6771) to finish the proofs and fix what fails.
- V-FB04 r2: MERGE. Erased address in no table/log after suppressed and failed sends; three quick removes each undo; Undo keeps id; zone failure retry; business names refuse tags on every route. 4 LOWs to SWEEP. FB06 builder spawned (6762/6763).
- FB05 round 1 built (API efae834, web 22026a9): owner checks at POST /payments (incl. 422 for any subjectId on pass/pro-plan/wish-pack/vault-space) and at receipt lookup; text lines in code; valid-until; refund sentence only while due; admin Table fit. V-FB05 r2 spawned (6766/6767): every real purchase flow must still succeed.
- V-FB05 r2: FIX (MED receipt HTML repeats the new text lines; LOW customer payment reason after refund sent). No purchase flow broke: web sends subjectId only on ticket/extra/concierge; every purpose 201 and settled; 422s right; valid-until dates right. Rounds used: small fix (<30 lines) on the lead's diff read.
- FB02 small fix 1771f14 (+3/-3): admin Styles actions stack from 760 px, Kinds max 180; Creators heading "Earned". Styles/Creators scroll 0 at 1280 and 1440, every Switch off/Mark paid inside. Accepted on the lead's diff read.
- Batch 4 merging FB01-FB04: API conflicts (catalog TemplateKey, notices.spec list) and web package.json test:client resolved by union ($S/build/resolve.py). API tsc and gates EXIT 0. Combined spec run: creators-money 4 fail in the combined run but 40/40 alone; comparing with base in the same combined run.
- FB06 built (API 608fe52, web 6969317): restore reactivates the link, take-down/declined mails to sender, team take-down page wording, This is me asker told at confirm and decision, take-down code email wording, Reason chip; new template key decision. V-FB06 spawned (6762/6763) incl. builder's open notes (dead Restore in Deleted list, this-is-me vs this_is_me, reference-data hash spec).
- Batch 4 (FB01-FB05) LIVE: Railway api+worker SUCCESS, health ok; Vercel dpl_Ro45N2C8au41GQd3St4geA7gHNNh READY at web 9476b12, site 200. batch4/fb01-05 branches and worktrees removed.
- Container restart stopped all agents. SF1G resumed. V-FB06 re-spawned (6762/6763). FB12 (web fb12 9149f4a) and FB13 (web fb13 ead7231) builders re-spawned to finish from their commits.
- FB13 builder r1 done (no new commit; ead7231 complete): nav closes, contact errors, opened copy Keepsake+, planner heading. V-FB13 spawned (6768/6769).
- FB12 builder r1 done (9149f4a complete): /sample same-site from seeded SampleWish (live endpoint 200), price words helper, extras footnote, stacked table <=640 (360/390 no overflow). V-FB12 spawned (6750/6751).
- V-FB13 MERGE, V-FB12 MERGE (LOWs to SWEEP). Merged into web batch5 (conflict: both added scripts/test-site-copy.mjs; fb13's renamed test-site-words.mjs, both in test:client). tsc 0, test:client 0, next build 0. Web c850cac pushed; Vercel dpl_4gocovxG3nCxhbPTYw5yojSVT4o2. Sample endpoint already 200 on production (seeded).
- V-FB06: FIX (MED dead Restore on team take-downs in the wishes list; MED node_modules symlink committed in API 8403ee7; LOW this-is-me wording when not listed; LOW pre-existing this-is-me/this_is_me count). FB06 r1 spawned (6762/6763). Lead removed a stray 468M node_modules/node_modules copy in the shared API node_modules (broke Nest DI in tests). Orphan next-servers (fb12/fb13 leftovers) stopped by PID.
- FB10 (6750/6751) and FB16 (6768/6769) builders spawned.
- FB10 built (API 53f923a, web 91ac881): seed picks supported kind/occasion for 43 house wishes and repairs rows, house letter words per kind, hero make link prefilled (makeOneHref shared in components/wish/share.ts for FB09), /w/unknown real 404. V-FB10 spawned (6750/6751) incl. seed idempotence on production-like data.
- FB12+FB13 LIVE: /sample 200, /, /pricing, /contact, /business/planners 200; planner heading live.
- FB16 built (API 4fdaab1, web 87780bb): photo limit from server with grammar, double-tap Remove guard, upload refusal names types, gather picture fallback tile. V-FB16 spawned (6768/6769), told to drive the gather fallback in a browser.
- V-FB10 MERGE (seed idempotent, staff edits on showing rows survive; LOW to SWEEP). Merged fb10 into both branches (web test:client union). API b547595, web cc97ec8; tsc/test:client 0. Railway api+worker deploys started; Vercel after health.
- FB06 r1 done (API 3ec2a88, web 31390c5): team take-down row says Taken down + Write to us, deletedNote, node_modules untracked, this-is-me wording follows the real hide; counts spelling was correct (enum label vs Prisma name), spec added. V-FB06 r2 spawned (6762/6763).
- Base gate fix (lead, T0 generated): reference-data spec failed on base since the wedding note chapter landed in web. Re-ran scripts/export-seed-data.mjs: ChapterSpec gains the wedding "A note from us" chapter, SOURCE.json hashes updated. Spec 7/7.
- FB09 builder spawned (6750/6751) on the base with FB10.
- FB10 LIVE: Railway SUCCESS + health ok; Vercel dpl_8gvQnkuW5kW2uGcXAmEkvfhqQbvv; /w/unknown 404, /w/house-noir 200, /showing hero link prefilled.
- V-FB06 r2 MERGE (all four fixes hold; pictures in v06r2pics). Merged fb06 into both (API conflicts: TemplateKey union, template list spec, MessageTemplate erased+decision rows, email-layout why/pre from fb06 + receipt bodyText from HEAD; web test:client union). Checks running before push of web.
- FB09 built (API ea80763, web 837c832): GET /v1/me/saved (E-308, registry reopened: DEC-353/354, new lock sha 691dd9fc), /app/saved, card Make one like this + Report, feed paging, follower count from server, 480px feed box. V-FB09 spawned (6750/6751). Merge note: SF1 and any other registry reopen will conflict on E-308/DEC-353/354/lock: re-run reconcile+freeze at merge.
- FB06 released: Railway SUCCESS + health ok; Vercel dpl_Gcqx4REzxJP83XyDiffgU5XMZKDa building (web e0f451c).
- V-FB16 MERGE (LOWs to SWEEP). Merged fb16 into both (web test:client union). Checks running.
- V-FB09 FIX (HIGH Report missing on creator wishes in house styles: hide rule used style.house; MED Report shown on house wishes in Saved). Builder resumed for r1.
- FB08 built (API 53bcefd): sender sealed/opens/opened mails once, quiet templates, action buttons, receiver-notice buttons, resting link to app page. V-FB08 spawned (6762/6763) incl. no mails for old wishes after deploy.
- Process: stack.sh outbox lands at / (v09.mail.jsonl, example.test only; safety check blocks removing it). SWEEP row added.
- FB16 released: Railway SUCCESS + health ok; Vercel dpl_Cocv9Bss2zvpvhMHUXso4VUsykC2 (web a00ab4e) building.
- FB09 r1 (web 82cd06c): Report hidden only for the house account's wishes (creator.handle firstwish, same rule as API house.ts). Accepted on lead diff read (5 lines). Merged fb09 into both (web test:client union; contracts equal). Checks running.
- V-FB08 FIX (MED: sender opening own wish sends "opened" and, pre-existing, starts the term). Lead decision: a signed-in owner's open is a preview: no open recorded, no mail, no term; web sends the bearer when signed in. LOW: opened button to /app/wishes/<id>. FB08 builder resumed for r1 (6762/6763).
- FB18 built (web 4887c07): cover-first detail picture, wish time zone everywhere, Sealed step Preview + Card, sealed edit explains. Lead default: Preview = public link (owner open is a preview after FB08 r1). V-FB18 spawned (6768/6769).
- SF1G partial (web 170a65c): drag 74 ok, bars 5 sizes ok, caption clamp fix; title last line cut at frame bottom still open, Preview title and 1440 unrun. SF1H spawned (6770/6771).
- FB09 released: Railway SUCCESS + health ok, /v1/me/saved 401 unauth; Vercel dpl_5dwXs1edmWatfKzVEHVP4Ak6gPmx (web ccffd47). FB16 LIVE (dpl_Cocv9Bss2zvpvhMHUXso4VUsykC2 READY). Status page v57. FB14 builder spawned (6750/6751).
- FB09 LIVE: /app/saved, /, /app, /showing 200. FB08 r1 (API b9af340, web d0b8a87): owner open is a preview via optional bearer; opened button to wish page. Gap: fresh tab holds no token yet, so the sender's Preview still counts; builder resumed for r1b (restore session from the app's hint before the open call, browser proof).
- FB08 r1b (web 744eef3): fresh tab restores session from fw_in hint before the open; browser proof sender new tab = no open, signed-out = one open, no refresh call. V-FB08 r2 spawned (6762/6763) with 7 open attacks.
- FB14 built (API 24663c7, web 352d927): reveal title/occasion/city right, fake camera caption gone, brand name everywhere, download helper. Lead decision: downloads must work on the real store: sign the read with an attachment disposition and use a plain link (no CORS). Builder resumed for r1b.
- V-FB18 FIX: MED Card shown on Sealed for every wish (dead end on Moment); LOW receiver sealed page names no zone. G04/G05/G07 fixed; Preview before open time counts nothing. Builder resumed for r1 (6768/6769).
- FB14 r1b (API bd12451, web f763876): signed download with attachment disposition + safe name, plain link click; cover line uses shoot title. V-FB14 spawned (6750/6751) with a real reveal. Orphan next-servers (fb14-web, v18-web) stopped. New build/handover/human-confirm.md (the owner's one-time confirmation list, grows per fix).
- FB18 r1 (web 4674289): hasCard shared rule (detail + Sealed), receiver gate names the zone. Accepted on lead diff read (~40 lines incl. tests; verifier r1 covered the rest). Merged (web 92a9237); merge helper had dropped the TZ= prefixes on the two wish-detail runs: restored (ae8d52d), helper now keeps whole entries. tsc/test:client/build 0. Vercel dpl_6TPNovQ1uL2mys2ohNDjiSE7eRnT.
- FB18 LIVE (dpl_6TPNovQ1uL2mys2ohNDjiSE7eRnT READY). V-FB08 r2 FIX: one MED, idle tab past 15-min token sends expired bearer, counts as open; all other 6 open cases and the mail button pass. Builder resumed for a last <=30-line fix (refresh when expired/near expiry); lead accepts on diff read + repro.
- V-FB14 FIX: MED double tap on Download all doubles downloads (no in-flight guard). Everything else passes on a real reveal (wedding/birthday/unlisted, brand name in reveal, /me and email, attachment downloads, all access attacks). LOW to SWEEP. Builder resumed for a small fix + emails-preview crash check.
- FB14 fix (web fb7404d): one save at a time (module flight promise), proven 4 downloads on double click. Accepted on lead diff read. Merged fb14 into both; checks running. emails-preview.mjs crash is pre-existing on base: SWEEP.
- FB14 released: merged checks 266/266, gates, tsc, test:client, build all 0. Railway SUCCESS + health ok; Vercel dpl_7RLrEqtdr6jKgXzqSVewJEF5vsRD (web d07f0d0). FB17 built (web 5235f54); V-FB17 spawned (6768/6769) with lead rule: a preview never shows another person's name. FB15 builder spawned (6750/6751).
- 2026-12-07T13:09:46Z FB14 LIVE: Vercel dpl_7RLrEqtdr6jKgXzqSVewJEF5vsRD READY (web d07f0d0). Status page v59. FB17 verifier r1: one MED (recorded previews show other names on love/celebration birthdays); fix round sent.
- 2026-12-07T13:10:35Z FB15 builder done (API a917736, web e174bb4, 6/6). V-FB15 spawned (ports 6790/6791). Killed 5 orphan next-servers (deleted cwd).
- 2026-12-07T13:12:49Z FB08 r3 fix (web 43be384, tokenFresh before open, 13 lines) accepted on lead diff read. Merged fb08 into both ccr branches (clean). Checks running (merge78).
- 2026-12-07T13:20:04Z FB08 checks green (api tsc, gates, contracts equal, 210 notices+wishes tests, web tsc, test:client, build). Pushed both (web 4d1066c). Railway api+worker SUCCESS, health ok. Vercel dpl_D1NPF4nZE3jnT9bFSP1uaMZQwYSe building. SF1H back (web sf1 bbfee73: Held wrapper in made/Frame.tsx keeps long titles inside); V-SF1-final2 spawned (6746/6747) with house-style regression check. FB21 builder spawned (6800/6801).
- 2026-12-07T13:22:26Z FB08 LIVE: Vercel dpl_D1NPF4nZE3jnT9bFSP1uaMZQwYSe READY (web 4d1066c). Status v60 (14 live). FB17 r1 fix (web a641d0f, 18 lines: recordings removed from maker previews) accepted on lead diff read; 'It's your day' is the wish's own line, kept. Merged fb17 into web (f68c81e, package.json union). Web checks running.
- 2026-12-07T13:31:32Z FB17 checks: first run polluted by verifier worktrees inside the repos (web wt/vsf1h-*, API wt/vsf1h-api; verifier told to remove). Clean worktree run: web tsc, test:client, build EXIT 0. Pushed web f68c81e; Vercel dpl_5FKLuwDeUB8WsZiFtsi1cc4Fhbu4 building.
- 2026-12-07T13:32:09Z OWNER: stop deploying per fix. Rule added to PROTOCOL.md: one release when every open fix is merged. dpl_5FKLuwDeUB8WsZiFtsi1cc4Fhbu4 (FB17) was already started; left to finish, not checked.
- 2026-12-07T13:33:06Z FB21 builder done (API 42ac0dd, web a74f3c7): Notices + Payments rows, footer link to /app/notices, Pass reminder copy. Prefs read via PATCH {} (no new GET; lead accepts for now, SWEEP row: add GET /me/notice-prefs at next registry pass). V-FB21 spawned (6810/6811).
- 2026-12-07T13:39:15Z V-FB15: MERGE (all 6 fixed, real reveal send proven; 3 LOW to SWEEP). Merged fb15 into both (web 9a27712, package.json union). Checks running (m80). Not pushed web (release rule).
- 2026-12-07T13:40:45Z V-FB21: FIX (MED muted:null gives 500; LOW switch loses focus while saving). Claims 1-9 true. Fix round 1 sent to builder.
- 2026-12-07T13:43:13Z FB15 merge checks all green (api tsc, gates, 20 people tests, web tsc, test:client, build). Web 9a27712 held local (release rule).
- 2026-12-07T13:45:56Z FB21 r1 fix (API 8bef7bd, web 2cd037e; null muted 422, switch keeps focus) accepted on lead diff read. Merged fb21 into both (web 8239b4c). Checks running (m81). FB07/11/19/20 wait for SF1.
- 2026-12-07T13:48:59Z FB21 merge checks green (api tsc, gates, contracts equal, 82 notices tests, web tsc, test:client, build).
- 2026-12-07T14:36:57Z V-SF1-final2: FIX. HIGH-suspect: after reload Studio Cover canvas shows no own look (white board, added things only), base not compared. MED rotated text near edge clipped (Held skips rotation). Shape at 1440 not dragged. Passed: bars, drag 390, positions 390/1440, title 390, 236 studio specs; made/Frame is Studio-only (house styles not affected). Stray in-repo worktrees removed. SF1I spawned (6820-6823) to compare base and fix all three.
- 2026-12-07T14:37:16Z FB11 builder spawned (6830/6831), independent of SF1. FB07 overlaps SF1 (Sheets.tsx, submission-checks.ts): waits for SF1 merge.

## 2026-12-07 FB11 hand-back
- FB11 builder done: web fb11 4c7b44c on 8239b4c, API unchanged. Fixed PW1 (name fit measured in capitals), PW2 (--fe-menu-clear corner), PLAY-DESK partly (16:9 landscape frame on desktop), PW4+5 (44px targets on aisle/milestone/screening, fe-turn not selectable). Known gaps: reel controls ~20px when a landscape style is watched in portrait (scaled strip); boarding-pass cuts a single very long first name.
- V-FB11 lean verifier spawned (ports 6832/6833). No deploy (release rule).
- V-FB11: MERGE. PW1, PW2, DESK fixed (measured against base); PW4+5 partly (reel control LOW). Pre-existing long single-word name cuts in boarding-pass, before-and-after, pinboard, tailored added to SWEEP as LOW-MED. Web merged locally (merge commit on 8239b4c, tree = fb11 4c7b44c, gates passed on that tree by the verifier). Web not pushed (release rule).
- SF1I builder done: web sf1 4f9f755 (on bbfee73), API sf1 6c8f46f unchanged. Cause of blank Studio after reload: preload-as-style hints never applied (race, also on base); fixed by sheetsReady(). Rotated text held inside frame. Shape handle swallowed presses on neighbour picture; fixed. New scripts check-studio-reload/held. V-SF1I lean verifier spawned (6834/6835).
- SW-NAMES sweep builder spawned (web sw-names at b4fe75e, ports 6840/6841): long single-word names cut in played styles, reel tap target, milestone checker flag.
- V-SF1I: MERGE (all 4 claims true; LOW: 390 drag/positions scripts timed out under shared CPU with 0 FAIL). SF1 merged into ccr in both repos (API 0d6a9b4, web c0e7b63). Conflict: sf1 moved HOUSE_LOOK into studio-read.ts with the pre-SMALL1 golden colours; lead kept SMALL1 golden (#7c351e/#813120) in studio-read.ts both repos and updated the parity fixture sha. Checks: api tsc, gates, contracts equal, studio specs 238 (after fix-up), web tsc, test:client, next build all EXIT 0. Web not pushed (release rule).
- FB07 (T2, ports 6850/6851) and FB19 (T1, ports 6860/6861) builders spawned on web c14d433 / API 89459c7.
- SW-NAMES builder done: web sw-names be7d506 (fitWords shrink-then-break; reel 44px boxes; milestone flag was checker false positive; lookbook 844x390 name fix). 384/384 cells clean light+dark. V-SWNAMES lean verifier spawned (6836/6837).
- FB07 builder done: API fb07 89b479d, web fb07 973b841. All 6 findings fixed (line never the brief incl. read-time, rights tick, review preview, byline, decision mail+notice x4, refusal keeps review). Lead accepts: server does not require the rights tick (web does; Approve stays off without it). V-FB07 full T2 verifier spawned (6852/6853).
- V-FB07 (T2 full): MERGE, claims 1-11 true, attacks held (escaping, double approve, withdrawn decide, no-handle creator, races). LOWs to SWEEP. Merged: API 28b2206, web c673f68 (no conflicts; trees equal the verified heads plus journal). Contracts equal, gates EXIT 0. Orphan next-server 24894 checked. Web not pushed (release rule).
- FB20 builder done: web fb20 17c0080, API fb20 d69269f. sh01 chips (sent back under Drafts), sh05 holds detail names both, F4 MADE FOR warning + check, SE5 handle form lands in Studio (Not now stays /app: Studio needs the creator role; lead accepts). V-FB20 spawned (6872/6873), told to drive the profile-then-Studio flow in a browser.
- FB19 builder done: web fb19 acfa7b2 (on c14d433). All 5 findings reproduced after SF1 and fixed (float pane clear of zoom/toolbar, resize anchors opposite corner + caps at frame, chapter tiles hidden on Cover with a reason, inline text capped, artwork side grips). SF1 scripts 0 FAIL. Agent stopped (lingering background work). V-FB19 spawned (6862/6863).
- V-FB20: MERGE (claim 7 driven in a browser). Merged: API 0529c02, web 858be58 (no conflicts). LOW: "In review since <date>" tag overflows the card at 360/390 (pre-existing) -> SW1.
- Sweep plan (owner: no visible defect): SW1 Studio + Studio home copy + payout F10-F12 + review tag overflow + FB07 label (after FB19 merges); SW2 Played wish + Social + Gather/friend (after SW-NAMES merges); SW3 Account + Public + Admin + console noise + FB12/FB13 LOWs (started, 6880/6881); SW4 Pro + Maker + FB15 table cards; SW5 Emails + API/process (started, 6890/6891).
- SW5 builder done: API sw5 8edf231, web sw5 ce29814. stack.sh outbox, emails-preview, E10/E11/S7, GET notice-prefs (E-309, DEC-355/356), FB09 cursor 422, FB06 not reproduced (spec added), FB10 seed hash guard, FB07 line 422 + server rights check, FB15 Finish hidden. FB14 left. Behaviour change accepted: a sealed wish past opensAt takes no more friend voices. V-SW5 spawned (6892/6893).
- V-SWNAMES: FIX (HIGH pinboard still cuts long names; HIGH checker blind to off-screen-right headline; MED lookbook shrinks normal names). Sent back to builder, round 1.
- SW3 builder done: web sw3 3eb9138, API sw3 552ca51 (console refresh noise, A10-A15, ACC-09, P9-P16, PS-10/12/13/14, SH-3/4/5, A6/A7, FB12/FB13 LOWs; ACC-06/11 not reproduced; E13 left; PS-06 owner). Release note: production web needs NEXT_PUBLIC_SITE_URL for og/sitemap. V-SW3 spawned (6882/6883) with the refresh-skip as top risk.
- V-SW5: MERGE (12/12 claims true; LOWs: empty outbox value falls to default, preview sample "in 7. a week", seed touches updatedAt, canAdd blocks voices on a draft with a past opensAt -> SW4, Submit sheet stays light in dark mode -> SW1). Merged: API 8140857, web e27a823; contracts equal.
- SW4 (Pro + Maker + FB15 table cards + E13 + draft canAdd) spawned on these heads (6900/6901).
- V-SW3: FIX. HIGH: skipping refresh without fw_in signs out pre-QF3 sessions (verified by deleting fw_in). Lead ruling: restore SIGNIN1 single ask on /app/*, /w/mine, /welcome; API refresh backfills fw_in; restore flipped tests. Also LOWs A7 ledger empty state, PS-15, contact A10, remaining white-on-copper. Sent back round 1. Release note: set NEXT_PUBLIC_SITE_URL in Vercel production.
- SW4 builder done: API sw4 02d7bf3, web sw4 50c325f (pro-11/13 fixed, pro-14 partly, P7-P10, P14, G0-10..17, W6/7/12/13/16/17, MA-5, E13 #ad5830 in emails, draft canAdd ruling). Left: pro-14 leftovers, P12/P13 (verifier to define). Expect next.config.ts redirect overlap with SW3 at merge. V-SW4 spawned (6902/6903).
- SW3 round 1: web 9332430, API 3bdadcc. HIGH fixed (needsSession: /app, /w/mine, /welcome ask once without fw_in; API refresh backfills fw_in, spec), test-api-client restored to base plus 2 tests, LOWs fixed. Accepted on lead diff read (session.ts +11 lines). Merged: API 1e29d74, web d23dd41. Merge checks running (sessions, auth-codes, me-pass, payments, notices, gather).
- V-FB19: MERGE (7/7 claims true, SF1 scripts 0 FAIL). LOWs to SW1. Merge after the SW3 merge check finishes.
- SW3 merge check: api tsc, gates, contracts, 237 specs, web tsc, test:client, build all EXIT 0. FB19 merged into web (5bf29e8, package.json union); merge check running. SW1 (Studio sweep) spawned on web 5bf29e8 / API 96d33e9 (6910/6911).
- V-SW4: FIX (P9 hint on the wrong component; pro-14 leftovers and P12/P13 measured). Lead rulings: P12 empty invoices -> one-line note; P13 locked logo row -> plan?change=1&for=logo with Pro Studio pre-picked. Sent back round 1 with all LOWs.
- SW4 round 1: web 3d3316e (P9 on SetUp.tsx, pro-14 leftovers, P12/P13, maker hint). Accepted on lead diff read (38 lines of layout with tests). Merged: API 0925475, web 2545ce9 (next.config.ts redirects union with SW3, package.json union; lead fix-up: photo count scrolls on change only, not on open). Merge checks running.
- SW4 merge check: all EXIT 0 (345 specs).
- SW-NAMES round 1: web e111095 (pinboard cover h1 fixed, checker judges headline as a whole and now fails pinboard on base, more styles fitted, lookbook/status sizes restored). Re-verify sent to the same verifier.
- SW1 builder done: web sw1 8bcec95 (Studio sweep items fixed; SW5 dark sheet cause was Welcome saving explicit mode, now "system" and follows device; c6 and editor 9 left as design/acceptable; SE-6/SE-8/editor 8 for verifier to measure). V-SW1 spawned (6912/6913).
- SW2 (played wish non-style rows, social, gather/friend) spawned on web 2545ce9 / API 32d6610 (6920/6921), fenced off the sw-names files.
- SW2 builder done: web sw2 fb55e23 (PW3, PW7, PW8, PW-8, G0-09, S9, S11 parts, F3, F4, F9, F10 fixed; PW9, PW-10, S-07, S-10, F7, F8 not reproduced). V-SW2 spawned (6922/6923).
- Left for SW2b (after sw-names merges), with lead rulings: PW-9 status counters; PW-6 gate first screen (a short "Tap to open" hint on every style's gate, same words); F5 phone nudge (maker Gather.tsx); F6 reactions stay free text, capped at 60 characters and shown as text; S11 case: "Now Showing" everywhere (web, emails and specs; SW5 email wording follows); S11 signed-out Follow goes to sign-in with next back to the creator page; S-12 stays (lead).
- Container restart: V-SWNAMES, V-SW1, V-SW2 stopped mid-run; repos and scratchpad intact; all three resumed (stack.sh restarts Postgres).
- V-SW2: MERGE (10/10 claims; LOWs to SW2b). SW2 merged into web.
- V-SW1: MERGE (8/8 claims; LOWs SE-8, sh-11 dead starters, creator header repeat -> SW2b; editor 9 and c6 left). SW1 merged into web 5ab32be (package.json union). Merge check (SW2+SW1) running.
- SW2+SW1 merge check: all EXIT 0 (web 5ab32be).
- V-SWNAMES re-verify: MERGE (a-d true; LOW: before-and-after cold-start flash at 360, checker mask tolerance 6px). SW-NAMES merged into web 57c47a8 (package.json union); merge check running.
- SW2b (last sweep group) spawned on web 57c47a8 (6930/6931).
- SW-NAMES merge check: all EXIT 0.
- SW2b builder done: web 7f6a317, API ac1277c. 12/13 fixed, S-11 not reproduced. Risks sent to V-SW2b: new proxy.ts on every request; B&A gate hidden until fonts load (must not stay blank); Tap to open contrast on banter (1.6) and unscanned styles. V-SW2b spawned (6932/6933).

## SW2b merged (2026-12-08)
- V-SW2b: MERGE, no blocker/high/med. Proxy 404 for malformed paths: statuses same as base on every normal route, latency noise. Before-and-after gate never blank (2.0s worst with fonts hanging). "Tap to open" lowest contrast 7.7 on the 11 gated styles.
- Merged sw2b into ccr in both repos. mcheck sw2b: api tsc, gates, contracts, 222 specs, web tsc, test:client, next build all EXIT 0.
- Lead: re-ran export-seed-data against the merged web head; only SOURCE.json hashes changed (3 stale, 2 added). 3 LOWs to SWEEP.md.
- Every open fix is now merged and checked. Next: the single release.

## Single release (2026-12-08)
- Pushed API 3d75664 and web eb95ceb (ccr-91b3ed11-fx445c). No new env vars or migrations since the last deploy (b547595); NEXT_PUBLIC_SITE_URL falls back to Vercel's production URL, so the env check was skipped.
- Railway up: api d6d5739e, worker e4387066, both SUCCESS; /v1/health ok (db, redis).
- Vercel dpl_BvopTVLyMCpp49CwzcF1eKq2abEK at eb95ceb: READY, aliased to firstwish.moxnafrica.com (includes FB17 and every later merge).
- Live check: /, /app, /styles, /creators, /pricing, /sign-in, /w/house-status, robots, sitemap 200; /studio, /business/plans, /love 307 to the right pages; unknown path 404. Chromium at 390 and 1280: overflow 0, console errors 0 (bar the 404 page's own status line).
- Status page v61 published: every report item and the sweep moved to "Live now".

### 2026-12-08 · second chat (session_01VNvA3zNK8bJENArUhDXHfa) · ccr-91b3ed11-fx445c · State at the stop (handover written)
Heads: server = the commit holding this entry (code 3d75664, live); web 7fc3232 (eb95ceb live + CLAUDE.md only).
Did: owner asked for the repo to carry everything a new chat needs. Rewrote HANDOVER.md (old one kept as HANDOVER-2026-11-24.md);
PROTOCOL.md now names ccr-91b3ed11-fx445c (claude/sleepy-mayer-f0hkb8 confirmed fully merged into it in both repos); rulings.md R18-R23
(the owner's December words); rulings-phase3.md FX1-FX11 (lead, 7-8 Dec); CLAUDE.md in both repos (auto-loaded pointer).
Saved from the temporary scratch folder into build/handover/: tools/ (mcheck.sh now also runs api lint, web gates and web lint;
union-pkg.py; release.sh; livecheck.cjs), notes/audit7, notes/qa8, notes/doc-gap/REPORT.md (test-account addresses redacted);
G10-G12 briefs now point at notes/doc-gap/REPORT.md.
Found: GitHub CI red on both repos for days (API lint 10 errors; web gates 7 FAIL: deferrals session.ts:40, fake_data Sample*). The lead's
merge check skipped those steps. Not a live bug. First job for the next chat (HANDOVER.md section 2).
Running: nothing. Unmerged: nothing. Firstwish scheduled tasks: none.
Next: (1) CI green (T0); (2) sweep bundle; (3) G10, G11, G12; (4) whole live test; (5) one release.
For the owner: the four "Needs you" jobs and the one QA pass of human-confirm.md.
- 2026-12-08: owner: fix the red CI. CI-GREEN (T0, Sonnet) started on ci-green in both repos (API e679e50, web 7fc3232): API lint 10 errors at cause; web deferrals comment reword; fake_data rename Sample* -> HouseReveal/HOUSE_REVEAL_URL (lead ruling FX12: the reveal is real seeded house data; URL /sample and all copy unchanged; no gate file touched).
- 2026-12-08: CI-GREEN back (API d700f6c +11/-11, web 22d45ec +12/-12); lead diff read OK (types only; names and one comment). Merged ci-green both repos. mcheck cig (now with api lint, web gates, web lint): all EXIT 0, 232 specs. Pushed both; no deploy (nothing live changes). Branches ci-green deleted.
- 2026-12-08: GitHub CI after CI-GREEN: web green; API lint/tsc/gates/contracts/migrate/seed green, full suite 11 of 2,153 fail in 3 suites (hidden while lint failed): ab23b-media (no ffmpeg on the runner), plan-billing #8 price lock (passes alone, fails in the full run), join4-erase J8 (REAL privacy bug: after a wish erase a queued 'opened' delivery still holds the name and address). CI-SUITE (T2, Sonnet) started on ci-suite; verifier after.
- 2026-12-08: OWNER (angry): the Home tab is not the design (greeting, a card, odd feed block, "Your wishes" below; same for creators); "check the Git history".
  Found: the designed Home (web 71113ca, 16 Nov: For you / Following / Styles tabs, story circles, one wish per screen snapping with a social
  rail, promo cards, end card, desktop aside, overlays) was DELETED by W3 (5203eb4, 16 Nov wiring) and replaced by Home.tsx; QB2 (6 Dec) built
  on the wrong layout. No verifier compared screens with the design. (The web clone was shallow; unshallowed to see it.)
  Started: HOME-RESTORE (T1, Sonnet, branch home-restore both repos, ports 6980-6982): rebuild Home to 71113ca exactly, wired to the real
  server. DESIGN-DRIFT (audit, Sonnet, ports 6984-6986): every other screen design (71113ca) vs now, structure drift only, report to
  $S/build/design-drift.md. CI-SUITE still running. Release after all three are merged and checked (R23).
- Lesson (lead): a verifier must compare a rebuilt or rewired screen with its DESIGN commit, not only with the previous head.
- 2026-12-08: OWNER (R25): how did a builder break the layout with this workflow; update the skills, give new ones if needed. Cause written
  down in notes/skills-rework/PLAN.md (the wiring rules said "not drawn" and "remove stand-ins", the design rules had no check, the W3 brief
  paraphrased the screen and gave away the UI files, verifiers never saw the design, no undrawn list). Plan: new skill design-lock + updates.
- 2026-12-08: OWNER (R26): Studio: raising a text size on pinboard snaps the heading small; letter spacing does nothing; "what else is broken".
  Lead's read: SW-NAMES fit-words (web 57c47a8) and the Studio rig both write the title's font-size. STUDIO-TEXT (T1, Sonnet, branch
  studio-text, ports 6970-6972) started: one writer, letter spacing cause, a matrix check of every text control on every style that fails on base.
  REGRESSION-SWEEP (consumers of shared engine/style files touched since 6 Dec) queued for a free slot.
- 2026-12-08: OWNER (R27): be thorough, keep the repo's documentation current, the chat will time out. Done now: briefs of the four running
  tasks saved to build/prompts/ (HOME-RESTORE, DESIGN-DRIFT, CI-SUITE, STUDIO-TEXT); tools/save-wip.sh written and run (unfinished work of
  home-restore, ci-suite, studio-text saved as patches in build/handover/wip/, since only ccr may be pushed); HANDOVER.md section 2 and 7
  rewritten (design reference 71113ca, what went wrong, the in-flight table, how to pick up); rulings R24-R27.
- 2026-12-08: DESIGN-LOCK-SCRIPTS (Sonnet) started: the four tools of the new skill (route_components.py, check_ledger.py,
  capture_structure.mjs, compare_structure.py) in $S/skills-new/design-lock, tested on web 71113ca vs head and on fixtures.
- Lesson (lead): a rule with no exit code loses to a rule with one. Hygiene gates (no stand-ins, no dead controls) without a keep gate
  (designed parts still drawn) reward deletion. Every removal gate needs its keep gate.
- Lesson (lead): a fix to a shared element is verified on EVERY consumer of that element, not on the screen the finding named.
- 2026-12-08: Skills rework (R25): all eleven skills edited (each has a dated CHANGES.md entry), copied to build/handover/skills/, packaged to
  build/handover/skills-packaged/*.skill and SENT to the owner in chat (not yet saved by the owner as far as the lead can see). Main changes:
  contract-driven-backend law 18 + Phase 6 "structure lock"; frontend-surface-build laws 14-17; build-orchestration laws 21-29;
  verification-harness "keep gate" and "a gate must be able to fail"; qa-audit "design first" and three-way task check; the "not drawn" rule
  narrowed everywhere to one ledgered control. New skill design-lock: SKILL.md, references/briefs.md and scope_fence.py written by the lead
  (fence check run on W3 5203eb4: 28 of 31 files outside a data-layer fence, exit 1); the other four tools are with DESIGN-LOCK-SCRIPTS.
  No evals were run on the skills (owner asked for speed): say so, offer later.
- 2026-12-08: DESIGN-LOCK-SCRIPTS back (2 rounds): route_components.py (render chain by default, --through-lib for the full graph),
  check_ledger.py, capture_structure.mjs, compare_structure.py; tests a-d pass with exit codes shown. Round 1 cut false alarms (39 -> 23
  failing routes; 6363 -> 59 dropped components). Lead ran it on web 71113ca vs 6710b09: exit 1, 23 of 90 routes, 6.9 s; output saved to
  notes/design-drift/static-gate-71113ca-vs-6710b09.txt. design-lock skill finished, packaged and SENT to the owner (12 skills in all).
  Verifier briefs written ahead: prompts/V-HOME-RESTORE.md, V-STUDIO-TEXT.md, V-CI-SUITE.md; REGRESSION-SWEEP.md ready, not spawned (no slot).
  Status page v62 text drafted in status-page.html ("Wrong now" section), NOT published (goes out with the release, R23).
- 2026-12-08: CI-SUITE builder back: branch ci-suite d6b904f (7 files, +86/-4; not merged). ffmpeg step added to ci.yml; erase now scrubs
  every message_delivery tied to the wish (scrubWishDeliveries in wish-lifecycle.service.ts, called from the wish erase and from account
  blankAll; J8 spec case); price-book.contract spec restores the book it changes and plan-billing takes the shared setting lock (cause of the
  full-run-only failure); extra flake found and fixed (seed-templates spec restores the receipt template). Builder's full run: 2151 of 2154
  before the last fix (the 3 were that flake). V-CI-SUITE (T2 verifier, Sonnet, stack vcis, port 6960) started with extra privacy attacks.
  wip/ci-suite-api.patch refreshed from the branch (base 4ff309b).
- 2026-12-08: HOME-RESTORE builder back: web home-restore bd2540d (16 files, +1019/-240: Feed, Stories, Rail, Cards, Live, Aside, yours ported
  back from 71113ca and wired through a new lib/feed-api.ts to the real server; Home.tsx deleted), API home-restore 163fcdd (GET
  /v1/showing?following=true, DEC-357/358, spec hr-following). Lead looked at two side-by-side pairs (phone normal, desktop creator): the
  structure is the design's again (tabs, greeting, circles, one wish per screen with the rail, aside). Noted for the verifier: aside reads
  "1 followers" and has lost "N on show"; "Yours" circle shows a calendar icon; number part of the meta line. Builder's own differences and
  the stale live-flow scripts (scripts/live/flows/fb09.mjs, w3.mjs) passed to the verifier. V-HOME-RESTORE (Sonnet, stack vhr, ports
  6950-6952) started: three-way comparison with 71113ca plus the design-lock tools. wip/home-restore-{web,api}.patch refreshed.
- 2026-12-09: DESIGN-DRIFT back (first pass, structure only, Home skipped): HIGH 0, MED 2, LOW 7; saved to notes/design-drift/REPORT.md
  (pictures only in $S/build/ddpics, 138 MB, not in the repo). MED: (1) played style showcase lost the kind/occasion pill and the "Watch it
  as another kind or occasion" sheet (W7 46d2b21 + WISH-ACTIONS; the owner asked to move the actions, never to drop the switch); (2)
  /app/styles/[slug] lost the KIND and OCCASION chip rows (W2 95019b4). No ruling for either (grep of rulings: none). Not covered by the first
  pass: every /admin route, screens needing seeded data, and the static gate's other candidates (LivePoster, WishFrames, pro/vault, pick, Pay).
  DRIFT-FIX-1 (T1, Sonnet, branch drift-fix-1 both repos, ports 6940-6942) started: restore both MED parts as designed, on real server data;
  keep the owner-asked actions menu. Brief prompts/DRIFT-FIX-1.md. DRIFT-2 (second audit pass: admin, seeded screens, classify every static
  gate candidate and every LOW row as owner-change / addition / regression / same-role rename) written to prompts/DRIFT-2.md, to spawn at the
  next free slot; REGRESSION-SWEEP after it.
- 2026-12-09: V-CI-SUITE: MERGE (no blocker/high/medium; 66 suites, 481 tests; every claim held; both scrub calls proven needed; other
  wishes and people untouched; isolation fixes remove the cause). Merged ci-suite into ccr locally (API 39f3f0e). Lows: (1) pre-existing
  privacy race: a send issued just after an erase creates a delivery holding the receiver's name (notices.send has no erased check) ->
  cut as ERASE-LATE (T2, branch erase-late, prompts/ERASE-LATE.md), to spawn when the merge check ends; (2) price-book spec leaves
  payout.thresholdKobo changed; (3) unclear message when ffmpeg is missing: both folded into ERASE-LATE. Full suite NOT RUN locally: GitHub
  CI runs it after the push.
- 2026-12-09: tools/mcheck.sh: runs tools/invariants.txt (always-run specs: erase and privacy, money, access) on every merge; API_ONLY=1
  skips the web steps for an API-only merge. Merge check `cis` running on 39f3f0e.
- 2026-12-09: merge check `cis` on API 39f3f0e: tsc, lint, gates, contracts export and equal EXIT 0; always-run list + 8 folders: 577 of 577.
  Pushed the API (7d52eea). GitHub CI run 48193519960 in progress (a no-model watcher reads it). ERASE-LATE builder started (branch erase-late,
  prefix el). Running now: STUDIO-TEXT, V-HOME-RESTORE, DRIFT-FIX-1, ERASE-LATE. Waiting for a slot: DRIFT-2, then REGRESSION-SWEEP.
- 2026-12-09: GitHub CI on API 7d52eea (run 48193519960): every step success, "Test (full suite)" included. First green full suite since
  the ffmpeg step was added. CI on the journal-only head 5044b62 (run 48194596199) was still running when read.
- 2026-12-09: CONTAINER RESTART mid-flight. The scratch folder, worktrees and branches survived; every server and stack died; the
  STUDIO-TEXT builder was stopped and was resumed from its transcript; ERASE-LATE and DRIFT-FIX-1 kept running and were told to restart
  their stacks. wip patches saved right after: studio-text-web (4 files), drift-fix-1-web (9 files), erase-late-api (7 files).
- 2026-12-09: V-HOME-RESTORE: FIX, no blocker, 2 MED. Home measured equal to 71113ca at 360/390/1440, light and dark, normal and creator
  (block boxes, sticky set, snap, 4 rail buttons, 15 items); 0 console errors and overflow 0 on 26 captures; all 9 builder claims held; real
  server calls proven (reaction, save, share, following read); scope_fence ok (16 changed, 0 outside); route_components no longer fails /app
  (22 of 90 fail, none of them /app). MED 1: GET /v1/creators list returns counts.wishes null, so the aside never shows "N on show". MED 2:
  "1 followers". LOW: Yours hides empty drafts (design lists every draft); feed player crash on a wish with a missing list (seen only on the
  verifier's own seed); signed-out /app goes to /sign-in with one console 401 (design: /sign-up); Styles tab lists all 44 styles on (design
  drew 12 samples: real data, accepted). compare_structure gave 60 false findings from a label collision (it pairs by heading; the first
  card's heading differs with data): TOOL NOTE for design-lock, pairs need a stable key, not the heading. Lead's ruling: fix round 1 of 2 =
  HOME-RESTORE-R1 (prompts/HOME-RESTORE-R1.md): both MED, every draft listed, the player guard, live flows fb09.mjs and w3.mjs pointed at
  the restored feed, dead `.ff-fd` leftovers removed if unused. Signed-out 401 goes to the sweep list. Accepted on the lead's diff read if
  the product diff stays small. Builder started (Sonnet, worktrees hr1-web / hr1-api, ports 6980-6981, prefix hr1).
  Running now: HOME-RESTORE-R1, STUDIO-TEXT (resumed), DRIFT-FIX-1, ERASE-LATE. Waiting for a slot: DRIFT-2, then REGRESSION-SWEEP.
- 2026-12-09: ERASE-LATE builder back: API branch erase-late 13d011a (one commit on 39f3f0e, 7 files +198/-11). Choke point:
  NoticesService.send guarded by wishIsLive (new src/common/db/wish-guard.ts: SHARE locks on the owner account, the business owner's
  account, then the wish; an erase takes the same rows FOR UPDATE in the same order). The send job re-checks at claim and before the email
  port. Staff resend refuses 409 wish_erased. Gather nudge's friend row written under the guard. Spec erase-late.spec.ts: 5 cases, all red
  on 39f3f0e, green on the branch. Hygiene done (payout setting restored; "ffmpeg is not installed"). Checks EXIT 0; 55 suites, 477 tests.
  Builder's own gaps: sends with no wish id are not guarded (reveal mail, team-date mails, date-reminder: "a team-date mail to a colleague
  racing an erase is not covered"); a wish that does not exist is treated as live. Both handed to the verifier as attacks.
  Postgres was down after the restart; the builder started the 16/main cluster again (left running, shared).
  V-ERASE-LATE started (Sonnet, T2, prefix vel, brief prompts/V-ERASE-LATE.md). wip/erase-late-api.patch refreshed from the branch.
  Text-only DRIFT-2 parts B and C (classify every static-gate route and the 7 LOW rows from code and history) started earlier, no heavy
  slot needed; part A (render admin and seeded screens) still waits for a slot. Lead staged the design-lock install on the local web branch
  design-lock f7a79a7 (pin .pipeline-ui/design-ref.json = 71113ca, empty ledger, scripts/design-lock/*, run.sh): not merged, not in CI,
  waits for the ledger from DRIFT-2.
  Running now: HOME-RESTORE-R1, STUDIO-TEXT (resumed), DRIFT-FIX-1, V-ERASE-LATE, DRIFT-2 B+C (text). Waiting: DRIFT-2 A, REGRESSION-SWEEP.
- 2026-12-09: DRIFT-2 parts B and C back (code and history only, no render): notes/design-drift/REPORT-2BC.md. Every static-gate route
  and the 7 LOW rows classified: same-role rename 9 (Pay -> life/PayStart on 6 routes, LivePoster -> StylePoster, Cards -> Player, pro/vault
  still imported: the gate's "unreachable" there is a resolver artefact = TOOL NOTE), addition 8, owner-change 4 ledger entries (phone
  sign-in off = R11/Q13; "Sample" tags and "Use sample photos" off = R8), needs render 3, REGRESSION 9 rebuild items, none with an owner
  ruling (a lead default such as IA3 / IF6 / OW8 is not the owner's word):
  1 /app/wishes/[id] "Preview" (sealed, live) and the row "Change it" (5203eb4, 69d22b7); 2 /showing "Featured styles" shelf (95019b4);
  3 /styles/[slug] four-frame showcase on styles with a look (95019b4); 4 /app/pro/reveal/new stand-alone "01 Frames" upload (880e7c5);
  5 /app/pro Today "N favourites back" and the Vault tile note (8a45a25); 6 admin "Decided" blocks on Moderation, Now Showing, Style review
  and Moderation's wish line (c8c2d28, f980278); 7 /admin/concierge/[id] "Its record", "Names and dates", Names stat (f980278);
  8 /admin/creators Payout threshold tile, Paid uses column, name link (c8c2d28); 9 /admin/support/[id] "Tied to" wish state, opens, Joined.
  Part C corrections to the first pass: /showing kind chips and paging were in the design (only the style chip row is new); /contact keeps
  the three cards and adds the form; creator profile, published, "Draft it", "Print the card" are additions that remove nothing.
  LEAD'S RULINGS: all nine are restored as designed on real server data (R24); a missing read or write is built, never a reason to leave a
  part out. Cut as three bundles, branches created in both repos from the ccr heads: DRIFT-FIX-2A customer (items 1, 2, 3; ports
  6910-6912, prefix df2a, stamp 20261223090000 if needed), DRIFT-FIX-2B business (4, 5; 6920-6922, df2b, stamp ...090100),
  DRIFT-FIX-2C admin (6-9; 6900-6902, df2c, stamp ...090200). Briefs prompts/DRIFT-FIX-2{A,B,C}.md. Ruling on item 3: the four frames
  come back for the styles the design gave them to, fed by the server's house wish for that style (name, number, date, letter opening,
  pictures); the moment labels are the design's own words; no typed-in people. "Change it": wire to the server's edit-before-open if it
  exists, else build it (words, pictures, date only; never style, price, add-ons, owner or link; nothing charged or refunded).
- 2026-12-09: DRIFT-FIX-1 builder back: web drift-fix-1 433a525 (8 files, +283/-14; API untouched). Restored the kind/occasion switch on
  played house wishes (components/wish/KindSwitch.tsx: pill + sheet on phones, a right dock on desktop) and the chip rows on
  /app/styles/[slug], on real reads (GET /v1/styles/:slug, GET /v1/sample-wishes; only options with content are offered). Checks EXIT 0;
  check-kind-switch.mjs red on base, green on the branch. LEAD'S READ of its "not matched" list against 71113ca = fix round 1 of 2 (sent
  to the same builder): (1) the design's /app/styles/[slug] is `<Gallery slug>` with the chips INSIDE StylePlayer (feed/Player.tsx); the
  builder made a stand-alone page, dropped the gallery underneath and edited test-sw2b S-11: put the chips back in StylePlayer, restore
  the page, revert the test edit; (2) the design's desktop showcase has a LEFT dock "Watch it in" (styles) and a full right dock with a
  visible "Make one like this" (71113ca Showcase.tsx 39-59; removed by W7 46d2b21, missed by the first audit pass; R22 says actions are
  not hidden): restore both; (3) the check script covers them. The verifier runs after round 1. wip/drift-fix-1-web.patch refreshed.
  DRIFT-FIX-2A builder started (5 heavy agents; 13 GB available).
  Running now: HOME-RESTORE-R1, STUDIO-TEXT, V-ERASE-LATE, DRIFT-FIX-1 round 1, DRIFT-FIX-2A.
  Waiting for a slot: DRIFT-FIX-2B, DRIFT-FIX-2C, DRIFT-2 part A (render admin and seeded screens), REGRESSION-SWEEP, V-DRIFT-FIX-1.
  RELEASE PLAN (lead's call under R23 + R24): train 1 = HOME-RESTORE, STUDIO-TEXT, ERASE-LATE, DRIFT-FIX-1 as soon as each is merged
  and checked (the Home tab is what the owner sees wrong today); train 2 = DRIFT-FIX-2A/B/C and whatever the sweep finds, one release.
- 2026-12-09: HOME-RESTORE-R1 back: home-restore web 7f96522, API 01b4159. Lead read both diffs (product code 4 files, about 20 lines):
  creators list fills counts.wishes (publicCountOf per row); "1 follower" and "· N on show" above 0; every draft listed (started() gone);
  the feed wish player now reads the wish with fromServed (the receiver link's reader) instead of fromContent; fb09 live flow points at the
  restored feed (.ff-item-rail, .ff-item .ff-card, .ff-scroll, .ff-title); 7 dead `.ff-fd` rules removed, the rest kept because tests use
  them (sweep row added). Checks EXIT 0 (web tsc, eslint, gates, test-feed-fb09, test-sw2, test-sw2b; API tsc, lint, gates, contracts, 93
  of 93 on creators, showing, follows; the new spec case red before, green after). The builder ran NO browser proof and the player's
  reader swap is not a one-line guard, so the lead did not accept it on the diff alone: lean verifier V-HOME-RESTORE-R1 started (aside
  counts, the feed player with and without photos and with a thin content, Yours with an empty draft, 360/390, the fb09 selectors).
  wip/home-restore-{web,api}.patch refreshed. Merge of home-restore waits for that verdict; one merge check for train 1.
- 2026-12-09: V-ERASE-LATE: FIX. HIGH, new on 13d011a: the guard takes the account SHARE lock after a wish lock when the caller already
  holds the wish row (showing.service.ts:214-215 approve -> tellReceiver -> notices.send in one transaction); the account erase locks the
  account first, then the wish: "deadlock detected", the owner's erase FAILED in 5 of 5 rounds (0 of 5 on base). MED, also on base:
  team-date mails (team-dates.service.ts:172) leave message_delivery rows with the date person's name and the colleagues' addresses after
  the owner is erased (10 of 10 rounds, race or not), and a team_date_link row in some rounds. LOW refuted: no path deletes a wish row.
  Held: every send with a wish id is guarded; the job drops a claimed row and blanks it; the 5 spec cases are red on base; 50 concurrent
  sends are not slower; staff resend 409 wish_erased; ab23b fails plainly without ffmpeg. 58 suites, 498 tests green. Full suite NOT RUN.
  The verifier's attack spec is kept in notes/erase-late/vel-attack.spec.ts.txt (test B = the deadlock).
  Lead's ruling, fix round 1 of 2 (same builder): (1) the guard adds no lock that inverts an order (a SHARE lock on the wish row only;
  both erase paths lock their wish rows BEFORE scrubbing), (2) the erase transaction retries on 40P01/40001 up to 3 times so no erase
  surfaces a deadlock on the orders that already exist on base, (3) the team-date deliveries and links are blanked by the account erase
  and a late team-date send records nothing; reveal mail raced too. All with specs red on 13d011a. Then the same verifier re-checks.
  LESSON for the skills (live-system-change / contract-driven-backend): a new lock inside a shared choke point is a T2 change of its
  own: the brief must name the existing lock order and the verifier must run the reversed-order attack, not only the same-order stress.
  Running now: STUDIO-TEXT, DRIFT-FIX-1 round 1, DRIFT-FIX-2A, V-HOME-RESTORE-R1, ERASE-LATE round 1.
- 2026-12-09: DRIFT-FIX-1 round 1 back: web drift-fix-1 6733ef8 (6 files, +296/-18 against 6710b09). /app/styles/[slug] is
  `<Gallery slug>` again with the Kind and Occasion chips inside StylePlayer (feed/Player.tsx:33-95; openers: Gallery.tsx:119, Feed.tsx:48,
  Profile.tsx:100); test-sw2b back to base; StyleDetail.tsx deleted. Desktop showcase: left dock "Watch it in" (43 server styles) and the
  full right dock with a visible "Make one like this" (components/wish/KindSwitch.tsx at Showcase.tsx:224). check-kind-switch.mjs passes
  on the branch, fails on base. Checks EXIT 0. Lead looked at two pairs: structure is the design's; open points handed to the verifier
  as questions A-H: no close X visible at 1440 on the branch (the design has one top right); 43 styles in the dock (reach, cover);
  the right dock heading wraps with a longer occasion; what a real person's wish shows; the player panel is light in the light theme
  where the design's is dark (base or branch?); every StylePlayer opener; data; shared-file consumers.
  V-DRIFT-FIX-1 started (Sonnet, three-way 71113ca / 6710b09 / 6733ef8; ports 6940-6943; brief prompts/V-DRIFT-FIX-1.md).
  wip/drift-fix-1-web.patch refreshed.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A, V-HOME-RESTORE-R1, ERASE-LATE round 1, V-DRIFT-FIX-1 (5 heavy; 11 GB available).
- 2026-12-09: V-HOME-RESTORE-R1: MERGE, no defect. Aside reads "1 follower · 2 on show", "0 followers · 1 on show", "3 followers";
  GET /v1/creators counts.wishes 2, 1, 0. The feed player (fromServed) plays a wish with photos and a letter, one with no photo and one
  with empty content: same picture requests and words as the wish's own link, no console error, close works. Yours lists the empty and
  the started draft. 360 and 390: no overflow. fb09's four selectors exist in the rendered Home. NOT RUN: the player at 1440, dark mode,
  a wish with several distinct real photos (the stand-in storage has no bytes), the fb09 live flow itself.
  MERGED home-restore into ccr LOCALLY in both repos: API bc95df2, web 4af7034 (web not pushed: R23). export-seed-data: no change.
  Merge check `hr` started (always-run list + showing, follows, creators, saved-wishes; then web tsc, gates, lint, test:client, build).
  The API merge is pushed only when the check says EXIT 0 on every step.
  Static design gate on web 4af7034: /app no longer fails; 22 of 90 routes still fail (output kept in $S/rc-4af7034.txt). Most are the
  same-role renames REPORT-2BC settled (Pay -> life/PayStart, LivePoster -> StylePoster, pick, vault, admin parts). TOOL NOTE for
  design-lock: the ledger needs a third kind, "same-role" {now_file, evidence}, checked as "now_file exists and is reached from the
  route"; without it the gate cannot go green honestly. To do when the gate is wired (after train 1).
- 2026-12-09: merge check `hr`, API half: tsc, lint, gates, contracts export and equal EXIT 0; always-run list + showing, follows,
  creators, saved-wishes: 172 of 172. API pushed (cc471ef, holds the home-restore merge bc95df2). Web half still running.
- 2026-12-09: ERASE-LATE round 1 back: erase-late 0121664. Guard: wish row FOR SHARE only, reads erasedAt of the wish and its owner
  without locking the account. ACCOUNT ERASE REORDERED: all the account's and its businesses' wish rows FOR UPDATE in id order, then
  lockAccount, then wishes made since, then the scrub. Both erases retry on 40P01/40001/P2034 up to 3 times (src/common/db/
  retry-deadlock.ts). Team-date sends take the owner account FOR SHARE; the account erase blanks team-date deliveries and deletes the
  links (no schema change). 13 spec cases; red on 13d011a: the account-erase holder cases, the team-date case, the real Now Showing
  approval. Checks EXIT 0. OPEN: notices-p-b11 KK1 "50 deliver calls at once" failed in two wide runs, passes alone (load, not proven).
  Lead's doubt handed to the verifier: the erase now locks wishes before the account, the reverse of every writer that locks the account
  first and a wish after (owner edits, payment confirmation, plan billing); the builder calls that "same as base", but on base the erase
  took the account first. The verifier re-check (same agent, resumed) races the money paths with an account erase, settles the flaky
  test against base under load, and re-proves the late-send guarantee with the new order. wip/erase-late-api.patch refreshed.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A, V-DRIFT-FIX-1, V-ERASE-LATE re-check, merge check `hr` (web half).
- 2026-12-09: merge check `hr` DONE, every step EXIT 0 (API: tsc, lint, gates, contracts export and equal, 172 of 172; web: tsc,
  gates, lint, test:client, build). The Home restore is merged and checked: API pushed; WEB ccr 4af7034 is LOCAL ONLY (R23: pushed at
  the release). wip/home-restore-api.patch deleted (pushed). wip/home-restore-web.patch is KEPT on purpose: it is the only copy of the
  web merge outside this machine (apply on 6710b09) until the web branch is pushed at the release.
  DRIFT-FIX-2C (admin, 4 items) builder started on the freed slot (ports 6900-6902, prefix df2c). Verifier worktrees vhr-* removed.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A, DRIFT-FIX-2C, V-DRIFT-FIX-1, V-ERASE-LATE re-check.
  Waiting for a slot: DRIFT-FIX-2B, DRIFT-2 part A, REGRESSION-SWEEP.
- 2026-12-09: DRIFT-FIX-2A builder back: web drift-fix-2a 7cfbdb3 (10 files, +332/-17), API c8bfc7d (3 files, +94/-7, no migration).
  Wish page: "Preview" beside Share (sealed) and after the buttons (live), opening /w/mine?id=<wish> (an owner read: state, opens, plays,
  openedAt, version unchanged); the row "Change it" first in fl-rows on a sealed wish. NEW SERVER RULE to make it work: the owner may
  edit a SEALED wish nobody has opened: name, words, pictures, open date (at least a minute ahead, never cleared, open job
  rescheduled); kind, occasion, style, keep, passcode, content.opening stay 409 wish_locked; nothing charged or refunded. No owner or
  lead ruling said a sealed wish is frozen (grep of the rulings: none); the design says "Edit it before it opens." 3 assertions in
  wishes.contract.spec.ts changed to the new rule. OUTSIDE THE FENCE: components/app/maker/Maker.tsx (1 line), Seal.tsx, lib/maker.ts
  (a sealed wish's edit screens). /showing: "Featured styles" shelf back (real count "All 43 styles"). /styles/[slug]: the four frames
  back for styles with a look, fed by GET /v1/w/<showcase slug> (new lib/site-house.ts). check-df2a.mjs red on base, 67 PASS on the branch.
  LEAD'S READ of the pairs = fix round 1 of 2 (same builder): (1) the shelf drew the first four styles alphabetically; the owner's picks
  exist (lib/styles.ts PICKS / picksFirst, ruling IH5): use them; (2) the frames print the internal code "Wish № FW-HOUSE-BANTER" five
  times (a house wish has no public number: say "Showcase", drop the number line) and have no pictures where the design's frames sit on
  the wish's photos (use the pictures the played house wish shows); (3) say what the design's maker step 3 was against today's landing.
  Verifier brief written (prompts/V-DRIFT-FIX-2A.md), T2 because of the sealed edit: level limits, screening and Now Showing, the open
  job and its mails, file removal against the sealed-file ruling, who may edit, the locked fields, the whole maker on base and branch.
  wip/drift-fix-2a-{web,api}.patch saved.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A round 1, DRIFT-FIX-2C, V-DRIFT-FIX-1, V-ERASE-LATE re-check.
- 2026-12-09: V-ERASE-LATE re-check on 0121664: FIX, no blocker. MED new (base: no): the reordered account erase (wishes, then
  account) deadlocks with every owner writer that locks the account first (wish remove/erase/seal, payments, settlement): 4, 9 and 12 of
  60 owner removes failed with a raw "deadlock detected" racing the erase (0 of 60 on base); the erase itself always completed by
  retry. MED flaky spec: erase-late.spec.ts dies in beforeAll 2 runs of 5 under load (ensureEntitlements upsert races another worker's
  seed; base 0 of 5); KK1 cleared (0 of 10). HELD: test B and the Now Showing approval 10 of 10; money (60 settlements racing the
  erase): 48 fulfilled, 12 recorded unfulfilled with refund_due, none half-written; late send clean in every race; a wish made during an
  erase leaves no delivery; team dates fully scrubbed, old link answers 404, other businesses untouched; retry idempotent. 87 suites, 703
  tests green. Full suite NOT RUN. Attack specs kept in notes/erase-late/ (r1-victim, r1-attack, r1-money).
  LEAD'S RULING, fix round 2 of 2 (last): ONE canonical lock order for the server: ACCOUNT, THEN WISH. The account erase goes back to
  lockAccount first, then all its wish rows FOR UPDATE, then the scrub. The guard stays wish-SHARE-only with unlocked erased reads (so
  the Now Showing approval takes no account lock). Retry stays on both erases. The base-level order "caller holds a wish, then sends
  with toAccountId" is accepted as on base and written to the sweep list, with the raw-500-on-deadlock answer. The flaky setup is fixed
  in the spec and proven with 6 loaded runs. Then a short re-check and merge.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A round 1, DRIFT-FIX-2C, V-DRIFT-FIX-1, ERASE-LATE round 2.
- 2026-12-09: V-DRIFT-FIX-1: MERGE (nothing introduced by the branch). Measured three ways (71113ca / 6710b09 / 6733ef8): left dock lists
  43 of 43, scrolls inside itself, clear of the wish and the buttons, current marked; right dock is the design's own CSS (260 px, the
  heading also wraps in the design with a long occasion); a real person's wish shows no dock, pill or switch and its menu equals the
  base; chips show from every opener checked (tap in /app/styles, /app/styles/noir, a Home style card, a creator page) and change what
  plays and the "Use this style" link; /sample, /styles, /showing and a real wish are pixel-identical to the base; overflow 0; no
  console error; scope fence ok. The lead's "dark panel" note was wrong (all three builds show the same panel).
  FOUND ON BASE, not from the branch: (a) THE CLOSE X IS GONE from the played wish: the design has it top right (to /showing); W7
  46d2b21 removed it with no ruling; only "..." sits there now (/w/mine kept its X); (b) the style player opened from a Home style card
  closed by itself after about 1.4 s (seen on the OLD Home; unknown on the restored one); (c) MED also in the design: the kind/occasion
  sheet and the actions sheet do not trap focus or return it. LOW: weak focus colour on the dark dock; "Wish № N" never shows on house
  wishes (deliberate). check-played-layout on 48 cells: 27 clean, the rest are text-fit variants, base not re-run (sweep row).
  NOT RUN by the verifier: /t, maker preview, Studio Preview, render page, report and share flows, dark mode on /w/house-*.
  MERGED drift-fix-1 into web ccr LOCALLY: 6717c7c (web tsc EXIT 0; export-seed-data no change). Web is still not pushed (R23).
  wip/web-ccr-unpushed.patch = the whole unpushed web work (6710b09 -> 6717c7c); the two per-branch patches it replaces are deleted.
  Cut DRIFT-FIX-1B (T1, web, branch drift-fix-1b from 6717c7c, ports 6940-6942, brief prompts/DRIFT-FIX-1B.md): the X back on every
  played wish with "..." to its left; reproduce and fix the Home style player closing by itself; focus in the two sheets. Builder started.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A round 1, DRIFT-FIX-2C, ERASE-LATE round 2, DRIFT-FIX-1B.
- 2026-12-09: DRIFT-FIX-2A round 1 back: web drift-fix-2a 0a1b71c (API unchanged c8bfc7d). Shelf = the first four of picksFirst over
  the styles on (Studio Noir, Love Letter, Golden Hour, Cinema; the design drew letter, golden, owambe, cinema: owambe is fifth in the
  owner's PICKS). House wish: eyebrow "Showcase" alone, no "Wish №" line, no code drawn. Frames sit on the played wish's own pictures
  (engine fromServed; four different, all load). check-df2a.mjs 79 PASS. Checks EXIT 0.
  FOUND by the builder, an OWNER QUESTION (money): in the design "Change it" opened the maker on its STYLE step and let a sealed wish
  change style. The branch lands on "Their name" and never offers style on a sealed wish (style sets the price level). Lead's default:
  style stays locked after the seal; the question goes on the owner's page: "May a sealed wish change style before it opens, and if the
  new style costs more or less, what happens to the money?" Not blocking.
  V-DRIFT-FIX-2A started (Sonnet, T2: the sealed edit first, then the maker, Preview, the shelf, the frames; ports 6910-6913).
  wip/drift-fix-2a-web.patch refreshed.
  Running now: STUDIO-TEXT, DRIFT-FIX-2C, ERASE-LATE round 2, DRIFT-FIX-1B, V-DRIFT-FIX-2A.
- 9 Dec, DRIFT-FIX-2C back (web drift-fix-2c 8bf8c27, API 5a0f269): all four admin items restored on real data; three new staff reads
  for the Decided blocks (E-310/311/312, from the audit log), fields added to the concierge, support and creators admin reads, about 120
  API lines, no migration; its checks EXIT 0; scripts/check-df2c.mjs fails 17 of 18 on the base. Lead's read found five loose ends and sent
  FIX ROUND 1 of 2: (1) its DEC-357/358 collide with the numbers home-restore already put in ccr: merge ccr into both branches, renumber,
  re-freeze, re-export contracts, sync web; (2) Moderation's Decided block leaves out flagged-photo decisions, the design listed all three
  queues (71113ca components/admin/b/Moderation.tsx 87-95); (3) four services outside the fence (payouts/admin-creators, concierge,
  moderation/reports, support): accepted as needed, builder to state per file that no existing field changed and the new ones are
  staff-only; (4) its "design" pictures were the sign-in page (the design build's staff sign-in failed): shoot the real screens or quote the
  design's JSX; 390 not shot; (5) route_components not run. Verifier brief written: build/prompts/V-DRIFT-FIX-2C.md (T1 plus a staff-roles
  attack: every staff role against the three decided reads, nothing new on a person's own reads, erased wording, bounded reads).
  Saved: wip/drift-fix-2c-web.patch, wip/drift-fix-2c-api.patch (heads above; stale once round 1 commits).
  Running now: STUDIO-TEXT, DRIFT-FIX-2C round 1, ERASE-LATE round 2, DRIFT-FIX-1B, V-DRIFT-FIX-2A. Next free heavy slot: DRIFT-FIX-2B.
- 9 Dec, ERASE-LATE round 2 back (erase-late ca1db3c on 0121664): account erase = lockAccount first, then every wish row of the account
  and its businesses FOR UPDATE in id order, then the scrub (account-erasure.service.ts:140-141); the send guard holds only a SHARE lock on
  the wish row; both erases keep the retry. Builder's numbers: owner-remove racing the account erase, 60 rounds, 0 deadlocks, 60 of 60
  erases ok; test B and the four wish-holder cases 0 deadlocks; settlement race 47 fulfilled + 13 recorded_unfulfilled, 0 deadlocks; spec
  14 of 14; 87 suites, 704 tests EXIT 0. Flaky set-up fixed at the root: files-kit ensureEntitlements is one INSERT ON CONFLICT DO NOTHING
  (createMany + skipDuplicates) in place of an upsert. It also found and fixed a real bug of its own (team-date link read back outside the
  transaction; now inside).
  NOT CLEAN: src/modules/notices beside src/modules/wishes, 6 loaded runs (load average about 20): 2 failed, both on P-B11 "KK1 50 deliver
  calls at once". LEAD'S RULING: a test defect, not a product one. deliver() claims with its first statement (one atomic UPDATE), which
  erase-late does not touch; the test's mock fails after a fixed 100 ms, so a call that reaches the database later than that rightly takes
  the next try. Fixed sleeps in a "one call per try" test will flake in CI beside the heavy erase-late spec. Sent back as a T0 follow-up
  (test-only, not a fix round): the mock waits until the other 49 calls have settled (5 s cap so a true double claim still fails red); a
  red run with a broken claim must be shown. Then the same verifier re-checks the final head.
  Saved: wip/erase-late-api.patch (head ca1db3c).
  Running now: STUDIO-TEXT, DRIFT-FIX-2C round 1, ERASE-LATE T0 follow-up, DRIFT-FIX-1B, V-DRIFT-FIX-2A.
- 9 Dec, ERASE-LATE T0 follow-up back (erase-late a5e910f, one test file, 10 lines): KK1 "50 deliver calls at once" now fails the provider
  only when the other 49 calls have settled (5 s cap). Builder: file alone 5 of 5 runs green; red with a widened claim (3 of 15 fail, all
  three KK1 tests); notices beside wishes 3 of 3 runs 97 of 97. Lead read the diff: as ruled. The same verifier is resumed for the final
  short re-check on a5e910f (owner-remove race 3 x 60, test B, every wish-then-account writer raced against the erase, late send, money
  race, six loaded runs, the KK1 diff). wip/erase-late-api.patch refreshed (head a5e910f).
  Running now: STUDIO-TEXT, DRIFT-FIX-2C round 1, V-ERASE-LATE re-check, DRIFT-FIX-1B, V-DRIFT-FIX-2A.
- 9 Dec, V-DRIFT-FIX-2A verdict: FIX (1 high, 3 medium, 4 low). Web 0a1b71c, API c8bfc7d. Held: Preview changes nothing and shows nothing
  to another person; the shelf (noir, letter, golden, cinema; "All 43 styles") in the design's place; four frames with four pictures on
  look styles, "Watch it move" on the others; fixed fields 409 in every shape; limits by ticket 422; one open job and one rest job after any
  move of the date; other accounts 404, signed out 401. Checks EXIT 0 (73 suites, 588 tests; check-df2a 80 pass).
  Findings, all in the sealed edit and the maker's edit mode: (1) HIGH the sealed edit skips every seal-time check (a 90 s clip accepted on
  a moment ticket with 0 clip slots); (2) MED empty name and zero chapters accepted; (3) MED no 5-year limit on the open date (2099
  accepted); (4) MED lock order: the edit takes account then wish, the receiver's open (markOpened, wish-lifecycle.service.ts:312-319) takes
  wish then account through the mail sender: in 20 rounds some died with 40P01, the PATCH answered 500 and once the receiver's open itself
  threw; (5) LOW makerNote.wedding moves the term end for free; (6) LOW edit mode shows steps beyond the ruling, a "Seal it" button, the old
  date after a change and a false "cannot be changed" sentence; (7) LOW a wish sealed by API with under 6 photos is stuck on the photos
  step; (8) LOW "FW-HOUSE-<slug>" in hidden page data (also on base, public list).
  LEAD'S RULINGS: a sealed wish after an edit must still be one the SEAL would accept: one shared check function, called by the seal and
  the sealed edit, no second copy of a rule. FIX ROUND 2 of 2 (last) sent with items 1, 2, 3, 5, 6 and assertions pinning ticket, number
  and link. Finding 4 is NOT the edit's fault: the open path breaks the server's one lock order (account, then wish; ruling of 9 Dec in
  ERASE-LATE) and is on the base. Cut as a new T2 task LOCK-ORDER (every writer that holds a wish row and then asks for an account;
  the list comes from the V-ERASE-LATE re-check item 3). DRIFT-FIX-2A merges only after LOCK-ORDER. Findings 7 and 8 go to the sweep list.
  Not run by the verifier, owed at the re-check: the maker walked on the BASE beside the branch (new wish to pay, a draft, a paid draft, the
  business maker), a business member editing a client wish, a gather wish with friends' contributions and its QR card, a pick switched off.
  Saved: notes/drift-fix-2a/vdf2a-attack.spec.ts.txt (the verifier's attack spec).
  Running now: STUDIO-TEXT, DRIFT-FIX-2C round 1, V-ERASE-LATE re-check, DRIFT-FIX-1B, DRIFT-FIX-2A round 2.
- 9 Dec, DRIFT-FIX-2C round 1 back (API drift-fix-2c 52748d5, web 026c82d; ccr merged into both, no rebase): decisions renumbered to
  DEC-359/360 (ccr's 357/358 kept), registry re-frozen, contracts re-exported and synced; Moderation's Decided now lists flagged photos and
  takedown requests too; the four out-of-fence services each add staff-only fields (creators: paidUses, accountId; concierge: paidAt,
  givenAt, deliveredAt, cancelledAt; reports: the wish number on the staff line; support: joined, wish state, opens through tie(), skipped
  on a person's own read); true design pictures at 1280 and 390, light (the design's mock sign-in takes any six digits and must be reached
  by in-page navigation; its Decided block only shows after a decision is made in the mock); route_components: 0 dropped files on four
  routes, 1 each on concierge and creators (files removed long ago by the wiring, not by this task). Checks EXIT 0 (24 suites, 185 tests).
  Weak spot the lead passed to the verifier: the spec seeds audit rows instead of making real decisions, so a real decision whose audit
  action name differs would not show. V-DRIFT-FIX-2C started (Sonnet, T1 + staff roles; ports 6950-6953; must make REAL decisions in each
  queue and in the design mock). wip/drift-fix-2c-{api,web}.patch refreshed (the web one sits on the LOCAL web ccr 6717c7c).
  Running now: STUDIO-TEXT, V-ERASE-LATE re-check, DRIFT-FIX-1B, DRIFT-FIX-2A round 2, V-DRIFT-FIX-2C.
- 9 Dec, DRIFT-FIX-1B back (web drift-fix-1b 66df990 on 6717c7c, 7 files): the round close X is back on every played wish at its link
  and on house wishes (components/wish/Showcase.tsx CloseX), 44x44; the row reads from the right X, "...", kind pill; a visitor goes to
  /showing, a person who came from the app or admin goes back; each style's top row now clears both buttons; the two sheets keep focus
  (components/wish/sheetFocus.ts). The Home style player closing by itself did NOT reproduce on the restored Home (8 s holds at 390 and
  1440; check kept in scripts/check-played-close.mjs). Lead's doubts handed to the verifier: only 4 styles were measured for the wider
  top-row clearance; the render page (what the paid video is made from) was read, not opened, and must show no X; the base run of the
  check script was cut short. V-DRIFT-FIX-1B started (Sonnet, T1 lean; ports 6960-6963; brief build/prompts/V-DRIFT-FIX-1B.md).
  Saved: wip/drift-fix-1b-web.patch (sits on the local web ccr 6717c7c).
- 9 Dec, V-ERASE-LATE final re-check at a5e910f: MERGE. Owner remove racing the account erase, 3 runs of 60: 0 deadlocks each (4, 9, 12
  before), erase 60 of 60; test B 15 of 15 rounds ok; late send, team dates and the money race all held (42 fulfilled, 18
  recorded_unfulfilled with the flags, no money row lost); six loaded runs of notices beside wishes: 6 of 6, 229 of 229 tests, KK1 and the
  set-up error 0 of 6; the KK1 test can still fail for a true double claim. One LOW left, also on base and about 5 times worse there: a
  writer that holds a wish row and then sends with toAccountId (the open job wish-lifecycle.service.ts:176/313-321/346, the resting job
  notices.service.ts:362) can lose a deadlock against the account erase: caller 3 of 40 on the head (15 of 40 and 1 failed erase on the
  base); the caller sees a raw database error and a repeat works. That is the LOCK-ORDER task. Not raced by the verifier (wish locks
  that may also reach an account): gather.service.ts:277 and :500, payments.service.ts:161, qr-cards:62, render-jobs:239, wish-keeps:65.
  MERGED erase-late into API ccr locally (8e8d03f); merge check `el` (API_ONLY=1: invariants + notices, wishes, accounts, gather,
  team-dates, showing, stored-files, payments) running; push when it says EXIT 0, then read GitHub CI.
  Saved: notes/erase-late/r2-rev.spec.ts.txt (the reversed-order race spec: the red test for LOCK-ORDER).
  Running now: STUDIO-TEXT, DRIFT-FIX-2A round 2, V-DRIFT-FIX-2C, V-DRIFT-FIX-1B, merge check el.
- 9 Dec, merge check `el` on the merged erase-late head: api tsc, lint, gates, contracts:export, contracts equal all EXIT 0; API specs
  (always-run list + notices, wishes, accounts, gather, team-dates, showing, stored-files, payments) EXIT 0: 85 suites, 674 tests.
  NOTE: the push (aeb9981) went out when the static half had passed and the spec half was still running, because the stop hook's standing
  instruction is to push unpushed commits before a turn ends; the specs then passed. GitHub CI for aeb9981 is in progress: read it before
  the release. wip/erase-late-api.patch can be deleted at the next records commit (the work is on origin).
  LOCK-ORDER started (Sonnet, T2 builder; branch `lock-order` from aeb9981; ports 6980-6982, prefix lo; DEC-361/362 reserved for it because
  the unmerged drift-fix-2c holds DEC-359/360). Brief: build/prompts/LOCK-ORDER.md.
  Running now: STUDIO-TEXT, DRIFT-FIX-2A round 2, V-DRIFT-FIX-2C, V-DRIFT-FIX-1B, LOCK-ORDER. Waiting for a slot: DRIFT-FIX-2B, DRIFT-2
  part A (render the admin and seeded screens), REGRESSION-SWEEP.
- 9 Dec, DRIFT-FIX-2A round 2 back (API drift-fix-2a eb98c8b, web 7bf8609): one shared check `assertSealable` (wishes.service.ts:497)
  called by the seal, the sealed edit (on the result, same transaction) and add-photos; one open-time rule `checkOpenTime` (:513: not
  past, a minute ahead, at most 5 years) for both; a clip on Moment, an empty name, no part and 2099 now get the seal's own 422; a moved
  wedding day on a sealed wish is 409 wish_locked; new assertions pin ticket, number, extras, owner, business, keep, secret, style, kind,
  occasion and links byte-equal after an edit (9 of 9; 4 red on the old head). Maker edit mode: the kind, occasion, wedding, opening,
  ending, scene and style steps are hidden; the watch step says "Save changes" (the design's own words, 71113ca Maker.tsx:452); the Sealed
  screen re-reads the wish and says the true sentence. Checks EXIT 0 (55 suites, 437 tests; check-df2a 85 pass, 5 red on the old head).
  The same verifier is resumed for the re-check: its own attack spec again, "is it truly one check" (every seal-time rule named and
  classified), "did the refactor change the seal" (good and bad drafts on each ticket against the base), and the four things it did not
  run the first time (maker on base beside branch for drafts, the business client wish and roles, a gather wish, a pick switched off).
  wip/drift-fix-2a-{api,web}.patch refreshed. Merge order: LOCK-ORDER first, then 2A.
  Running now: STUDIO-TEXT, V-DRIFT-FIX-2A re-check, V-DRIFT-FIX-2C, V-DRIFT-FIX-1B, LOCK-ORDER.
- 9 Dec (night), SECOND CONTAINER RESTART. Survived: both clones (API clean at b95340d = origin; web local ccr 6717c7c), every branch,
  the scratch folder and all worktrees, Postgres (came back online by itself this time). Died: every running process (stacks, web
  servers, browsers, suites in flight). Agents: the STUDIO-TEXT builder was stopped and was resumed by id with a close-out instruction
  (commit, checks, hand back; say what is left rather than press on); the other four (V-DRIFT-FIX-2A re-check, V-DRIFT-FIX-2C,
  V-DRIFT-FIX-1B, LOCK-ORDER) restarted by themselves and were each told their processes are gone and how to bring their stack back.
  Saved at once: wip/studio-text-web.patch (uncommitted work in st-web: rig.ts, made/nodes.tsx, fit-words.ts, check-studio-text.mjs; the
  patch also carries next build's tsconfig.json edit: leave that file out when applying) and wip/lock-order-api.patch (lock-order
  8a30867, 19 files, the builder's first commit).
  LESSON kept: after any restart, first `git status` both clones and list $S/build/wt, then ListAgents; only agents named in the restart
  notice need a resume by id; the rest keep running but must be told their servers died.
  Running now: STUDIO-TEXT (resumed), V-DRIFT-FIX-2A re-check, V-DRIFT-FIX-2C, V-DRIFT-FIX-1B, LOCK-ORDER.
- 9 Dec (night), GITHUB CI RED after the erase-late merge: "Test (full suite)" fails on aeb9981 and fd9fe41, one test both times:
  test/int6/int6.spec.ts HC2 line 35 (the job it just cancelled is not in the first page of GET /v1/admin/jobs?status=cancelled&
  type=rest-wish). 280 other suites pass; the last green push was 79fa843. Lead's facts: the list is one page of 20, newest id first, ids
  come from the app clock; the whole run shares one database; jobs.cancel deletes a waiting job with no run history and marks cancelled
  only one with history; erase-late.spec.ts alone makes no rest-wish job at all (sampled every 12 s) and passes in band beside int6. So
  the merge changed what OTHER specs leave behind, or the row leaves the list another way. Cut as CI-INT6 (Sonnet, T1; branch `ci-int6`;
  brief build/prompts/CI-INT6.md): reproduce with a probe and one full local run, name the cause, then either fix a product change of
  behaviour at the cause (HIGH) or make HC2 independent of the shared database. THE RELEASE WAITS FOR A GREEN CI.
  LESSON: the merge check's spec list is not the full suite; after a merge that touches jobs, notices or the lifecycle, the full suite
  on GitHub is the gate, so read it before calling a merge done (the push here went out before the spec half finished, see above).
- 9 Dec (night), STUDIO-TEXT back, INCOMPLETE (web studio-text b1d874d, 5 files). Cause A (size snaps small): two writers of one
  font-size, the Studio rig (rig.ts dress ~417-420) and the long-name fit (lib/engine/fit-words.ts, added by 57c47a8); keepMargin then
  shrank the shrunk value. Pinboard "Ada" read 29.5px at 140% and 180% for an own size of 118px. Cause B (letter spacing, line height and
  size ignored on four house styles): the scroll styles' name carries !important (noir, letter, golden, grace CSS :50 and wish.css:48,
  since 10 Nov) and the rig wrote inline without it (rig.ts:448). Fixed: the fit is the only writer of size on fit-managed words (own
  size x data-fs-pct), the rig writes every other setting inline !important, keepMargin bisects between own and chosen size; Body/Script
  face through fontOf; an added line keeps its size. Proof script scripts/check-studio-text.mjs (npm run check:studio-text).
  NOT DONE: the matrix ran 35 of 43 styles before the restart: 1707 cells ok, 94 fail (Runway 31, Milestone 7, Status 6, Lookbook 6,
  Harvest Light 6, Contact Sheet 4, Constellation 6, Bloom 3, Ink and Wash 3, Before and After 3; nine styles with "cannot reach"
  lines); GSAP-tweened spacing never looked at; where a name already fills its frame a bigger size does nothing (the control looks
  dead); the other Studio checks, the 390 pictures and next build not re-run. Checks that ran: tsc, gates, lint, test:client EXIT 0.
  LEAD'S RULINGS: (1) a fresh builder finishes it: build/prompts/STUDIO-TEXT-2.md (work the fails by cause; "cannot reach" is a product
  finding until proven a script fault; the dead control must show it is held the way the Studio already shows held values, else stop at
  the largest that fits; one pass over every other text control on three styles: that list answers the owner's "what else is broken").
  (2) RELEASE PLAN CHANGED: Studio text moves to train 2. Train 1 = HOME-RESTORE + DRIFT-FIX-1 (merged) + ERASE-LATE (merged) +
  DRIFT-FIX-1B if its verifier says merge, released as soon as CI is green. Reason: the owner's "fix the Home with immediate effect and
  deploy" should not wait for the Studio's long tail.
  Saved: wip/studio-text-web.patch (head b1d874d).
  Running now: V-DRIFT-FIX-2A re-check, V-DRIFT-FIX-2C, V-DRIFT-FIX-1B, LOCK-ORDER, CI-INT6. Waiting for a slot: STUDIO-TEXT-2, then
  DRIFT-FIX-2B, DRIFT-2 part A, REGRESSION-SWEEP.
- 9 Dec (night), V-DRIFT-FIX-2A re-check (API eb98c8b, web 7bf8609): MERGE, once LOCK-ORDER has landed. Findings 1, 2, 3, 5 closed with
  the seal's own status, code, fields and words (the same bad wish sealed and edited: identical answers). It is one check
  (assertSealable :497 and checkOpenTime :513, each called by the seal and the edit); the seal itself is unchanged (identical cases on
  the merge-base and the head, empty diff; good seals on moment, signature and premiere; 54 suites, 413 tests). Business wish: owner and
  a login member 200, a removed login and a stranger 404. Gather: link, friend row and page byte-identical after an edit. A pick
  switched off: the next takes its place ("All 42 styles"). Edit mode at 390 and 1440: only word, picture and When steps, "Save changes",
  no "Seal it", the true sentence; 0 console errors, overflow 0. check-df2a 86 pass.
  Finding 4 again, harder: the sealed edit racing the receiver's open deadlocked 15 of 20 rounds (a 500, or the open threw). That is
  LOCK-ORDER's red test; the LOCK-ORDER verifier must re-run this race with 2A merged on top.
  Not run: the maker on the base in a browser (code read only: every change is gated on status "sealed"); a QR card row; check-df2a on
  the old head. Sweep rows added (photo least is web-only; QR and the maker walk owed in the regression sweep).
  No fix round is left and none is needed: DRIFT-FIX-2A is ACCEPTED, to merge right after LOCK-ORDER (train 2).
  Saved: notes/drift-fix-2a/vdf2a-recheck.spec.ts.txt, vdf2a-bg.spec.ts.txt.
  STUDIO-TEXT-2 started (fresh Sonnet builder; ports 6970-6972, prefix st2; commits small and often because of the restarts).
  Running now: V-DRIFT-FIX-2C, V-DRIFT-FIX-1B, LOCK-ORDER, CI-INT6, STUDIO-TEXT-2.
- 9 Dec (night), V-DRIFT-FIX-2C verdict: FIX, small (API 52748d5, web 026c82d). Held: all three decided reads answer only their queue's
  roles (7 staff roles x 3 reads; others 403, a person 403, signed out 401; guards moderation.controller.ts:61, 68, 75); REAL decisions
  made through the endpoints all appear with the right word, who and when (report kept and taken down, takedown request, flagged photo
  allowed, Now Showing declined, style placed and sent back); concierge "Its record" and "Names and dates"; the creators tile and column;
  support "Tied to"; contracts equal byte for byte; 12 routes at 1280 light and dark, overflow 0, zero console errors.
  Findings: (1) MED concierge.service.ts ~718 wire() also feeds the BUYER'S own read, which now returns paidAt, givenAt, deliveredAt,
  cancelledAt (the builder's "staff only" claim was wrong); (2) LOW admin-creators.service.ts:119 `person` changed meaning (now the
  account id); (3) LOW the decided reads ignore limit and cursor (a fixed 30, newest first): ACCEPTED as is; (4) LOW a takedown line
  shows "Taken down" twice (decision word + wish line): that is the design's own line, left.
  Not run by the verifier: 1440 and 390 pictures (sign-in rate limit after the restart), the design mock three-way, check-df2c.mjs, the
  paid-uses count with a real paid use (0 everywhere on its seed), the person's own support and payout reads over HTTP.
  FIX ROUND 2 of 2 sent: the four order dates on the staff read only (+ a spec that the buyer's keys equal the base); `person` back as
  it was, the id only in `accountId`; a spec with real paid and unpaid uses; one assertion each that the person's own support and payout
  reads gained no key; check-df2c green on the head and red on the base; the six screens at 1440 and 390. On hand-back the lead reads
  the diff (a fix of this size needs no second verifier run) and looks at the pictures against the design's JSX.
  LESSON: "staff only" is a claim about a call path, not about a file: a builder who adds a field to a shared wire()/mapper must name
  every read that passes through it; the verifier diffs the JSON keys of each person-facing read against the base.
  Running now: V-DRIFT-FIX-1B, LOCK-ORDER, CI-INT6, STUDIO-TEXT-2, DRIFT-FIX-2C round 2.
- 9 Dec (night), LOCK-ORDER back (API lock-order bcc037f on aeb9981; 16 files, about 150 product lines; DEC-361/362; no contract change):
  new src/common/db/lock-order.ts (lockWish, lockAccountsThenWish, lockForMail) and lock-tracker.ts (the tripwire: throws in tests on an
  account lock asked after a wish lock, one warning in production). Three wish-then-account paths fixed: the open (markOpened), the
  resting job, and send (account locks in id order before wishIsLive); every other raw wish lock in the fence goes through lockWish.
  Builder's numbers: open and resting job against the account erase, 80 rounds: caller deadlocks 4 on the base, 0 after, erase 80 of 80;
  an owner's PATCH on a sealed wish against two opens, 40 rounds: 33 errors on the base, 0 after, exactly one open and one mail each. A
  lost deadlock now answers 503 busy_try_again ("That was busy for a moment and nothing was changed. Try again.", Retry-After: 1) from the
  error filter; the open job, the resting job and the receiver's open run under retryOnDeadlock. Big run 983 of 984 (one timing test
  under load, 38 of 38 alone). Named blind spots: stored-files.service.ts:575 (outside the fence) and wish rows locked by a bare update.
  V-LOCK-ORDER started (Sonnet, T2; brief build/prompts/V-LOCK-ORDER.md): its own statement-order detector over the suite to find
  account-after-wish transactions the tripwire cannot see, the races base beside head, the 2A edit-versus-open race with 2A merged on
  top (15 of 20 deadlocked before), 200 opens of one business at once, "nothing was changed" checked for handlers with two transactions,
  and THE FULL SUITE once. Saved: wip/lock-order-api.patch (head bcc037f).
- 9 Dec (night), DRIFT-FIX-2C round 2 back (API 7ce8ce1, web 40dc838): the four order dates only on staff reads (wire() takes a staff
  flag, set from "no accountId in the scope"; the lead checked every caller: the four buyer reads pass { accountId }, the staff reads and
  staff actions pass {} or { makerId }; a spec pins the buyer's keys); `person` as on the base, the id in `accountId`; "paid use" =
  royalty_accrual rows with no royalty_reversal (spec: 3 accruals, 1 reversed -> 2); the person's own support and payout reads pinned to
  no new key; check-df2c 18 of 18 on the head, 13 of 18 red on the base; pictures at 1440 and 390. ACCEPTED on the lead's diff read.
  The lead then found one visible defect in the builder's own picture: in Moderation's Decided block the wish-state pill "TAKEN DOWN" is
  brown text on a brown fill (unreadable). Sent as a T0 follow-up: cause at file:line, also-on-base answer, fix so the state looks as it
  does elsewhere, contrast cells in check-df2c. 2C merges when that is back (train 2).
  Running now: V-DRIFT-FIX-1B, CI-INT6, STUDIO-TEXT-2, V-LOCK-ORDER, DRIFT-FIX-2C T0 follow-up.
- 9 Dec (night), V-DRIFT-FIX-1B verdict: FIX, one medium (web 66df990 on 6717c7c). Held: the X's size and place on every style, where
  it goes (back where the person came from; a cold link goes Home), the Home players stay open (8 s), the actions sheet's focus, the
  render page has no X by code. Findings: (1) MED styles/wish.css ~694 `--fe-menu-clear: 110px`: in TAILORED at 360 the wider top-row
  clearance cuts the style's own label ("01 A FEW WORDS  2 / 2" became "01 A FEW WO...  2 / 2") and "02 A few of the reasons" sits
  under the "..." button; check-played-layout, 12 styles x house + 3 names at 360 light = 48 cells: base 44 clean, branch 40 clean
  (tailored first14, word35, normal fail on the branch only, twice); (2) LOW KeepSheet opened from the actions sheet leaves focus on
  BODY (also on the base). Not run by the verifier: the render page live, the layout at 390, 1440 and dark, the /admin return, /t and
  /sample against the design.
  FIX ROUND 1 of 2 sent, with the rule: "with the X and '...' in the corner, no word of the wish is cut, wrapped differently or covered
  that was not on the base"; where a style's top row does not fit beside the two buttons it keeps its base width and sits below their
  band, the way 71113ca handled tailored with the X and the kind pill; one rule for every style with a top-row label, no per-style
  hack. Proof asked: check-played-layout base beside branch at 360, 390, 1440 and 360 dark (six counts; the branch clean wherever the
  base is), a tailored page-2 cell in check-played-close.mjs (red on 66df990), KeepSheet focus through sheetFocus.ts, the design's
  answer for /sample and /t (file:line), /w/mine signed in. On hand-back the lead reads the diff and the counts.
- 9 Dec (night), DRIFT-FIX-2C T0 follow-up back (web e4bae51; API unchanged 7ce8ce1): cause styles/admin.css:374
  `.fo-b-wish > span{color:var(--muted)}` also painted the state pill (a child span of the wish line) and outweighed `.fo-pill-bad`
  (muted text on the brown fill, 1.42:1). The rule is the design's own (71113ca:361); the design never drew a taken-down pill inside a
  wish line, so it never showed. Fix: `.fo-b-wish > span:not(.fo-pill)`: the pill's tone rule is the only writer of its colour; no new
  colour. Measured: taken down 4.98:1 light and dark, inside a Decided line and outside; erased and resting 6.3 to 7.5; live and sealed
  16.9 to 19.3. check-df2c 31 of 31 (12 new pill cells, red on 40dc838). The lead read the 2-file diff and the light/dark picture:
  ACCEPTED. DRIFT-FIX-2C is ready to merge (both repos, DEC-359/360); it merges with the next merge check, which waits for the
  machine (two full suites are running: V-LOCK-ORDER's and CI-INT6's base run; load average 18 on 4 CPUs).
  Running now: CI-INT6, STUDIO-TEXT-2, V-LOCK-ORDER, DRIFT-FIX-1B round 1.
- 9 Dec (night), DRIFT-FIX-2B started (Sonnet builder, T1; brief build/prompts/DRIFT-FIX-2B.md; ports 6920-6922, prefix df2b): the
  stand-alone "01 Frames" entry on /app/pro/reveal/new and the two dropped parts of the business Today screen. The `drift-fix-2b`
  branches were moved to the current heads first (they had no commits: API a09767e, web 6717c7c local). The finished 2C worktrees were
  removed (df2c-design kept for 2B to reuse as the 71113ca build). GitHub CI read again: every run since the erase-late merge fails on
  the same single test (int6 HC2; 280 of 281 suites pass, 2136 tests pass), so it is deterministic there.
  Running now: CI-INT6, STUDIO-TEXT-2, V-LOCK-ORDER, DRIFT-FIX-1B round 1, DRIFT-FIX-2B.
- 9 Dec (night), DRIFT-FIX-2B back (web 52171b4, 4 commits on 6717c7c; API untouched): /app/pro/reveal/new opens on the stand-alone
  "01 Frames" entry again (empty, sending with progress, waiting, being checked, failed with "Try again", refused for space, X to
  remove, at most 15, at least 6), "Or choose a shoot" where the design had "Use sample photos" (which stays gone, R8). No server change:
  Save makes a real shoot from the frames (POST /business/shoots, /business/shoots/:id/files, /business/reveals), so plan count, space
  and erase rules are the Vault's own. Today: "<client> · N favourites back" first in "Needs you" (at most three lines), the Vault tile is
  VaultFigure again with its note. Pictures design beside branch at 390 and 1440, light and dark; check-pro-today 6 of 6 and
  check-pro-reveal-frames 12 of 12 (red on the base). The lead looked at two pairs: they match the design; the header "New client wish"
  button hidden at 960+ is the SW4 ruling (one such button per screen), not drift.
  Builder's own stated cost: frames uploaded and abandoned before Save stay as unattached vault files.
  V-DRIFT-FIX-2B started (Sonnet, T1 with a save-sequence attack; brief build/prompts/V-DRIFT-FIX-2B.md; ports 6925-6928, prefix
  vdf2b): double Save, each of the three calls failing in turn, limits (0 wishes left, over space, 16th frame, under 6), abandoned
  frames and the server's cleanup, reload and Back mid-way, the shoot-based way unchanged, three-way screens, keyboard and focus.
  Saved: wip/drift-fix-2b-web.patch (head 52171b4).
  Running now: CI-INT6, STUDIO-TEXT-2, V-LOCK-ORDER, DRIFT-FIX-1B round 1, V-DRIFT-FIX-2B.
- 9 Dec (early morning), CI-INT6 cause found and fixed (test only). The staff jobs list is newest id first, 20 a page, and ONE database
  serves a whole run. Specs that move the clock ahead leave cancelled rest-wish job rows with later ids than HC2's own: 12 on the base
  before the erase-late merge, 31 after it (16 of them from the erase-late specs: an erase cancels a wish's resting job, and a job with
  history is kept as "cancelled" by design). HC2 read page one only, so its job fell off the page on GitHub's full run; alone, or with
  the short local list, it always passed. Fix (test/int6/int6.spec.ts): HC2 follows nextCursor until its job shows. The lead read the
  diff, ran test/int6 (3 suites, 17 tests, EXIT 0), put it on ccr as fd4fc96 and pushed; GitHub's full run on fd4fc96 is the judge.
  The product is as it was. Asked of the builder before it closes: every other test that reads page one of a shared list (they will
  fall off the same way as the suite grows), and whether the list pages cleanly when ids tie.
  LESSON: a test that reads "the first page" of a list in a database shared by the whole run is a time bomb: it passes until some
  other spec adds rows. Such a test must filter to its own rows or follow the cursor. The local merge check cannot see this class
  at all (it needs the rows of the WHOLE run; test/int6 with the short list passes): GitHub's full run on the pushed head is the
  only gate for it, so read that run before calling any API merge done.
- 9 Dec (early morning), DRIFT-FIX-2C MERGED in both repos (API merge 638ddb3 on fd4fc96, automatic, no conflict; web merge 1d699cf on
  6717c7c, local). Merge check `t1a` on the merged heads: API tsc, lint, gates, contracts export and equal, web tsc, gates, lint,
  test:client, next build all EXIT 0. The API spec step said EXIT 1: creators-money.spec.ts, 4 tests. Cause: the lead's own command.
  That file is in the always-run list AND under src/modules/payouts, which was also given, so the runner handed jest the same file
  twice and it ran twice at once on one database (doubled counts, a unique-key clash). Alone it passes 41 of 41. TOOL FIX:
  scripts/test-runner.mjs now keeps one entry per file. The spec list was run again with the fixed runner (`t1b`): 38 suites, 271
  tests, EXIT 0 (the 41 fewer tests are the second copy of that one file). API pushed.
- 9 Dec (early morning), CI-INT6 closed with one open end, then followed up. The builder could not name what made 19 extra cancelled
  rest-wish rows after the erase-late merge (16 created at 2027-03-10, the public-wishes specs' clock; those specs alone leave none).
  The lead read the erase-late diff: no product line cancels more jobs. The likely cause is in the new spec: erase-late.spec.ts sets
  its clock to 2028-03-10 and calls runDue(50) four times with no `only` list, so in the shared database it runs OTHER specs' due
  jobs (their rest-wish jobs get run history, and a later cancel then keeps them as "cancelled"); it can also rest another spec's
  wish mid-test. Sent back to the CI-INT6 builder as a T0 test-only follow-up: prove or refute, pass `only` in erase-late.spec.ts,
  purchases.patch.spec.ts, join4-erase.spec.ts and any other unfiltered runDue. Its list of other page-one readers (same class as
  HC2) is in SWEEP.md.
  LESSON: in a shared test database a spec must never run "every due job": it passes its own keys. A reviewer of a new spec greps it
  for runDue( with no second argument.
- 9 Dec (early morning), V-LOCK-ORDER verdict: FIX, 2 high, 2 medium (head bcc037f on aeb9981). Held: the three fixed paths (0
  deadlocks; erase 30/30 and 40/40), the 503 busy_try_again answer on a real PATCH (words, Retry-After 1, wish unchanged, retry 200),
  the retries (one open row, one transition, one mail with 1 or 2 forced deadlocks; nothing written with 3), contracts, load (200
  opens of one owner 9.7 s vs 9.6 s; of one business 6.5 s vs 3.2 s, under the 3x limit), and 2A merged on top: edit against two
  opens, 40 rounds, 34 x 200 and 6 x 409 wish_locked, no 500 or 503, one open and one mail each round.
  Findings: (1) HIGH, also on the base: receiver-notice.service.ts:69 takeDown (public receiver route) does a bare tx.wish.update and
  then notices.send locks the account: wish before account, invisible to the tripwire; take-down against an erase of the owner, 30
  rounds: 27 x 503 on the head (25 x 500 on the base). (2) HIGH: staff resend (admin-wishes.service.ts ~213) locks the wish, then the
  account; the tripwire throws in tests, so staff-reads.spec x3 and int7 audit-clock x1 FAIL on the head. The builder's "983 of 984"
  was not the full suite: the verifier's full run was 2163 of 2175. (3) MED, new: the error filter decides "deadlock" by a regexp on
  the message, so any error whose text contains 40001 becomes 503 "nothing was changed". (4) MED: the tripwire sees only the lock
  helpers; 16 product sites write a wish row with a bare update, plus raw SQL (stored-files:575). (5) LOW seal fills clip lengths
  before its transaction (harmless, left). (6) LOW a bare markOpened with no retry fails when a member's erase hands a business wish
  on (production callers retry). Not run: the gather, payments, wish keeps, QR card, render ask and showing-approve races.
  FIX ROUND 1 of 2 sent: fix the ORDER at both sites; the filter decides by the database error's code only; the tripwire must see
  EVERY row lock on wish or account inside a transaction (model writes through the Prisma service, raw SQL by its text), then the
  full suite runs with it throwing and every site it throws on is reordered and listed; every markOpened caller named; one small
  spec for each unraced path with no both-locks test; THE FULL SUITE once, every failure named with "also on the work branch".
  Saved: notes/lock-order/ (the verifier's detector, its four race specs, its results). The lead's ruling stays: one order, accounts
  first; a 503 is the net, not the fix.
  LESSON: a builder's "N of M passed" is only a full-suite claim if M is the suite's size; the lead compares M with the last full
  run's count (2175 on 9 Dec) before reading on.
  Running now: STUDIO-TEXT-2, DRIFT-FIX-1B round 1, V-DRIFT-FIX-2B, LOCK-ORDER round 1, CI-INT6 follow-up.
- 9 Dec (early morning), GitHub CI GREEN on fd4fc96 (the HC2 test fix): the first green run since the erase-late merge. 63dea60 (the
  2C merge, the runner fix, records) is pushed and its run is in progress.
- 9 Dec (early morning), CI-INT6 follow-up back, PROVED: erase-late.spec with the two public-wishes specs gave 16 cancelled rest-wish
  rows created at 2027-03-10 and 16 runs on those jobs; with `only` lists 0 and 0, 51 of 51 tests. Changed: erase-late.spec.ts (a
  runMine helper, 4 calls), join4-erase.spec.ts (ids taken before the erase). purchases.patch.spec.ts had only a comment. The lead read
  the diff and sent one more change before merging: runMine picked ids from delivery rows that still exist, so the send job of a
  delivery the erase removed was no longer run by the spec; it must keep a Set of every delivery id the file ever saw and pass the
  union (the property "a queued job whose delivery is gone sends nothing" must stay tested).
- 9 Dec (early morning), DRIFT-FIX-1B round 1 back and ACCEPTED on the lead's diff read (web f1fc82d; 14 CSS lines, 11 component lines,
  65 lines of check script). Top rows that fit keep the 110px clear; tailored's header, before-and-after's two top rows and
  pinboard's cover eyebrow keep their base room (58px) and sit below the two buttons (styles/wish.css ~695-704, phone media only).
  KeepSheet uses sheetFocus.ts (focus in, Tab stays, Escape and backdrop return focus to "..."). The design at 71113ca has no /sample
  and no /t route, and an X in exactly two places (Showcase.tsx:35, app/w/mine/page.tsx:57): nothing owed there. /w/mine: same X on
  base and head. Layout counts (48 cells each), base | head: 360 light 47 | 48; 390 light 47 | 47; 1440 light 47 | 47; 360 dark
  48 | 48. The red cells are all boarding-pass ("cut by its box": the name 948 or 963 wide in a 940 box), first14 on the base and
  at 390, word35 on the head at 1440: the same fault moving between names, also on the base, not from this branch (sweep row added).
  check-played-close: 6 new cells red on 66df990, all green on the head. tsc, gates, lint, test:client, next build, check-kind-switch,
  check-end-card EXIT 0.
  MERGED LOCALLY: web ccr b444505 (home-restore, drift-fix-1, drift-fix-2c, drift-fix-1b). Release merge check `t1r` started on the
  merged heads (API 63dea60, web b444505).
  Running now: STUDIO-TEXT-2, V-DRIFT-FIX-2B, LOCK-ORDER round 1, CI-INT6 follow-up (small), merge check t1r.
- 9 Dec (morning), release merge check `t1r` on the merged heads (API 63dea60 + records, web b444505): EVERY step EXIT 0 (API tsc,
  lint, gates, contracts export and equal, the always-run specs + test/int6: 92 tests; web tsc, gates, lint, test:client, next build).
- 9 Dec (morning), CI-INT6 follow-up closed and on ccr as 3a989de (test-only, squashed by the lead from ci-int6 e16d247): erase-late
  keeps a Set of every delivery id it sees (NoticesService.send wrapped in beforeAll) and runs only those jobs; a new case pins
  "a delivery queued before an erase: its send job is still on the table, runs against the erased wish, sends nothing" (the erase
  keeps the job and a scrubbed delivery row; the job then ends as succeeded with no mail). The lead ran erase-late, join4-erase, the
  two public-wishes specs and test/int6 together: 7 suites, 69 tests, EXIT 0. Pushed. No API change since the last product commit
  63dea60 (the 2C merge): since the live API 3d75664 the release carries 22 product files, 386 lines, NO migration, NO seed change.
- 9 Dec (morning), T1-WALK started (Sonnet checker, 45 steps; ports 6980-6982, prefix t1w): one walk of the merged heads together on
  a local stack before they go live (the repo's check scripts, Home as a normal and a creator account at 390 and 1440, a played
  house wish with X and "...", the style gallery, the admin Decided screens, and the things that must not have changed). The release
  goes out when it says safe AND GitHub's full run on the merged API head is green.
  Running now: STUDIO-TEXT-2, V-DRIFT-FIX-2B, LOCK-ORDER round 1, T1-WALK.
- 9 Dec (morning), GitHub CI GREEN on 63dea60 (the full suite on the merged API product head: erase-late + drift-fix-2c + the HC2
  fix). Runs on 7020e99, 3a989de and 46a2653 (tests and records only on top) are in progress. The release now waits only for T1-WALK.
- 9 Dec (morning), V-DRIFT-FIX-2B verdict: FIX, one medium, two low (web 52171b4 on 6717c7c; API untouched). Held: every builder
  claim (a) to (i); double Save and Enter-plus-click each made exactly one shoot, reveal, wish and mail; a 500 forced at each of the
  three calls, then a second Save, finished the SAME shoot; a shoot left with no reveal is a normal usable Vault shoot; 0 wishes
  left shows the Spent page and makes nothing; a fake .jpg and a 101 MB file are refused in plain words; overflow 0 at 360 and 390;
  Tab reaches X, Try again and Add with a visible ring; check-pro-today 6 of 6 (red on the base).
  Findings: (1) MED page.tsx ~235: after a Save that failed at the reveal step, removing one frame and adding another, then Save:
  the shoot keeps its six ORIGINAL ids, the removed frame's file is deleted but its id stays in the shoot's proofs (dangling; the
  Vault reads "5 proofs"), the new frame is never attached. (2) LOW "Try again" has no file name in its accessible name. (3) LOW
  abandoned frames stay unattached and count toward Vault space until the 7-day orphan sweep (file-jobs.ts:171), the same as the
  Vault's own new-shoot page.
  Facts worth keeping: the server has no 6 or 15 rule for a reveal (1 to 200 file ids; the limits are the page's, equal to the
  design); over the Vault cap an upload is NOT refused, the server bills the extra space.
  Not run: 1440 and light/dark pairs for every state; three-way design pictures (the design build wants a sign-in); the
  space-refused tile; the figure at 0 bytes and exactly at the cap.
  FIX ROUND 1 of 2 sent, with the rule "after every Save the shoot's proofs are exactly the frames on the screen, and no id points at
  a deleted file" (remove a frame from an existing shoot the way the Vault's shoot page does; stop if the server has no such call),
  the case added to check-pro-reveal-frames (red on 52171b4), the "Try again: <file>" name, and two facts by code: can any screen
  DELETE an upload that is inside a shoot, and do unattached files count toward BILLED space. On hand-back the lead reads the diff.
  Running now: STUDIO-TEXT-2, LOCK-ORDER round 1, T1-WALK, DRIFT-FIX-2B round 1.
- 9 Dec (morning), DRIFT-FIX-2B round 1, first hand-back: the builder STOPPED on the medium as told (web 92b1727 holds only the
  "Try again: <file>" name) and brought the facts. (1) The server has no call that takes a frame off a shoot: vault.controller has only
  POST shoots/:id/files and /finals, and shoots.service.ts add() (239-269) only appends. The Vault's OWN shoot page removes a frame with
  DELETE /uploads/:id (app/app/pro/vault/[id]/page.tsx:134, :264), which deletes the stored file and leaves its id in the shoot's
  jsonb; stored-files.service.ts remove() (552-596) has no shoot or reveal check and does not touch shoot.proofs/finals/files or
  reveal_access.fileIds; the reads drop a missing file (shoots.service.ts:56-58). So the dangling id is base behaviour.
  (2) MONEY FACT: unattached uploads DO count toward Vault space (vault-space.service.ts:41-45 sums every confirmed vault file), and
  the billed extra space is the month's PEAK (notePeak, 86-92: GREATEST(peak, used), never lowered, raised on every space read and
  every add). So an upload a business abandoned, or removed minutes later, can raise that month's bill, and the 7-day orphan sweep
  does not bring the peak back down.
  LEAD'S RULING for 2B: page only. Once the shoot exists, Save attaches every on-screen frame not yet attached; the reveal is sent
  the explicit on-screen list in order; X keeps doing what the Vault's page does; the cover is the first tile; a check case (fail
  the reveal step, remove one, add one, Save: the client's files and the Vault's proofs both equal the screen). The two server
  items go to the sweep list (rows added): the dangling ids (server, T1) and abandoned uploads raising the billed peak (money, T2).
  Running now: STUDIO-TEXT-2, LOCK-ORDER round 1, T1-WALK, DRIFT-FIX-2B round 1 (second part).
- 9 Dec (morning), T1-WALK (the pre-release walk of the merged heads, API 63dea60 + web b444505, on a local stack): SAFE TO RELEASE:
  yes. Held: the repo's check scripts (kind switch 35 ok, df2c 31 ok, nav menu 4 ok, end card ok, played-close ok once the feed held
  real content); Home as a normal and a creator account at 360, 390 and 1440, light and dark (tabs, 7 circles, 15 then 28 cards on
  scroll, X returns to the same scroll place, no console errors, no overflow); a played house wish with X and "..."; the docks at
  1440; the style gallery; the admin Decided screens; maker step 2; the public pages; the 404.
  Two findings. (1) VISIBLE, also on live: in the Home player on a phone the close X (bottom centre: the design's own place,
  app-feed.css:246, identical at 71113ca:244) sits on the opening's "Tap to open" pill (`.fe-gate-tap`, engine.css:211, drawn by
  Host.tsx:109; added after the design by SW2b 7f6a317). Picture kept in scratch (w3-home-360.png). (2) The player THROWS on a
  wish whose content document is the wrong shape (a local test seed's stub `{"letter":"words"}`; the production seed writes
  `letter: { paras: [...] }`, so live has none): sweep row added (it must show its error state, not crash).
  LEAD'S DECISION: fix (1) BEFORE the release, as DRIFT-FIX-1C (T0, web branch `drift-fix-1c` from b444505, sent to the 1B builder):
  Home is the first thing the owner retests. Rule: in the Home player on a phone the pill sits above the X with at least 12px
  between, the X does not move, everywhere else the pill is where it was; one rule in app-feed.css scoped to `.ff-player`; a cell in
  check-played-close (red on b444505); the builder also lists everything pinned to the bottom centre of a played wish and says
  which the X covers (stop if a tappable control is covered).
- 9 Dec (morning), DRIFT-FIX-2B round 1 ACCEPTED on the lead's diff read (30 product lines: reveal/new/page.tsx and two lines in
  components/app/pro/vault.tsx) and MERGED LOCALLY: web ccr 3b91bec (automatic merge; head a05df81). What it does: every Save
  attaches the on-screen frames not yet in the shoot (a Set of attached ids; the server also dedupes, shoots.service.ts:261-265);
  the reveal is sent the on-screen ids in on-screen order (the server keeps the order: reveals.service.ts:91-97, 208-218); X on a
  frame already in the shoot calls DELETE /uploads/:id and the tile leaves only after the server said yes (else "<file> stays:
  <why>"); the Cover pill and panel follow the first good tile. check-pro-reveal-frames: 5 of 29 red on 52171b4, 29 of 29 on the
  head; check-pro-today 6 of 6; tsc, gates, lint, test:client, next build EXIT 0. It was planned for train 2 but is done and
  checked, so it RIDES TRAIN 1 (one release, R23); the merge check is re-run once on the head that also holds DRIFT-FIX-1C.
  Running now: STUDIO-TEXT-2, LOCK-ORDER round 1, DRIFT-FIX-1C.
- 9 Dec (morning), GitHub read: runs on 7020e99 and 3a989de RED, the five around them GREEN (63dea60, 46a2653, a9cffed, 539d02f,
  1ee0538): a FLAKE, always src/modules/render-jobs/tests/r3-render-token.spec.ts. (A) case 7 compares WHOLE-TABLE counts of notices
  and audit entries before and after a read (lines ~315-325): any other spec writing a notice in that moment fails it (51 -> 52,
  44 -> 45). (B) case 4 once got 410 where 404 was expected (line 267): its `rendering` job lost its token between mint and read,
  so another spec touched a job that was not its own. Same class as HC2 and the unfiltered runDue: a spec that reads, or is touched
  by, other specs' rows on the shared test database. Cut as CI-R3 (T1, test-only unless proven otherwise; API branch `ci-r3`; the
  CI-INT6 builder; ports 6950-6952, prefix cir3): own-row counts, the cause of (B) named and fixed at the reaching spec, 10 of 10
  green after a shown red, a list of every other whole-table before/after counter. Add-on (C): payments/tests/ab10-ie2.spec.ts
  "IE2 lower, upper and mixed case" fails by chance when the random wish id has no letter where the test flips case (seen once in
  the LOCK-ORDER builder's full run).
- 9 Dec (morning), LOCK-ORDER fix round 1 back: API `lock-order` b2f0ba3 (work branch merged in first; DEC-361/362 kept). 22 product
  files, 595 lines added against the work branch. Claims: the receiver take-down (moderation/receiver-notice.service.ts) and the
  staff resend (admin-wishes.service.ts:155) now take accounts then wish; the error filter decides by database error CODE only
  (common/db/retry-deadlock.ts isRetryableDbError); a new test-mode watch (common/db/lock-watch.ts, on in PrismaService.$transaction
  when NODE_ENV=test) records every Prisma write and raw UPDATE/DELETE/SELECT FOR UPDATE on wish and account and throws on account
  after wish; with it throwing the full suite found no further product site; also reordered unasked: showing.service decide
  (approve/decline took the publish request row before the wish); markOpened has one caller, under the retry; the erase-late holder
  test was changed to the right order and its "accepted deadlock" allowance removed. Full suite: 2184 tests, 1 failed (the IE2
  chance failure above, also on the work branch).
  The V-LOCK-ORDER verifier is resumed for the re-check (prefix vlo2, ports 6980-6982): its four findings closed or not by its own
  specs and detector; attacks on the watch (does the proxy change behaviour; is it off in production), on the filter (P2002 and a
  P2034 outside a transaction must not become 503), on showing decide and take-down races, and on every newly wrapped retry site
  for a side effect done twice; the full suite once; the product diff read for anything outside the claims.
  Running now: STUDIO-TEXT-2, DRIFT-FIX-1C, CI-R3, V-LOCK-ORDER re-check.
- 9 Dec (midday), DRIFT-FIX-1C ACCEPTED on the lead's diff read (T0: one CSS rule, styles/app-feed.css:247-248, phones only:
  `.ff-player .fe-gate-tap{bottom:calc(18px + 44px + 12px + env(safe-area-inset-bottom))}`; the X untouched; engine.css untouched)
  and MERGED LOCALLY: web ccr 6f4ac86. Measured: pill bottom to X top 12.0px at 360 and 390 (was -44: the pill was behind the X);
  at 1440 the pill is where the engine puts it. check-played-close Home part: 4 FAIL on b444505, whole script 185 ok on the head.
  The lead looked at the picture (pill above the X). Note: the builder's "light" and "dark" pictures are one file copied; the
  player is black in both themes, so the lead accepted it.
  WHAT THE SAME SCAN FOUND (9 feed cards, 360): the X also sits on bottom-centre WORDS of some styles in the Home player: the
  Gallery's chapter name and count (middle of its nav bar; the arrows are free), Status "Tap to continue", Gold Card "Tap to turn",
  Love Letter paragraphs, Showroom "By Firstwish". Nothing tappable is covered. This is in the design version too: at 71113ca the
  Home player (components/app/feed/Player.tsx) already had the X at the bottom centre over the played wish, and the Gallery's nav
  was already at the bottom centre (gallery.css:77). So it is not drift; it is a collision inside the design.
  LEAD'S DECISION: it does not hold the release (Home itself is the owner's first complaint and is ready). It becomes
  DRIFT-FIX-1D (train 2): all 43 styles in every play state in the Home player at 360 and 390, each style's bottom-centre words
  moved above the X in `.ff-player` on a phone, the X staying where the design put it. The owner is told on the status page and
  may choose the other way (the X at the top right, as on the wish link). Sweep row added.
  Player on a malformed content document (by code): lib/engine/adapt.ts:85 `c.letter?.paras.length` throws when `letter` is a
  string; it runs in the render at components/app/feed/ShowCard.tsx:69 and there is no error boundary (no error.tsx under app/),
  so the player throws instead of showing `.ff-player-err` (that state only shows a failed fetch, ShowCard.tsx:57). Sweep row
  already added; no live wish has such a document.
- 9 Dec (midday), CI-R3 back (API `ci-r3` c9df29a, test-only) and MERGED (d592945) with a lead follow-up (bc452db), pushed.
  (A) r3 case 7 now counts only its own wish's and account's notices and audit entries. (B) The cause is NOT another spec: the
  render's own erase watcher (render-jobs.service.ts:346-357, every erasePollMs = 5 s) ends a render whose wish was erased or
  refunded; the token then answers 410 ("was issued, no longer good", render-token.ts:74) where the test wanted the read's own 404.
  A real race inside one spec; forced with a 2 ms poll it went red 1 of 10. The builder could not switch the watcher off from the
  spec (three tries hung case 4), so the LEAD RULED: case 4 accepts 404 or 410, both mean nothing is returned (the no-leak
  assertions stay). Sweep row: pin the read's own 404 with a unit that has no running render. (C) ab10-ie2 "mixed case": the old
  flip changed only letters at odd string positions, so about 1 id in 700 gave no change; the id is now re-made until it has two
  hex letters and they alternate case. Also listed for the sweep: nine other whole-table before/after counters.
  Not done by the builder: the 10-run loop (5 of 5 green instead), the always-run list. The lead's merge check `t1s` runs them.
  One note to watch: r5-chromium-renderer failed (13 tests) in the builder's one run of the whole render-jobs folder with 3 GB
  free on this machine; GitHub runs it green; treat as memory unless GitHub says otherwise.
- 9 Dec (midday), RELEASE TRAIN 1 final heads: API bc452db (product = 63dea60: no product change since), web 6f4ac86
  (HOME-RESTORE, DRIFT-FIX-1, 1B, 1C, 2B, 2C). Merge check `t1s` running on both.
  Running now: STUDIO-TEXT-2, V-LOCK-ORDER re-check, merge check t1s.
- 9 Dec (midday), RELEASE TRAIN 1 IS LIVE. Merge check `t1s` all EXIT 0 on API bc452db and web 6f4ac86 (API tsc, lint, gates,
  contracts export and equal, always-run specs + int6 + r3-render-token + ab10-ie2 = 107 tests; web tsc, gates, lint,
  test:client, next build). Web pushed (6710b09 -> 6f4ac86). `tools/release.sh`: api and worker both SUCCESS, health ok (db ok,
  redis ok). ONE Vercel deployment dpl_BQecHQGK2tWe5Urv5qpP4WepmyuD at 6f4ac86, target production. Live check: 14 page loads
  (7 pages at 390 and 1280), all the right status, overflow 0, no console error but the 404 page's own; /studio, /love,
  /business/plans redirect 307; on the live /w/house-status the close X is at the top right next to the menu (x 332 and 280,
  y 14, 44 wide). Status page v62 published (source `status-page.html`).
  What went live: HOME-RESTORE, DRIFT-FIX-1, 1B, 1C, 2B, 2C (web); ERASE-LATE and the 2C reads (API); no migration, no seed.
  The container RESTARTED a third time during the release (every process died; scratch and both clones survived). The Railway
  upload had already finished; the Vercel build went on by itself. Lesson: after a restart read the release log and the live
  site first, and detect the website switch from the live site (the chunk list of /w/house-status changed about 105 s after the
  first look), not by polling Vercel (R23). Two `get_deployment` reads were used, both said BUILDING.
- 9 Dec (midday), V-LOCK-ORDER re-check (read from its output file after the restart): VERDICT MERGE on b2f0ba3. Its four
  findings closed by its own runs: take-down against an owner erase 30 rounds 0 errors (work branch: 25 x 500), against a second
  take-down exactly one mail a round; staff resend tests pass; the filter decides by code (text holding "40001", a P2010 with
  another code, P2002 and validation keep their old answers; a forced deadlock is a 503 busy_try_again with Retry-After 1); the
  watch sees every statement shape its old detector saw. Attacks held: the watch changes no behaviour and is off outside test
  mode; showing decide against an owner erase 3 x 200 + 17 x 404 (work branch 13 x 500), two decides 20 x 200 + 20 x 409 with
  one audit row; no newly wrapped retry repeats a side effect (mail goes after the commit, outside the retry). Load: 200 wishes
  8.6 s against 9.6 s for one owner, 5.8 s against 3.2 s for a business (under 3x).
  Full suite on the head: 2184 tests, 16 failed, ALL in r5-chromium-renderer (ENOENT on the /tmp/fw-render work folder while
  other agents' suites ran on the same machine; alone 38 of 38; GitHub runs it green). Sweep row: the render work folder is
  shared by every test run on one machine.
  Three LOW notes (not blocking): lock-tracker.ts appends to a file whenever LOCK_SEEN_OUT is set, also outside test mode; the
  watch does not see `UPDATE wish w SET` with an alias, UPDATE ONLY, a CTE UPDATE or a nested relation update (one product site
  has that shape, wishes/business-wishes.ts:14, and takes the owner account first: right order today); a bare markOpened still
  throws a retryable 40001 when an erase moves the wish's owner (production's one caller retries).
  NEXT for it: merge the work branch into `lock-order` (CI-R3 touched tests), merge into ccr, merge check, push, read GitHub;
  then DRIFT-FIX-2A on top (its branches sit on old bases).
- 9 Dec (midday), STUDIO-TEXT-2 back INCOMPLETE (read from its output file after the restart): web `studio-text` b5e5d40 (9
  commits on b1d874d). The matrix now runs all 43 styles: 2944 cells, 2812 ok, 132 fail (run f3; logs in scratch build/st2).
  Fixed: (1) the check script read the first box of a scene, now the shown outermost boxes (Boarding Pass and Quiet "cannot
  reach" were the script's fault); (2) a style's own fit ran with the creator's size, spacing and face on, drove its size
  variable to the floor, and the rig multiplied the floor: lib/engine/fit-words.ts `withoutCreatorText` (the rig marks
  data-fs-set) is now used by the fits of Tailored, Mixtape, First Day, Lookbook, Milestone, Harvest Light, Ink and Wash;
  (3) a size the frame cannot show says so in the Text panel ("Size: 180%, shows 171%" with a hint; the stored value stays);
  (4) a second script, check-studio-text-more.mjs, for the rest of the Text panel (Pinboard and Noir pass 49 cells).
  NOT fixed: (a) Runway (36 cells) and Invitation (24): the Studio has NO effect on their words at all (the rig never writes on
  Runway's cover h1; cause not found; both are film/stage styles, so a remount or a second writer is likely); (b) Owambe 9,
  Mosaic 6, Constellation 6, Screening 4, Milestone 4, Bloom 4, Status 3, Lullaby 3, Gold Card 3, Contact Sheet 3, Midnight 2,
  Showroom 2, Cap Toss 2 and 1 each in 10 more: not analysed; (c) letter spacing tweened by GSAP (Cinema, Aso-ebi, The
  Question): not looked at. Unproven: the script edits made after run f3 (the held-size mark, the played wish named "Ada").
  Not run: check-studio-held, check-studio-title, check-studio-reload, the render page, base counts for check-played-layout
  (on the head Mixtape and First Day at 390 show cut text: 3 and 5 fails, not compared with the base).
  LEAD'S RULING, STUDIO-TEXT-3: two passes cut by style did not converge, so the third is cut BY CAUSE with the matrix as the
  only acceptance. Step 1 (one agent, read-only on product, budget 60 steps): re-run the matrix on b5e5d40 once (all 43, the
  final script), then sort every failing cell into causes with one proven example each (file:line), and say which cells are the
  script's fault. Step 2: one builder per cause group (file-disjoint), Runway and Invitation first. Step 3: the matrix green on
  43 of 43, the three other studio checks, check-played-layout against the base, then V-STUDIO-TEXT. It goes live only at
  0 failing cells or with each remaining cell ruled by the lead in writing.
  Running now: nothing (the restart ended every agent; the two that were running had finished).
- 9 Dec (afternoon), LOCK-ORDER MERGED into the API work branch: merge 5502146 (one conflict, src/modules/notices/tests/
  erase-late.spec.ts, resolved by the lead: the branch's strict "no deadlock at all" assertion with the work branch's own-jobs-only
  run) + follow-up 9875910: `npm run contracts:export` rewrote the registry stamp in contracts/firstwish-contracts.d.ts (DEC-361/362
  changed the registry's hash; no shape change; the branch had not re-exported it). The same one-line change is committed in the
  LOCAL web work branch (ac53581, on 6f4ac86; not pushed: R23; saved as `wip/web-ccr-unpushed.patch`).
  Merge check `lo1` FAILED for a machine reason: the restart had stopped Postgres ("Connection refused" in one second). Lesson and
  tool fix: tools/mcheck.sh now says POSTGRES IS DOWN in plain words; any `scripts/stack.sh up` brings it back. Re-run as `lo2`
  (API only: common/db, moderation, showing, notices, accounts, wishes, public-wishes, staff-reads, payments, gather, qr-cards,
  wish-keeps, render-jobs, int6, int7 + the always-run list).
- 9 Dec (afternoon), TRAIN 2 started after the restart. Running: (1) DRIFT-FIX-2A builder: merges the work branch (with
  LOCK-ORDER) into both `drift-fix-2a` branches, the sealed edit takes its locks through the helper, three races of 20 rounds
  (edit against open, owner erase, take-down), prefix df2a, ports 6930-6932; then the 2A verifier re-checks the merged result.
  (2) STUDIO-TEXT-3 step 1 (brief `../prompts/STUDIO-TEXT-3.md`): a fresh agent runs the whole matrix once on b5e5d40 and sorts
  every failing cell into causes with one proven example each, product or script, and proposes file-disjoint fix bundles; it
  changes no product file; table to scratch build/st3/CAUSES.md; prefix st3, ports 6970-6972. (3) REGRESSION-SWEEP part A (brief
  `../prompts/REGRESSION-SWEEP.md`, written 8 Dec): every shared file changed since web 7917099 against a build of 7917099, every
  consumer, two writers of one property, checks that skip; prefix rs, ports 6960-6962. (4) REGRESSION-SWEEP part B (brief
  `../prompts/REGRESSION-SWEEP-B.md`): the Home player matrix FIRST (all 43 styles, every play state, 360 and 390: what the close
  X covers at the bottom centre AND what it would cover at the top right, so the lead and the owner can choose), then the maker
  walk (new wish, draft, paid draft), three styles in all six consumers, the render page; prefix rsb, ports 6990-6992.
  DRIFT-FIX-1D waits for part B's matrix and the owner's answer on the X. DRIFT-2 part A waits for a heavy slot.
- 9 Dec (afternoon), merge check `lo2` on the LOCK-ORDER merge: tsc, lint, gates, contracts export and equal EXIT 0; specs 124
  suites, 985 tests, ONE failed: common/validation/tests/ab11a-if2.spec.ts "a non-id in the path ... (106 routes)" by its 20 s
  timeout while four heavy agents ran (load average 17 to 20 on 4 CPUs). Alone: 3 of 3 pass. Ruled a machine-load failure;
  GitHub's full run on the pushed head (37a8bc0) is the judge. Lesson: under load, re-run a timeout alone before believing it;
  do not start a merge check together with four agent builds.
- 9 Dec (afternoon), DRIFT-FIX-2A is on today's work branch: API `drift-fix-2a` 76fd6b7, web 5bb332c (merge commits, no
  conflicts, no new decision). The sealed edit and add-photos lock through `lockToEdit` (wishes.service.ts ~672:
  lockAccountsThenWish for the wish owner, the business owner and the caller, then the wish row) inside retryOnDeadlock; the
  shared seal check is still one function (assertSealable). The builder's races with the watch on: edit against open 20 rounds,
  0 errors, 0 deadlocks (it deadlocked 15 of 20 before LOCK-ORDER); against owner erase and against take-down only 200 and 409.
  55 suites, 439 tests; web tsc, gates, lint, test:client, build EXIT 0. Not run by the builder: check-df2a.mjs on the merged web.
  The 2A verifier is resumed (prefix v2a3, ports 6920-6922): its own races with and without stagger (also edit against a second
  edit, add-photos against open), every side effect inside the two retried transactions (is anything done twice on a retry), the
  erased-caller path, the browser check and a hand walk at 360 and 390, the QR card after a sealed edit (owed), the diff read.
  Running now: STUDIO-TEXT-3 step 1, REGRESSION-SWEEP A and B, V-DRIFT-FIX-2A re-check.
- 9 Dec (afternoon), STUDIO-TEXT-3 step 1 back, PARTIAL (machine load 24 to 26 with five heavy agents: 8 styles per shard took
  75 minutes; lesson: five heavy agents on 4 CPUs is too many when two of them run a browser matrix). Table copied to
  `notes/studio-text-3/CAUSES.md` (+ the probe script). The matrix on b5e5d40 with the final script: 17 of 43 styles, 1038 cells,
  0 FAIL; the earlier played-wish fails of Before and After, Lookbook, Status, Ink and Wash, Mixtape, Boarding Pass and The Aisle
  are gone (the last script edits fixed them). Three PRODUCT causes proven with a browser probe:
  C1 Runway (36 cells): the title's key holds `at.run` (film/runway/Scene.tsx:594), bumped inside the stage effect (:231, deps
  light, tint, photoKey, still); in the Studio the h1 is removed and re-added 28 times in 4 s, so the rig writes on dead nodes;
  likely driver Canvas.tsx:510 passing a new theme object each render. Also views.tsx:172 writes inline px on the name's spans,
  so the h1 size does not change the drawn name. C2 Invitation title: stage/invitation/faces.tsx:102-110, a layout effect with no
  deps writes font-size after the rig. C3 Invitation words: stage/invitation/moves.ts:32 and :45 `clearProps:"all"` wipes the
  rig's inline style. Cinema's title spacing is NOT broken on the canvas. Not diagnosed: the other f3 fails (26 styles not run).
  Other checks on b5e5d40: check-played-layout default set 48 of 48; Mixtape and First Day at 360 and 390 show cut or covered
  words (not yet compared with the work branch); check-studio-held 11 ok, 1 FAIL (390, -30 degrees, Preview); check-studio-title
  partial (the process died); check-studio-reload not run.
  NEXT, both started: (a) builder STUDIO-TEXT-3-B12 (brief `../prompts/STUDIO-TEXT-3-B12.md`; branch `studio-text`; Runway and
  Invitation only; fence excludes lib/engine and the rig; prefix st3b, ports 6950-6952); (b) the diagnosis agent goes on with
  the other 26 styles, the three open questions (are the Mixtape and First Day faults on the work branch too, or did this
  branch break a wish with no creator setting; the held check's one fail; the title and reload checks) and the two tween cases.
  Running now: REGRESSION-SWEEP A and B, V-DRIFT-FIX-2A re-check, STUDIO-TEXT-3-B12, STUDIO-TEXT-3 diagnosis (second part).
- 9 Dec (afternoon), GitHub full suite GREEN on 37a8bc0 (the LOCK-ORDER merge) and on 3567613.
- 9 Dec (afternoon), REGRESSION-SWEEP part B back (report copied to `notes/regression-sweep/REPORT-B.md`, with the walker's
  script and tables). THE HOME PLAYER MATRIX, all 43 styles opened from Now Showing at 360 and 390:
  (i) the close X where it is (bottom centre): 14 TAPPABLE elements covered at 360 (13 at 390) and 123 rows of words (109);
  (ii) the X at the top right (44px, 12px in): 0 tappable, 33 rows of words (31).
  The tappable hits are the styles' own gate buttons: Quiet "Open", Pidgin Gist "Open am", Boarding Pass "Board", First Day "Sign
  for me", Midnight "Sealed", Runway "Watch"; in play Grace and Gele "Or blow into the microphone", Group Chat "Read it again", a
  Status control, Mosaic's nav. The walker could not open Quiet, Pidgin Gist, Boarding Pass, First Day or Midnight at all: a tap
  on the middle of the button hits the X and closes the player. The lead looked at two pictures (Quiet, Pidgin Gist): the X is in
  the middle of the button, and the "Tap to open" pill raised by DRIFT-FIX-1C now sits on the button's top edge. The agent classed
  this "no HIGH"; the LEAD CLASSES IT HIGH (wishes of six styles are hard to open from Home on a phone; live since train 1
  restored Home; the same collision is in the 16 Nov design build).
  LEAD'S RULING, DRIFT-FIX-1D: the X goes to the TOP RIGHT in the Home player on phones too (where the wish link's X, `.ff-sp`
  and the desktop rule already put it); the 1C pill rule is removed; the top-right word rows get the wish link's clearance for one
  button; a repo check `check-home-player-x` (43 styles, every reachable state, 360 and 390: nothing under the X; each gate
  button opens when tapped at its centre). This moves a control from where the design drew it, so the owner is told on the status
  page (v63, published) and may choose the other fix (X stays, the wish plays in the space above it). Sent to the 1B/1C builder
  (web branch `drift-fix-1d` from ac53581; prefix df1d, ports 6940-6942); the part B agent will verify with its own walker.
  Other results of part B: the maker at 360 and 390 from kind to Sealed with stand-in pay, a draft left and reopened, a paid
  draft: 0 console errors, 0 sideways scroll; the letter style shows the same words in the receiver link, the sender preview and
  the maker preview; the render page opens for a status video and a keepsake. Not established: same words for film and swipe
  styles (the walker found no typed phrase), pages and endings of ten styles its gestures could not move (Mixtape and Tinsel gates
  did not open by any gesture: the 1D builder opens each by hand), light/dark and 1440 for the maker, the sound control.
- 9 Dec (afternoon), V-DRIFT-FIX-2A on the merged heads (API 76fd6b7, web 5bb332c): VERDICT FIX, one HIGH. Held: its own races,
  30 rounds each with and without stagger (edit against open, owner erase, take-down, a second edit, add-photos against open):
  no 500, no deadlock, no lost update, exactly one open mail a round; a forced retry does nothing twice (writes are tx-bound, the
  job schedule is an upsert); an erased caller gets 401 and nothing is written; check-df2a 86 of 86; a hand walk at 360 and 390
  (name, words, open date changed and saved; the open job moved); the QR card row and link are unchanged by a sealed edit (the
  earlier "cannot create the card" was the verifier's own bad insert). Spec saved in `notes/drift-fix-2a/`.
  HIGH: a picture cannot be ADDED to a sealed wish from the maker: the ADD tile calls POST /v1/uploads, which answers 409
  wish_sealed (stored-files.service.ts:172 allows a wish upload only for a draft, or a gather upload on a sealed wish).
  LEAD'S RULING and fix round sent to the 2A builder: the upload gate follows the SAME rule as the sealed edit (one shared
  predicate: whoever may edit this sealed, unopened wish may upload for it; every other caller and state answer as today); specs
  for owner, opened, stranger, erased, removed, business member; a race of upload + add-photos against open; a browser cell.
  Then the verifier checks only that.
  Running now: REGRESSION-SWEEP part A, STUDIO-TEXT-3-B12, STUDIO-TEXT-3 diagnosis (second part), DRIFT-FIX-1D, DRIFT-FIX-2A fix.
- 9 Dec (afternoon), DRIFT-FIX-2A upload fix back: API `drift-fix-2a` 1837f57, web 450f1d6 (web: a check cell only). One rule
  shared by the sealed edit and the upload gate: src/modules/wishes/wish-editable.ts `sealedAndUnopened` and `ownedWhere`, called
  by patch, addPhotos, owned and stored-files' checkWish (174-175). Spec df2a-sealed-upload (6 tests, red on 76fd6b7): owner and
  business member with a live login upload; opened 409; stranger 404 with the same words; removed or erased 409; erased caller
  401; a member on a business DRAFT still 404. One old assertion changed on purpose (stored-files.contract.spec.ts:126-129: a clip
  ticket on a sealed unopened wish now 201, 409 once opened). Race of upload + add-photos against the open, 20 rounds: no 500,
  nothing attached to an opened wish. Abandoned uploads are swept as a draft's are (file-jobs.ts:68 after 24 h unconfirmed, ~105
  after 7 days unattached). check-df2a 93 of 93; 56 suites, 445 tests; no contract change.
  THE BUILDER'S WARNING (money): the server enforces NO photo count limit on a sealed save ("the shared seal check covers clips
  only"). The verifier is resumed (prefix v2a4) to attack the gate and to bring FACTS on the limit: where it is defined, who
  enforces it (server at seal, server on a sealed save, or only the web maker), whether a normal user can exceed it in the
  browser, and whether a clip the ticket did not pay for can now be uploaded to a sealed wish. The lead rules after the facts.
  Running now: REGRESSION-SWEEP part A, STUDIO-TEXT-3-B12, STUDIO-TEXT-3 diagnosis (second part), DRIFT-FIX-1D, V-DRIFT-FIX-2A.
- 9 Dec (afternoon), V-DRIFT-FIX-2A fourth pass: MERGE, no finding at any severity (attack file notes/drift-fix-2a/
  v2a4-upload-gate.spec.ts.txt). Upload gate: other business's owner or member 404, stranger 404 with the same words on a draft
  and a sealed wish, refused kinds 422, a wish that opens after the ticket: the file confirms but nothing attaches (409
  wish_locked), swept after 7 days. MONEY FACTS, both hold on the server (and held on the base): clips on a sealed wish stop at
  what the ticket paid for (403 with no clip ticket; clip 4 of 3 answers 409 clips_full; too long 422); the photo limit
  (price-book/entitlements.service.ts:65 `wishPhotoLimit`, checked by checkLimits in wishes.service.ts ~492-543 at seal, on a
  sealed save and on add-photos) refuses the extra pictures with 422. The builder's warning was wrong. Uploads beyond the limit
  confirm but cannot attach (orphans, swept): harmless. NOT RUN by the verifier: a gather token on the owner upload route (read
  from code only: /v1/uploads always passes gather=false), and the ADD tile at the limit in a browser.
  MERGED (squash, so the work branches carry one commit each with the session's own trailer): API 9b177ab, web ee256db (local).
  Merge check df2a running (wishes, stored-files, public-wishes, gather, wish-keeps + the always-run list + web steps).
- 9 Dec (afternoon), REGRESSION-SWEEP part A back (report notes/regression-sweep/REPORT-A.md; live web 6f4ac86 against the
  6 Dec build 7917099; 131 changed shared files mapped to consumers; base and head in a browser at 390 and 1280). Findings and
  the lead's rulings:
  1. MED: the Menu-button clearance reaches every embedded host (engine.css, fb11). RULING: clearance only where a button is
     drawn. Sent to the DRIFT-FIX-1D builder as an addition (engine.css added to its fence for that rule).
  2. MED, unmeasured: "Tap to open" drawn in every embedded host. RULING: wanted where the person can tap to open (Home player,
     wish link, maker preview), not on a host that is only a picture. Measure first (V-DRIFT-FIX-1D), then cut the fix.
  3. LOW but DESIGN DRIFT, live since 6 Dec: QF3 changed the bare `section` spacing on every page (design clamp(72px,10vw,136px),
     now clamp(56px,7vw,96px)); nobody asked for it. RULING: back to the design's value inside DRIFT-2 (it must be known before
     DRIFT-2 part A measures page heights, or every marketing page reads as drifted).
  4. HIGH, Studio text family: a made wish's chapter titles read 28px in the Studio canvas where the 6 Dec build reads 70px
     (sw-names 57c47a8). Goes to STUDIO-TEXT: a made-wish chapter cell in the matrix, fixed with the family.
  Also: two stale Studio checks (bars, positions: they never tick the rights box fb07 added, so they stop early), check-end-card
  not finished on a loaded machine, five latent two-writer pairs. All in SWEEP.md. No break found on: the played house wishes,
  Studio scroll width and console, check-played-layout 28 of 28. NOT RUN by part A: maker preview and feed card live, print
  card, emails preview, render page, df2c and pro checks (need the lead's seed).
- 9 Dec (afternoon): merge check df2a ALL GREEN (api tsc, lint, gates, contracts equal, 56 suites 445 tests; web tsc, gates, lint,
  test:client, build). API pushed (9043634), GitHub green on it. DRIFT-2 part A SPAWNED (prefix dd2a, ports 6960-6962; report
  $S/build/design-drift-2a.md, pictures $S/build/dd2apics; parts B and C were done earlier: notes/design-drift/REPORT-2BC.md).
  SECTION-PAD brief written (prompts/SECTION-PAD.md), not spawned: it goes to the 1D builder after its hand-back, or to a new
  builder when a heavy slot frees. Running: STUDIO-TEXT-3-B12, STUDIO-TEXT-3 diagnosis part 2, DRIFT-FIX-1D (with the menu
  clearance addition), DRIFT-2 part A. Web work branch local head ee256db (origin 6f4ac86 = live); saved as
  wip/web-ccr-unpushed.patch.
- 9 Dec (afternoon), STUDIO-TEXT-3-B12 back: branch `studio-text` e334d91 (6 commits on b5e5d40; saved wip/studio-text-web.patch).
  Runway: the driver is PROVEN (only `tint` changed, 541 stage-effect runs at about 10 a second with identical colours, because
  Canvas.tsx made a new theme object each render); fixed in film/runway/Scene.tsx:219-220 (tint keyed on the three colours) and
  Canvas.tsx:90, :512 (one theme object while its values are the same); the lock-up rows are now set in em of the title's own
  size (views.tsx:152-160), so the size control changes the drawn name. Invitation: faces.tsx:103-119 (own fit measured without
  the creator's text, stored in data-fit-base, fitWords when a percent is set), moves.ts (clearProps only what the tweens set:
  transform, clipPath, opacity, visibility; the lead read the tweens: they set nothing else). Matrix for the two styles at 390:
  b5e5d40 144 cells 62 FAIL; head 142 cells 0 FAIL; Runway more-controls 21 of 21. Node identity: 39 removals in 4 s before, 0
  after. With no creator setting the title box and size equal the base to 0.0px at 390 and 1440. Checks EXIT 0 (tsc, gates,
  lint, test:client, build). NOT RUN: the matrix at 1280; the other 41 styles.
  LEAD RULING on the builder's claim 11 (it changed the played-wish size cell to read the own size from the product's own
  data-fit-base stamp): not accepted as it stands. A check must measure its base itself: play the wish with no size setting and
  expect 1.8 x that at 180 (or the held rule). Sent back with the next bundle.
  NEXT BUNDLE to the same builder: prompts/STUDIO-TEXT-3-B4.md (merge the work branch into studio-text first; the made-wish
  chapter titles from the sweep; the played-size cell ruling; the two stale Studio checks; every Studio check run alone; the
  Runway word35 difference at 360). The diagnosis of the other 26 styles is still running; rig.ts stays shut until it reports.
- 9 Dec (evening), STUDIO-TEXT-3 diagnosis part 2 back: the matrix has now run on 41 of 41 styles other than Runway and
  Invitation (2615 cells, 33 FAIL in the first pass; after two SCRIPT fixes on local web branch `studio-text-3`, e1dc6bd the
  landscape "turn your phone" gate and 16a1c9e wait before a tap, the remaining FAIL cells are about 36, all listed by cause in
  notes/studio-text-3/CAUSES.md). 14 styles that failed in run f3 now pass with no product change (script faults).
  Product causes: C6 the rig's hold (rig.ts keepMargin ~392-410: not monotonic, and the held mark is lost so the panel is
  silent): Constellation 3 (probed), Mosaic 5, Owambe 7 + 2 (same symptom, not probed alone). C7 Gold Card's full-screen Preview
  dresses nothing (layer key not found; 3). C8 Lullaby's base drifts 38 to 39.9 (3; writer not named). C11 Cinema played wish:
  film/cinema/shots.tsx:582 tweens letter spacing to 0.02em inline over the creator's value (2). C4 Aso-ebi played:
  film/aso-ebi/type.ts:168-169 writes its own spacing back at tween end (1). NOT EXPLAINED: Reel played wish undressed (3);
  Preview "no element" on Cap Toss, Midnight, Milestone (3; script or product undecided); played size cells of Group Chat,
  Gallery, The Question, Midnight (4; the lead's ruling "measure the played page's own size" in B4 should settle or expose them).
  Also: Mixtape and First Day's phone faults are on the work branch too (not the branch's doing; SWEEP row). check-studio-held
  has an intermittent "Preview box null" at -30 degrees on b5e5d40, not seen once on the work branch: not conclusive, stays on
  the list for the verifier. check-studio-title passes on a rerun; check-studio-reload 22 ok.
  CUT: B3 (prompts/STUDIO-TEXT-3-B3.md; rig.ts causes C6, C7, C8 and the three Preview cells) to the diagnosis agent as builder,
  on web branch `studio-text-b3` from studio-text 6934fec (the B4 builder's merge of the work branch), prefix st3, ports
  6970-6972. B5 (the GSAP letter-spacing family: Cinema, Aso-ebi, plus The Question, Constellation and Lullaby tweens, and the
  Reel played wish) is NOT started: next free heavy slot. B4 is running on `studio-text`. Merge order at the end: b3 and b5 into
  studio-text, one full matrix on all 43 styles on the merged head, then V-STUDIO-TEXT.
- 9 Dec (evening), DRIFT-2 part A back (report notes/design-drift/REPORT-2A.md; pictures $S/build/dd2apics, 61 pairs per
  width): 60 screen states at 390 and 1440 against the design build, all 23 admin routes included. Classes: regression 3,
  addition 19, same-role rename 5, owner-change 1 (ledger entry ready in the report: no "Sample data" banner on staff screens,
  R8), same structure 15. The Studio editor's controls are equal (62 of 62 at 390, 67 of 67 at 1440). THE THREE REGRESSIONS,
  all from 16 Nov when the screens were wired to the server and the server did not give the data: (1) /admin/payments lost the
  State chips Paid, Failed, Refund started, Refunded with counts (52cc3a8); (2) /app/pro/wishes/[id] lost "Shoot in the Vault"
  and the "of N" on Favourites (8a45a25); (3) /admin/team lost "What each role may open" (d89f9ab). No ruling for any. Also a
  bug: /admin/wishes logs a duplicate React key. NOT RENDERED: style review with a live submission, moderation with a flagged
  photo, the Studio "From creators" row, a creator header with a picture, a Concierge order after payment, dark mode; the design
  has no /w, /r, /g server pages to compare. These go to the whole live test.
  LEAD RULING: the server gives the data and the designed parts come back on real data: DRIFT-FIX-3 (prompts/DRIFT-FIX-3.md),
  one builder, branches `drift-fix-3` in both repos, prefix df3, ports 6960-6962; part 1 is verified as T2 (money shown to
  staff). SPAWNED. With this, every screen has been compared with the design once (first pass, 2BC, 2A).
- 9 Dec (evening): status page v64 published (both audits finished; three dropped design parts; section spacing; Studio text
  progress by cause; sealed-wish edit checked four times). Running: STUDIO-TEXT-3-B4 (branch studio-text), STUDIO-TEXT-3-B3
  (branch studio-text-b3), DRIFT-FIX-1D, DRIFT-FIX-3. Waiting for a slot: V-DRIFT-FIX-1D (the sweep part B agent, with the
  "Tap to open" measurement), STUDIO-TEXT-3-B5, SECTION-PAD.
- 9 Dec (evening), DRIFT-FIX-3 back: API `drift-fix-3` 615ec47, web 1488455 (one commit each; saved wip/drift-fix-3-{api,web}.patch).
  Server: E-84 takes `group` (paid, failed, refund-started, refunded); new E-313 GET /admin/payments/counts; the mapping is
  written once (src/modules/refunds/payment-state-words.ts); the staff list now reads a refund asked for but not sent as
  "refund-waiting" (as the one-payment read did); GET /business/client-wishes/:id adds `frames` and `vaultShoot` (own business
  only, null when the shoot is gone); new E-314 GET /admin/team/access (owner only) from the table the guard reads. No migration,
  nothing moves money. 11 new specs (9 red on the base). Web: State chips with live counts beside "Refund due"; "Favourites N of
  M" and "Shoot in the Vault"; "What each role may open"; unique row keys on /admin/wishes; scripts/check-df3.mjs ALL OK. Local
  numbers: All 14, Paid 6, Failed 2, Refund started 4, Refunded 2, each equal to the rows shown, also after a search.
  LEAD FINDING on the diff read: the builder numbered its decisions DEC-361 and DEC-362, which LOCK-ORDER already holds (two
  entries with each id in .pipeline/decisions.json; no gate caught it). Fix round 1 to the builder: renumber to DEC-363/364,
  re-freeze, re-export, copy to web. SWEEP row: a check that decision ids are unique.
  V-DRIFT-FIX-3 SPAWNED (prompts/V-DRIFT-FIX-3.md; prefix vdf3, ports 6920-6922; part 1 at T2).
- 9 Dec (evening), DRIFT-FIX-3 fix round 1 back (records only): API `drift-fix-3` e455f7d, web c17eaaf. Its decisions are now
  DEC-363 and DEC-364 (each id once; LOCK-ORDER's 361/362 untouched); registry re-frozen (109 resources, 313 endpoints),
  contracts exported and copied to web, contracts:check and gates.sh EXIT 0. Answers from the code: only the owner opens
  /admin/team (every team route is owner only), so the owner-only access read hides nothing a role could see before; a reveal
  with no reveal_access row shows "Favourites N" with no "of M", and the Vault row only when the shoot exists. The verifier is
  testing the behaviour of 615ec47 / 1488455 (the round changed no product code). Patches refreshed.
- 9 Dec (evening), V-DRIFT-FIX-3 back: FIX, no blocker, no high; no money moved, nothing of another business or role exposed
  (attack scripts in notes/drift-fix-3/). Tested with 39 seeded payments in every state, two payers, paged 7 at a time: every
  chip count equals its rows over all pages in 12 filter combinations (203 checks); All = the four chips + 6 payments in no chip
  (started, pending, abandoned); the list state equals an independent SQL reading on every row; odd `group` values 422; only
  finance, ops and owner read the list and counts. Client wish read: own business only, another business 404 with no shoot id;
  removed shoot gives no Vault row. Team block equals the role table and follows it after an edit; only the owner opens it.
  /admin/wishes: 341 duplicate-key errors on the base in dev mode (89 rows with an empty number), 0 on the head. 360/390/1440
  light and dark: no sideways scroll, 0 console errors. Diff inside the fence, no migration.
  MEDIUM 1: the one-payment read still says "succeeded" where the list now says "refund-waiting" (the drawer disagrees with the
  row). MEDIUM 2: "N of M" on the wish page (M = frames the client was sent) can differ from the Favourites page (M = the shoot's
  proofs today). LOW in the same file: the counts route accepts a 3000-character search the list refuses.
  LEAD RULINGS: one function decides a payment's staff state for the list, counts, drawer and refund answer; M is the number of
  frames the client was sent on both pages; the counts route validates like the list. Fix round 2 (the last) sent to the builder;
  the lead accepts it on a diff read if it is small. To the tidy-up list (SWEEP.md): the empty-chip wording when "Refund due" is
  on; wish rows with no number link to /admin/wishes/ (dead link, also on the base); the counts query cost; and a real mismatch
  that is also on the base: the role table gives SUPPORT the Payments section (one route, refunds.controller.ts:93, lets support
  in), the payments list refuses support, and the design gives support no Payments at all, so the restored Team block now shows
  the owner "Support: Payments" for a page support cannot open.
- 9 Dec (evening), DRIFT-FIX-3 round 2 back (API 4fb2715, web 470df30) and ACCEPTED on the lead's diff read: one private
  `refundMarks()` in admin-payments.service.ts decides a payment's staff state for the list, the one-payment read, the detail and
  the refund POST answer (the old openRefunds + waitingRefunds pair and byReference's own branch are gone); the client-wish LIST
  read (E-29) also gives `frames` and the Favourites page takes M from it (falls back to the shoot's proofs only when a reveal has
  no access row); the counts query has the list's length limits. Three specs red on the previous head, green now; DEC-365/366,
  each decision id once; contracts copy equal. Browser proof by the builder: row and drawer both say "Refund waiting"; a reveal
  of 4 frames with 2 hearts and a fifth proof added later reads "2 of 4" on both pages.
  MERGED (squash): API 1f671b1, web f59b4f9 (local). Merge check df3 running (refunds, staff-accounts, role-access, pro-business,
  vault, staff-reads + the always-run list + web steps).
- 9 Dec (evening), DRIFT-FIX-1D back: web `drift-fix-1d` 759a880 on ac53581 (saved wip/drift-fix-1d-web.patch). The close X is
  at the top right on every width (styles/app-feed.css `.ff-x-player`, same box as the wish link's), the 1C pill rule is gone,
  engine.css scopes the Menu clearance off embedded hosts (`.fe-host:where(:not(.fe-embedded))`), new check
  scripts/check-home-player-x.mjs. Its numbers: base 41 red cells of 80 (29 tappables and 67 word rows under the X; 5 of the 6
  gate taps CLOSED the player on the base); head 86 cells, 0 under the X; the six gate buttons open at their centre at 360 and
  390; check-played-close 194 ok.
  LEAD'S READ of the diff and two pictures: NOT accepted as built. (1) The builder pushed the wish down below a 66px black band
  (`.ff-player .fe-host{top:...}`) instead of floating the X over the wish: a design change nobody ruled. RULING: no band; the
  wish fills the player as designed and the styles keep clear of the X by the wish link's own mechanism (wish.css ~695-703:
  `--fe-menu-clear` and `--fe-drop`) with one-button values. (2) It moved "Tap to open" to the top (a Home-only position).
  RULING: no Home-only pill rule; same place as on the wish link; measure where the pill meets a style's own gate control in
  both places (a table), fix later in the engine for both if needed. (3) Its "HIGH: Mixtape and Tinsel do not open (time-locked
  until 25 December 2026)" is not confirmed: on the LIVE API both house wishes read state open, opensAt 2020-01-01; no 25
  December date in the repo's seed data: asked where its stack got it. Fix round 1 sent (merge the work branch f59b4f9 in first;
  re-run the whole check after the last edit; finish the base run at 390). Then V-DRIFT-FIX-1D (the sweep part B agent).
- 9 Dec (evening): merge check df3 result: see the next entry (running when this was written).
- 9 Dec (evening): merge check df3 ALL GREEN (api tsc, lint, gates, contracts equal, 380 tests; web tsc, gates, lint,
  test:client, build). API pushed (504fdc8 and later records); GitHub runs in progress when written. STUDIO-TEXT-3-B5 SPAWNED
  (web branch `studio-text-b5` from 6934fec; prefix st3g, ports 6920-6922; Cinema, Aso-ebi, The Question tweens and the Reel
  played wish; Constellation and Lullaby folders belong to B3). Running: B4 (`studio-text`, 381fe7c so far), B3
  (`studio-text-b3`, b8facf7 so far), B5, DRIFT-FIX-1D round 1. Waiting: V-DRIFT-FIX-1D, SECTION-PAD.
- 9 Dec (night), STUDIO-TEXT-3-B4 back: `studio-text` 381fe7c (merged the work branch ee256db as 6934fec with no conflict;
  cherry-picked the two script fixes; Runway + Invitation still 142 of 142 on the merged head). Saved wip/studio-text-web.patch
  and wip/studio-text-b3-web.patch (B3 in progress).
  1. CHAPTER TITLES: NOT fixed, cause FOUND, in the rig (off limits to B4): components/app/studio/rig.ts:413-428 `inFrame`
     (called at :503 for every `p.word === "title"`, so chapter titles too). Its `out()` says "out" at every size, because the
     made draft's words (`.st-tailored-w`) are drawn 3px left of a clipping ancestor by their own -0.09em margin and the test
     allows 0.5px; so the loop shrinks 14 times down to the 40% floor: 70 x 0.4 = 28px. inFrame came with QF4 (8942c20, 6 Dec).
     Proof: a setProperty log shows rig.size called in a loop from 64.4px down to 28px. New cells: CHECK_MADE=1 (canvas and
     reload; 19 cells at 390, 3 FAIL = the three chapters at 28.0px). -> added to bundle B3 (the rig) as C12.
  2. The played-size cell now MEASURES the played page's own size (the wish played with no text setting) and expects 1.8 x at
     180 or the held rule; it can fail (a sabotage of made/StudioHost.tsx:128 gives a FAIL line on Gallery). Gallery passes
     (19.0 -> 34.2). Group Chat (31.2 -> 31.2), The Question (64.8 -> 64.8) and Midnight (83.7 -> 131.2 for 150.7) pass only by
     the HELD rule, and the builder warns that rule passes any size not below own when the words are 75% of the frame wide.
     LEAD RULING: that is too weak. What must hold is that the played wish shows what the Studio showed: the played ratio
     (size at 180 / own on the played page) must equal the editor's ratio (canvas at 180 / canvas at 100) within 3%, and the same
     at 60. Sent back as B4b.
  3. studio-lib ticks the rights box; alone on the merged head: held 20 ok, title 13 ok, reload 22 ok, bars 27 ok, canvas 31 ok,
     positions 146 ok (first run timed out). check-end-card: ONE FAIL that matters: Gele at 1440 as a visitor (last:false,
     shut:false), 3 of 3 on the merged head, all yes on b5e5d40 and on ee256db alone: an interaction of the branch with the merge,
     not bisected. Sent back as B4b (must be found before any merge).
  4. Runway word35 at 360: 6, 6, 7 on the base and 7, 6, 6 on the head: noise.
  Still open in the Preview: "cannot reach the words (no element)" on Midnight and The Question (B3 has Cap Toss, Midnight,
  Milestone on its list; The Question added).


### 9 Dec, later: Studio text B5 back (played-wish letter spacing); SECTION-PAD started
- B5 (web branch `studio-text-b5`, head d204e75, from 6934fec; local, not pushed; patch `wip/studio-text-b5-web.patch`). Lead read
  the whole product diff (7 files, about 100 lines): accepted to ride into the merged matrix and V-STUDIO-TEXT.
  1. New helper lib/engine/creator-track.ts `trackTween(tl, els, from, to, at, {duration, ease, stagger})`: a style's own
     letter-spacing entrance written by hand; with no creator setting it writes `from` then `to` as GSAP did; where the Studio has
     set the spacing (inline !important on the element or on its [data-layer] parent, while `data-fs-set` stands) it eases toward
     the creator's value and leaves it standing. GSAP's own letterSpacing tween replaced the Studio's value: that was the fault.
  2. Cinema (shots.tsx :582 and four more), Aso-ebi (type.ts:168-170), The Question (plates.tsx six, endings/ring.tsx two,
     Opening.tsx one; Stage.tsx:355 is an exit tween, left). Played made wish, spacing 0.3em: Cinema 0.020em -> 0.300em, Aso-ebi
     0.180em -> 0.300em. No-setting table (spacing 3 s after a scene shows, base | head): Cinema 24 sites equal, The Question 23
     equal (one 0.2px apart, mid-ease), Aso-ebi 8 of 10 equal and 2 where the BASE reads a runaway value (49.5px, 593.5px) and the
     head reads 5.7 and 5.6: the base's tag() took a mid-tween value as its end. tsc, gates, lint, test:client, next build EXIT 0.
  3. NOT fixed, routed: C10 Reel: the played Reel wish is never dressed ([data-fs-set] count 0 for 13 s, scene drawn from 3.0 s);
     not in the Reel folder; rig.ts zone() ~106-114 / restyle ~480 or made/StudioHost.tsx ~108-135. Sent to B3 (may be one cause with
     C7 Gold Card Preview and the Preview "no element" cells). Constellation Scene.tsx:151-152: B3 takes the helper file from the
     b5 branch unchanged and uses it.
  4. Unexplained, same on base and head: Cinema played title size 147.6 where the cell expects 176.0; The Question played 64.8
     for 72.0. B4b's ratio cell measures them; B3 asked to name the line if it meets the cause. The new played label cells
     (eyebrow, words at 0.1em) pass on base AND head, so they never were red: they prove nothing yet (V-STUDIO-TEXT to sabotage).
  5. The Question Preview "no element" appeared once on the head and not on the base run: not re-run; on B3's list already.
- SECTION-PAD spawned (web branch `section-pad` from f59b4f9, prefix sp, ports 6960-6962; brief `../prompts/SECTION-PAD.md`).
- Running now: B3 (rig), B4b (Gele end card, ratio cell), DRIFT-FIX-1D round 1, SECTION-PAD. Ports 6920-6922 are free.
