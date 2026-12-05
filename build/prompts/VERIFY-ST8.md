VERIFY ST8 | TIER T1 (lean) | Budget 50 steps. Findings only: fix nothing. Test the claims, do not trust them.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, build/prompts/ST8.md, $S/build/liveai5/REPORT.md
(the live draft was "Grace remix", set Celebration · Birthday; kicker rgb(226,189,122) on cream, 1.61:1). API branch st8 be89db1 (base dda5dd7).
Worktree $S/build/wt/vst8-api (detached); TEST_DB_PREFIX=vst8. Never call a real provider. Logs $S/build/logs/vst8-*.log.
 1. The builder exempts each house set's exact default pair (Grace's defaults are 3.4 to 4.4:1). Is the live kicker colour (#e2bd7a or near) a house
    default of the set the live draft used? If the model keeps a house default that is unreadable (1.6:1), does it now pass? That would be a HIGH.
    List each exempted house pair with its ratio; any under 3:1 is a finding (an unreadable house look the owner should hear about).
 2. studio-set-words.ts (generated from the web's CSS): pick 3 sets and check by reading the web's Scene/set components that the word roles listed are
    the ones that draw words; 14 sets have none listed: are they truly wordless, or missed?
 3. A real-looking good answer for 3 different sets passes (no false refusal that would cost a retry). Studio specs on head and base; any new FAIL.
Output $S/build/verify/st8/VERDICT.md: MERGE or FIX, findings with severity and file:line. Remove worktrees; hand back ONCE in 10 lines.
