VERIFY sw-j engine part | TIER T1 (lean) | Budget 45 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST7.md, $S/build/verify/st7b/VERDICT.md, rows
W149-W152 in build/sweep/triage.csv. Web branch sw-j f998904 (base 014d067); only components/engine (rig.ts, legibility.ts) matters here. Worktrees
$S/build/wt/vswj-web (detached) and API at 9270fc5 for the stack (scripts/live/stack.mjs, name vswj, ports 5880-5899, TEST_DB_PREFIX=vswj). No real provider.
 1. rig.ts keepMargin: a grown title on 3 sets (one long two-word name) at 390 and 1440: one line when it fits, a break only between words, never
    inside a word, never past the frame margin; titles that were not grown are pixel-identical to base.
 2. legibility.ts: the ST7 live case (scripts/live/flows/st7-halo.mjs) still gives every word over the photo a halo and none off it; an outline numeral
    over a photo now has one; the tailored Preview no longer haloes its tag; no halo pass runs on a page with no photo (count attribute writes in 5 s idle).
 3. tsc, test:client and npm run build on head; any new FAIL line vs base is a finding.
Output $S/build/verify/swj/VERDICT.md: MERGE or FIX, findings with severity and file:line, pictures. Stop stack and browsers by PID; remove worktrees.
Hand back ONCE in 10 lines.
