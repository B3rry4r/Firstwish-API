VERIFY ST5 | TIER T1 (lean) | Budget 50 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST5.md, $S/build/liveai2/REPORT.md.
API branch st5 a646688 (base f03e8a6) in /home/user/Firstwish-API; web branch st5 b096108 (base bdd4366) in /home/user/Firstwish-web. Worktrees
$S/build/wt/vst5-api and vst5-web; local stack scripts/live/stack.mjs (name vst5, ports 5480-5499, TEST_DB_PREFIX=vst5). Never call the real
Anthropic API. Logs $S/build/logs/vst5-*.log gated on EXIT.
 1. Each of the 5 claims at 390 (and 1440 for 1, 4): an AI draft for a 60th birthday shows birthday sample words; the cover's gold shows; an added
    photo shows; "darker cover, bigger title" grows the set's title, every text readable; the styles card thumbnail draws.
 2. The contrast rule: a stand-in change answer that leaves text under 3:1 is refused with the layer path, retried once, credits back once if
    still bad; a scene with a photo ground is not wrongly refused (say how contrast is judged there).
 3. The builder edited src/.../standin-studio-draft.spec.ts: does it keep its point? Web lint warnings count on b096108 vs bdd4366 (no new
    warnings in changed files). The API specs: studio, ai-writing, ports on head and base: any new FAIL line is a finding.
 4. Made kinds: refusing free words as kinds/occasions does not refuse a valid draft for each RECIPES kind (try 3).
Output $S/build/verify/st5/VERDICT.md: MERGE or FIX, findings with severity and file:line, pictures. Stop your stack by PID; remove worktrees.
Hand back ONCE in 10 lines.
