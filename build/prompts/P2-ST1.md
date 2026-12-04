PATCH ST1 round 2 (LIVE failure) | TIER T2 | Budget 110 steps. Close the named faults. Nothing else.
Same rules as build/prompts/P-R4C.md lines 2 to 5 (logs $S/build/logs/p2st1-*.log). S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad.
Never call the real Anthropic API (no key here). Work: API branch ccr-91b3ed11-fx445c head in your spawn line, in $S/build/wt/p2st1
(`git worktree add -b p2st1 $S/build/wt/p2st1 <head>`, `npm ci`, `npx prisma generate`). Web read-only.
LIVE: every Studio draft fails: "provider error: anthropic answered 400" (credits refunded). Help me write it works (no tool). Causes, from
Anthropic's current docs for ANTHROPIC_MODEL=claude-sonnet-5-5:
 1. BLOCKER src/common/ports/adapters/anthropic.adapter.ts:50 sends tool_choice {type:"tool"}: Sonnet 5.5 (and Opus 5.5, Fable 5.1/5.2) answer 400
    to forced tool_choice "tool"/"any". Send tool_choice {type:"auto"} (or none), keep the tool, and add to the system text one line: answer only
    by calling <tool name> once. No tool_use in the answer: if the text is one JSON object, use it; else return "" so the existing checker
    lists the problem and the one retry runs. Never send temperature, top_p, top_k, thinking {type:"disabled"} or budget_tokens (all 400).
 2. HIGH time: http.ts:22 aborts every provider fetch at 20 s; the ai port limit is 60 s. A style draft is thousands of tokens (Sonnet thinks by
    default, so 4000 max_tokens also cuts it off). Let postJson take a timeout; the Studio call: max_tokens 16000, output_config {effort:"medium"},
    fetch and port limit 120 s per attempt, so two attempts finish inside AI_WAIT_MS (5 min) and the sweep never races a live answer. Help me
    write and the ping keep short limits (the ping: max_tokens >= 64 so thinking cannot eat the word). stop_reason "max_tokens" -> problem code
    "cut_off"; "refusal" -> "model_refused" (plus stop_details.category if present). Note the web goes through a Vercel rewrite: say in the
    hand-back the worst total time.
 3. MED diagnosis: on a provider 4xx/5xx keep Anthropic's error type and message (from the JSON body: error.type, error.message) in the reason
    and the log line, at most 200 chars, keys masked (the existing mask), no creator words; log the elapsed ms of each attempt.
 4. Spec (the gate this lacked): build the REAL Studio draft request through the adapter with a fake fetch that captures the body, and assert:
    tool_choice is not "tool"/"any"; none of temperature/top_p/top_k/budget_tokens/thinking.disabled; max_tokens >= 8000; effort in
    low|medium|high; every $ref resolves in $defs; the body is plain JSON. Plus adapter specs: tool_use answer, JSON-in-text answer, no answer,
    max_tokens cut, refusal, a 400 body -> reason with type and message, masked. Stand-ins: keep them working (they ignore tool_choice).
Checks: `npx tsc --noEmit`, `npm run lint`, `npm run gates` (0 new), contracts, the studio, ports and ai-writing specs. Commit on p2st1; do not push;
remove your worktree. Hand back ONCE in 8 lines: commits, what each fault became, worst total time, specs run with EXIT lines.
