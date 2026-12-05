TRIAGE the sweep lists | TIER T0 (read and sort only; change no code) | Budget 70 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/sweeps/api.md, web.md, admin.md (not api-closed.md). The owner
asked for "the small clean-ups". Sort EVERY open line (split a line holding several items) into one row of $S/build/sweep/triage.csv:
id,repo(api|web|admin),file_hint,summary(<=15 words),class,size(S|M),tier(T0|T1|T2),bundle,note
class is one of: FIX (a small defect or polish we can just do), GONE (already fixed in today's code: say how you checked, by grep or a file:line),
OWNER (needs the owner's ruling or a product choice: price, legal, promise, new feature), FEATURE (a new capability, not a clean-up), ACCEPTED (the
lead already accepted it and it needs nothing), ENV (needs a real provider, a bucket, or the live system).
Check each FIX and GONE line against today's code on branch ccr-91b3ed11-fx445c in /home/user/Firstwish-API and /home/user/Firstwish-web (read only;
use grep -n, not whole files). Tier: anything that moves money, credits, identity or deletes data is T2. Bundle FIX rows into groups of 2 to 5 by
repo and area (one file family), each bundle sized for one Sonnet builder (about 90 to 130 steps), T2 apart from T1, T0 apart.
Also write $S/build/sweep/SUMMARY.md (25 lines or fewer): counts per class, the bundles in suggested order (money first) with their row ids, and the
OWNER rows as one plain-words question each. Hand back ONCE in 10 lines.
