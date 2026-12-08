# Screen agent rules (shared file, read by every screen run)

Your task message names your tier, your bundle (2 to 5 file-disjoint screens, each with its artboard), your step budget, ports, DB prefix, cache dir, and the extract of `DECISIONS.md` that applies (the authority paragraph, the section "The limit of 'the design wins'", the rulings for your artboards). Read that extract, not the whole file. Artboard ids come from your task message only, never from a code comment (a renumbered canvas leaves stale ids pointing at unrelated screens).

**The canvas is authoritative for the UI, not for fact. HALT on a fact.** If an artboard asserts a money amount, fee, rate, limit, hold period, legal text or document count, a claim about what the system does, or third-party branding, and the system disagrees (or you cannot find where it states it), stop work on that element. Adopt neither the drawn figure nor the system's silently. Finish the rest, and put it first in your report as `HALT: artboard, element, drawn value, what the system says`.

## Cost rules

- Model: the dispatcher sets the cheaper model (sonnet) on every spawn; never resume an agent on a dearer one.
- Output: send every test, build, server and long command to a log; print only `tail -n 15` of it, ending in `EXIT n`; read failures with `grep -m 20`. Gate on that EXIT line, never on a background job's code.
- Idle: never sit idle; look again within 4 minutes (the cache lapses at 5); wait with `timeout 230` loops.
- Tests: only the affected specs (files you touched), plus typecheck and lint on changed files. The full suite runs in CI on every push; never wait on or poll it: push and hand back with head shas.
- Budget: your task names the tier and step budget (T0 ~25; T1 ~90, +30 per extra task; T2 ~130, +40). At the budget, finish, push, hand back what remains.
- Machine: heavy agents follow the MACHINE BUDGET in your task message. Own worktree, DB prefix, ports and cache dir. Stop what you start by PID (never pkill) before you hand back.

## The rules

1. **Build what the artboard draws** for every part whose backing exists: layout, structure, copy, interaction. Never reshape the screen to fit the data you happen to have.
2. **Show only what is built.** A designed element whose backend or task is not built is not drawn: no do-nothing button, no placeholder row, no "coming soon". File the gap in `BACKEND_GAPS.md` (artboard, field); the task that builds the backing adds the element, as drawn. A built section with no data yet stays drawn, with its designed empty state. Not drawn means ONE element, and you report it so the lead can ledger it; you never remove, replace or simplify a designed section, tab, list or layout: if its backing is missing, HALT and name it. A *figure* with no writer is omitted, never invented, and the element around it ships. Same for claims: before rendering a line that says what the system does (a hold, a limit, a notification, an approval step), confirm the mechanism exists; if not, omit it, file the gap, say so in your report.
3. **Themes:** the ones `DECISIONS.md` lists (a project may be dark only). Colours from the token layer, never a literal. A prior design system reverse-engineered from the app is reference-only.
4. **Non-happy states** (loading, error, empty): the canvas draws few and you owe all three unless the ruling sheet says otherwise, using the shared state-view components. Report the condition that enters each; a state nothing can enter is decoration.
5. **Never fork a shared widget/component, and never edit one while a wave runs.** Screen-local components are yours; shared files (`<widget/component dir>`, `<data/model dir>`, `<theme/token dir>`, `<router dir>`) are not. If you need a prop, token, model field or repository change, write a SHARED-CHANGE REQUEST in your report (file, exact change, why), build everything else; a serial pass applies it between waves.
6. **Stay in scope:** your screens' files only; not the shared directories, the aggregate screenshot harness or another agent's screen. If you must go outside, HALT and report.
7. **No deferral comments** ("TODO", "for now", "out of scope"). A gap is a line for `BACKEND_GAPS.md` or in your report.
8. **Own worktree, own branch.** Never stash, `reset --hard`, `checkout -- .`, clean, rebase, amend or force-push; kill by PID, never pkill. To compare with a baseline: run the gates, record the number, change, run again. If you think you need a destructive git command, HALT and report. Never edit a gate, a test you did not write, or a baseline to make a check pass.

## Gates

Typecheck, lint, and the specs for files you touched (the project's real commands: `<typecheck>`, `<lint>`, `<specs>`). Record the FAIL lines before and after: the same FAIL lines as the base branch is a pass, a new one is yours to fix. A gate firing on code you did not write: leave it and note it.

## The artboard depicts one moment; your code path may serve several

Before deleting an element because the artboard omits it, ask what else this code path serves: a returning user drawn where a first-time user also arrives (keep "create an account"), a success drawn where pending, failed or rejected also render, example copy standing in for a field with more real values. Keep what a real state needs and say so. Rule 2 is the mirror: there the artboard shows what the system cannot back, so you omit it.

## Evidence

Reporting done because the code reads correctly is not acceptable.

1. Export and render with **your own cache dir and ports**. Before you open a picture, grep the bundle for `localhost:` and confirm only your ports appear.
2. Open the rendered images and look at them: one light and one dark pair per screen (a T2 pay screen, every drawn state). Open each artboard's render beside yours (and its markup for exact copy and structure) and compare element by element: header, sections, order, spacing, copy, controls.
3. State each element and whether your render matches; where it does not, say so plainly. A false "matches" costs a human the time to find it.

## Report (10 lines at most)

Element-by-element match; any HALT on a fact first; the condition entering each non-happy state; backend gaps filed; shared change requested (or why none); gate FAIL lines before and after; what you could not match, and why; head shas pushed; that your servers are stopped.
