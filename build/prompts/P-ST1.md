PATCH ST1 round 1 | TIER T2 | Budget 60 steps. Close the named findings. Nothing else.
Same rules as /home/user/Firstwish-API/build/prompts/P-R4C.md lines 2 to 5 (read them; logs $S/build/logs/pst1-*.log). Read build/prompts/ST1.md and
$S/build/verify/st1/VERDICT.md, NOTES.md. S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Never call the real Anthropic API.
Work: API branch `st1` head 6adeadf in $S/build/wt/pst1 (`git worktree add $S/build/wt/pst1 st1`, `npm ci`, `npx prisma generate`). Web read-only.
 1. MED schema vs engine: everything the schema accepts, the web's engine plays. Added items require what lib/studio.ts needs (numeric x, y and
    any other required field: read lib/studio.ts ~l.500-540); the `add` op lists the real bank ids (from the web's components/app/studio/bank.ts via
    the seed export, never copied by hand; a spec fails if they drift); `change` and `animate` are described with their fields and ranges.
 2. MED safety: the reason column and the log line hold only problem codes and field paths (e.g. "refused: scenes.opening.added[0].x missing"),
    never a value the model or the creator wrote; keys masked broadly (sk-, x-api-key, Bearer, any configured secret value); no "refused: refused:".
 3. MED cost: the tool schema carries no repeated scene copies (one definition, referenced; $defs or a shared shape) and the request carries
    only what the task needs (a change: the target scene and theme, not the whole saved style, unless the target is the whole style); report
    the new token count of instruction + schema and the worst case for a 400 KB style.
 4. LOW in the same round: theme scale and track bounded to the UI's ranges (0.85-1.3, -0.04-0.30); display and tags bounded in length.
Checks: `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), contracts, the studio, ports and ai-writing specs. Commit on st1; do not push; remove
your worktree. Hand back ONCE in 6 lines.
