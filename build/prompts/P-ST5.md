PATCH ST5 round 1 | TIER T1 | Budget 40 steps. Close the named findings. Nothing else.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/prompts/ST5.md and $S/build/verify/st5/VERDICT.md. Never call
the real Anthropic API. API branch st5 a646688 in $S/build/wt/pst5-api (`git worktree add $S/build/wt/pst5-api st5`, npm ci, npx prisma
generate); web branch st5 b096108 in $S/build/wt/pst5-web only if item 2 needs it.
 1. MED src/modules/studio/studio-contrast.ts:~70: contrast is judged on the hex ground even when a full-bleed photo (or any picture layer that
    covers the scene) sits behind the text, so light ink over a photo on a light theme ground is wrongly refused. When the scene's text sits on a
    photo or picture that covers it, judge it unknown (no problem). Spec: that case passes; the dark-on-dark case is still refused.
 2. LOW (same round): the Preview's opening frame briefly draws the cover's added name dark on dark (Added.tsx draws in the scene's own look;
    check the opening path uses it too). The title at 125% filling the width: leave it, note it.
Checks: API tsc, lint, the studio specs (incl. st5-ai.spec.ts); web tsc, lint on changed files, test:client if touched. Commit on st5 (both repos as
needed); do not push; remove worktrees. Hand back ONCE in 5 lines.
