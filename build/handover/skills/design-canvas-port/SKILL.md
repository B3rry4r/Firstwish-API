---
name: "design-canvas-port"
description: Port a Claude Design handoff bundle (.dc.html canvases plus a _ds design system) into a real codebase, with the canvas as the authoritative source of visual truth and screenshot-based verification of every surface built. Use when a design bundle exported from claude.ai/design is the input, whether greenfield or into an existing app. Triggers on a directory containing .dc.html files, a _ds/ folder, or support.js.
---

# Design canvas port

A Claude Design handoff bundle is the visual contract. This skill turns it into
working surfaces in the target stack and proves each one matches by rendering
both and comparing them.

## The canvas is authoritative, the design system is the implementation

Two artifacts arrive together and they are not the same thing.

`_ds/<id>/` is the design system: `tokens/*.css`, `styles.css`, `_ds_bundle.js`,
`_ds_manifest.json`, and `_adherence.oxlintrc.json`. This becomes REAL CODE in
the repo, once, before any screen is built. Tokens become the stylesheet or
theme config. The bundle's components become target-stack components with the
same names and the same prop APIs.

`*.dc.html` are the canvases: composed screens made of design system components.
These are NEVER ported as code. They are the spec you build against and verify
against. Their internal structure is a prototyping artifact (inline styles,
absolute positioning, duplicated markup) and copying it produces unmaintainable
output.

Build order is therefore fixed: design system first, screens second. A screen
built before the tokens exist will hardcode values, and every later screen will
inherit the drift.

## Override the bundle's README

The bundle ships a `README.md` telling coding agents not to render the files or
take screenshots, because everything needed is in the source. That is wrong for
this workflow and the most common cause of ported screens that do not match.

Source gives declared values, not what the composition looks like: a collapsed
flex child, text wrapped to three lines, a component off its mark. Render and
compare. Always.

## Phase 0: Install the harness

Install `verification-harness` into the target repo before anything else, per its
own install block. It provides both the static gates every later phase is checked
against and `scripts/design/render_design.py`, the renderer Phase 5 depends on.

## Phase 1: Stand up the canvas

Do this before reading a single line of design markup. If the canvas cannot be
rendered, everything downstream is guesswork.

`.dc.html` is not HTML. It is a React runtime behind custom elements:
`<x-dc>`, `<helmet>`, and `<x-import component-from-global-scope="NS.Component">`.
`support.js` resolves those at runtime and fetches React 18.3.1 UMD, ReactDOM
and `@babel/standalone` from unpkg.com; they are not bundled. Four failure
modes, all of which produce a blank or wrong-looking page, not an error:

- **file:// never works.** Every `<x-import>` stays unresolved, `window.React`
  is undefined, body height is 0.
- **No egress to unpkg.com**: the runtime never loads and nothing mounts.
- **No egress to fonts.googleapis.com and fonts.gstatic.com**: every comp
  silently falls back to Arial. The page renders, looks plausible, and is
  worthless as a visual reference.
- **Waiting on the wrong signal**: there is no ready event. `load` and
  `networkidle` both fire before React mounts.

The renderer is owned by `verification-harness` (Phase 0). Do not write another.
`$S` below is your own scratch folder (your brief names it; one per agent, outside the repo).

```bash
python3 scripts/design/render_design.py --list > $S/artboards.txt; wc -l < $S/artboards.txt   # count only
python3 scripts/design/render_design.py --label "<label>"           # render the ids the task names
```

Render only the ids your task names. The renderer renders each canvas in place
(relative `_ds/` paths only resolve there), polls until zero `<x-import>`
elements remain, awaits `document.fonts.ready`, asserts the real webfonts
loaded, and screenshots each artboard at its own drawn width. Output lands in
`build/design_shots/`.

It exits non-zero when a render cannot be trusted, naming the artboards not
rendered. Do not proceed past a non-zero exit. If egress is blocked, say so and
stop; vendoring the three unpkg libraries and patching `support.js` edits the
bundle, so do it only with the user's approval.

Add to the report: the section list. `data-screen-label` values are the
designer's names for each screen and state, and the unit of work from here on.

## Phase 2: Extract truth

Read, in this order:

1. `_ds/<id>/readme.md`: the design system's own rules. Ornament budgets, weight
   restrictions, scope rules, status vocabulary. These are constraints on your
   output, not background reading.
2. `_ds/<id>/tokens/*.css`: the complete token set. Every value you will need.
3. `_ds/<id>/_ds_manifest.json`: the component inventory and prop APIs.
4. `_ds/<id>/_adherence.oxlintrc.json`: the lint rules the system enforces on
   itself. Port these into the target repo's lint config. They are the cheapest
   drift detection available.
5. The canvas HTML, in full, per the bundle README's one correct instruction.

Then produce a **surface inventory** before writing code: every
`data-screen-label`, the components it uses, the states it shows, and the
breakpoint it was drawn at. Show it as a short visual board (one tile per
screen: label, state, status), not paragraphs, and confirm it with the user,
quoting the owner's own words for each scope line. A phrase that can be read two
ways is the one thing worth asking: "other parts of the site should not show"
was once read as also hiding the landing page. Scope disagreements are cheap now
and expensive after three screens are built.

## Phase 3: Port the design system

Tokens become the target stack's theming layer: CSS custom properties as-is,
or Tailwind theme config, or whatever the repo already uses. Never both, and
never a parallel set of hardcoded values alongside them.

Each component in `_ds_manifest.json` becomes one component in the target stack
with the same name and the same prop names. The `.prompt.md` and `.d.ts` files
that ship alongside each component carry the design intent and the exact API;
read both before implementing.

Do not improve the API while porting. If a prop looks wrong, raise it; do not
silently rename it: the canvas calls these components by name, and every
divergence breaks the mapping Phase 5 depends on.

Gate: the design system must render its own component showcase in the target
stack before any screen is built. A component that cannot be rendered in
isolation and screenshotted is not done.

## Phase 4: Build screens

Build one `data-screen-label` at a time, rendering and comparing each before the next. An agent's bundle is 2 to 5 screens of one area that share design-system parts (one brief, one branch, one verifier); never batch across areas.

**Draw what is built.** Build every state of what you build: loading, empty,
error and each status variant are their own screens in the canvas and their own
implementations in the code, and a built section keeps its designed empty
state. A canvas element whose task is not built is not shown (no do-nothing
button, no placeholder row); it is reported blocked with its task id. This applies to ONE element (a control, a field, a figure), is recorded by the lead in the ledger (`design-changes.json`, kind `undrawn`) with the task that restores it, and never to a section, tab, list, layout or screen: those stay as designed, in their designed empty state, and the missing backing is a task (design-lock).

Use real component composition. A layout the design system cannot express is a
finding to report, not a licence to inline a style.

Hardcoded content in the canvas is placeholder. Bracketed text (`[PLACEHOLDER]`,
`[LEAD TIME]`) is unresolved content and must surface as a real prop or CMS
field, never as a literal shipped to production. Stock photography URLs are
placeholders. Names and counts in the canvas are illustrative, and so is every
figure it draws (a fee, a price, a limit, legal text): read it from config or
ask the owner. A figure you must hardcode is marked PROVISIONAL with an owner
and listed in your hand-back.

## Phase 5: Visual verification

This is the phase that is skipped, and skipping it is why ported screens do not
match.

For each surface:

1. Render the canvas artboard: `python3 scripts/design/render_design.py --label "<label>"`.
2. Render and screenshot the built surface at the same viewport and device
   scale factor, in the same state.
3. Compare them side by side, as images. Not by reading the code you just wrote.
   Make one composite PNG per screen (artboard left, built right), open it
   once, write the verdict row, never reopen it: images are re-read on every
   later step.
4. Record the differences and fix them, or state why a difference is correct.

A difference is acceptable only when it is a deliberate improvement you can name
and justify: the canvas has a real bug, the target platform has a different
convention, an accessibility requirement overrides it. "Close enough" is not a
justification. Neither is "the tokens are the same so it must match."

Pictures: one light/dark pair per screen at its drawn width (T2 pay screens:
every drawn state). Add a second breakpoint only where the canvas draws one for
that screen: a surface that matches at 1440 and breaks at 390 has not been
verified.

**An Expo / React Native target** is photographed from its web export
(`expo export --platform web`) at 390 px, beside the artboard. Export with your
own bundler cache (`TMPDIR=<scratch>/tmp`; a shared cache once baked another
agent's ports into a bundle), then grep the bundle for `localhost:` and confirm
only your own ports appear before the first picture. Native-only behaviour
(permissions, safe area, keyboard, release build) is NOT RUN.

**A separate agent verifies every T1 or T2 bundle; the builder never does;
T0 gets the lead's diff read.** (A payment page merged without a verifier ran
13 px past every phone screen for about 2 days.) The builder's hand-back lists
its claims one per line, each testable. The verifier tests them ("test, do not
trust"), compares with the base branch (a defect also there is pre-existing,
reported apart), runs only the affected specs, and returns a verdict: `merge`
when nothing is medium or worse, else `fix`. Rounds follow the severity rule in
the tiers section; a re-check covers the named finding ids only.

## Tiers, cost and machine (put at the head of every agent's brief)

Run the fleet per build-orchestration's tiers; the tier is set when the task is cut and is the brief's first line.
- **T0 lean** (copy, tokens, config, generated files): one run, ~25 steps, affected tests and typecheck, no verifier agent (the lead reads the diff), no rounds.
- **T1 plain** (screens with no money or identity, sweeps): one builder per bundle of 2 to 5 screens of one area, ~90 steps (+30 per extra screen); lean verifier ~35 (+10); one light/dark picture pair per screen.
- **T2 money and identity** (pay screens, auth, KYC): builder ~130 (+40); full verifier ~90 (+20) with the money attacks, every drawn state of a pay screen, a local stack. Never mix T0 upward.
- **Checks**: only the affected tests, typecheck and lint on changed files, to a log that prints `tail -n 15` ending in `EXIT n`, gated on that line. The full suite runs in CI on every push; agents never wait on or poll it: push, hand back with head shas; the lead (or a no-model watcher script) reads the run once and sends the agent back only if red. On a local job never sit idle: look again within 4 minutes (the cache lapses at 5).
- **Rounds**: blocker, high and medium get a round; low goes to a sweep list. At most 2, then the lead rules (accept with a sweep row) or re-cuts; a fix of 30 lines or fewer closing named findings may be accepted on the lead's diff read. **Batches**: merge at 6 checked tasks or 6 hours, money first, one PR at a time.
- **Briefs** come from templates, 25 lines or fewer, no rule text or history; hand-backs: builder 10 lines, verifier 20 (severities, not full reports). The owner is asked in six cases only: a money figure the sources do not give; a legal, licence or brand word; a key, account or live number only the owner holds; a destructive change to real money or data; ledger and provider disagreeing; changing a rule the owner made. Every other default is recorded "Default (lead), owner may override" and listed, never asked.
- The dispatcher sets the cheaper model (Sonnet) on every spawn, writes no task code, and stops hand-editing boards, polling CI and reading full verifier reports. Own worktree, ports and cache dir per agent; stop what you start by PID; never `pkill`, `killall` or `pgrep -f`.

### Machine budget (before you start agents, servers or builds on a shared machine)

- Measure first (`nproc`, `free -g`, `df -h` on the work and temp folders) and put the figures in every brief.
- Heavy agents (servers, suites, builds, exports): at most min(CPUs + 1, available GB / 2.5), rounded down, measured at the start (WMT: 4 CPUs and 15 GB held 3 to 6; 9 caused out-of-memory kills). Text-only agents do not count.
- Start a heavy job only when `free -g` shows at least 5 GB available; otherwise look again within 4 minutes. "Memory cgroup out of memory", a jest worker SIGKILL or a silent server death is memory, not code: wait, rerun.
- Check free disk before builds and exports; delete large outputs and stale worktrees when done. Run full suites in CI, not on the shared machine, wherever the repo allows.
- Housekeeping is the dispatcher's job, not only each agent's: after every merge, at least every few hours, and at once when free disk is under about 20% or 5 GB, or available memory under 5 GB. It is `df -h`, `free -g` and a process list; `git worktree remove` then `git worktree prune`, plus the scratch folders, for merged or abandoned tasks; deleting large leftovers (build outputs, videos, old logs); stopping orphan servers by PID once no running agent owns them.
- Never delete a folder a running agent uses, or evidence an open task still cites. While disk or memory is under the line, launch no new heavy agent.
- WMT example: 108 finished-task folders cleared, free disk 3.9 GB to 9.5 GB, 12 agents running.

## Hand the canvas to design-lock when the port is done

A port ends with the design pinned, or the next task can undo it. When the last surface is verified: write the canvas
bundle's location and version to `.pipeline-ui/design-ref.json`, commit the rendered artboards as the baseline, install
`design-lock`'s gates in the merge check and CI, and start the ledger (`design-changes.json`) with every divergence the
owner accepted, in the owner's words. From then on a later task (wiring, a fix, a sweep) that removes or reshapes a ported
surface fails a gate. (Observed elsewhere: a ported home screen replaced by a list during "wire it to the server", passed
by every check, live for three weeks.) Verifiers compare three ways: canvas, base, branch.

## Reporting

Report per surface: built or blocked. A blocked surface or element names the
specific thing and the task id that builds it; "partial" is not a state, because
a part that is not built is not drawn (one element, ledgered; never a section or screen). Report every canvas element you could not
reproduce and why, every placeholder still unresolved, every PROVISIONAL figure
with its owner, every divergence from the canvas with its justification, and
everything that was NOT run.

Never report a surface as done on the strength of the code alone. Done means the
screenshots were compared and a separate agent returned `merge` (T0: the lead read the diff).

## Never

- Never port canvas markup structure into production components.
- Never build screens before the design system exists in the repo.
- Never hardcode a value that exists as a token.
- Never ship bracketed placeholder text.
- Never claim visual verification without having captured and compared both
  screenshots.
- Never edit files inside the handoff bundle without the user's approval.
