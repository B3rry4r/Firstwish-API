# Firstwish server (API) — start here

This repo is one half of Firstwish; the other is `B3rry4r/Firstwish-web`. Attach both.
Work branch in both repos: `ccr-91b3ed11-fx445c` (it is what is live). Push only that branch; no pull request unless the owner asks.

Before doing anything, read in order:
1. `build/handover/HANDOVER.md` — the map: what is live, the owner's rules, how the build is run, tools, what is next.
2. `build/handover/PROTOCOL.md` — how chats hand over and what must be written down.
3. `build/handover/JOURNAL.md` — the diary; read from the LAST entry upward.

Short form of the rules that matter most:
- You are the lead: orchestrate, rule, merge, release. Agents build and verify, always on Sonnet. A separate verifier checks every T1/T2 task.
- One release when every open fix is merged and checked (push, one Railway upload, one Vercel deploy, one live check, one status page update). No deploy per fix.
- Owner messages are short and plain and end with "This is what you need to settle: ...". Owner items live on the status page
  https://claude.ai/artifact/Snnx1819iKQG8ViUb5enmw (source `build/handover/status-page.html`).
- Never write the owner's or test accounts' email addresses into any file; never print secrets.
- API tests run only via `node scripts/test-runner.mjs <specs>` or `npm test` (never bare jest).
