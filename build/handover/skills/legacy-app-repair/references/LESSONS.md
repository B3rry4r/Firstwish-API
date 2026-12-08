<!-- CANONICAL COPY: legacy-app-repair/references/LESSONS.md.
     This file is duplicated verbatim into design-change-adoption so each
     .skill bundle stays self-contained. Edit the canonical copy and copy
     it across; never edit one alone. -->

# What eighteen months of shipped defects actually taught

Every law here was paid for. Each names the incident that produced it, because a
rule without its scar gets rationalised away by the next agent that finds it
inconvenient.

Sources: the WAWUAfrica post-mortem, a client's 2026-08 redesign
(75 screens, ~40 agents, two repos, one live deploy), and the product owner's
audits of the running app.

---

## I. The governing failure

**Prose cannot fail. A law that is not an exit code is not a law.**

That client's skills already said "a scope declaration is a stub", "green in
isolation is not green", "an unresolved stub is a HALT CONDITION". All correct.
All ignored, because the only thing enforcing them was a model 200k tokens into a
build that wanted to finish. When the harness was finally built, it found 31 open
items the pipeline had reported *done* over, plus a hardcoded mock chart shipping
in production.

Every other lesson is a corollary.

---

## II. Verification

### 1. Nothing may certify its own work

The 2026-08 redesign produced 188 screenshots and a per-screen "matches the
artboard, element by element" claim for each. **Every claim came from the agent
that had just written that screen.** The owner opened the app and found ten
defects in an hour.

- An auditor must have built **nothing** it audits.
- It gets the design, the render, and no stake in the outcome.
- Its output is findings, not fixes. Fixing is a separate pass.

### 2. Assert capability, never the absence of errors

The live gate asserted "no error view is present on any surface" and passed,
while a sign-up field was dead, transactions asked for no PIN, and a release build
could not reach the network at all.

*"Nothing crashed"* and *"the user can do the thing"* are different claims. Write
every assertion as a capability: **"a user can place a buy order and is asked for
their passcode"**, not "the orders screen renders".

### 3. The instrument must confess its blind spots

The screenshot harness reported **"75 screens, 0 unrenderable"** while the entire
buy/sell and funding journeys, a third of the product, the largest file in the
design canvas, were not in the denominator at all. They were modal sheets, not
routes, so the harness could not see them and did not say so.

Three separate instances of the same shape in one project:
- sheets absent from the count entirely
- four `extra:`-based routes captured as the app's own error card, reported as successes
- a mock adapter returning a plausible generic object for any shape it did not recognise

**A capture that renders an error state is not a capture. A number that omits what
it cannot reach is a lie.** Make unreachable states enumerate themselves with
reasons; a smaller honest number beats a flattering one.

### 4. Compare pictures with pictures

For the entire life of one project, "matches the artboard, element by element"
meant an agent looked at a screenshot of the app while **reading the design's
HTML source**. A picture on one side, code on the other, an opinion in between.
Nobody noticed, because the claim sounds like a comparison.

The canvas was HTML the whole time. It rendered in headless Chrome in under a
minute. The first artboard ever rendered showed each row as a card with a tinted
icon plate and a chevron, where the built screen had plain rows. Four waves of
careful source-reading had not surfaced it; one picture did.

**If the design is HTML, render it. Then open both images.** Where it genuinely
cannot be rendered, the screens in that area are reported *unverified*, never
"checked against the source".

Two traps make a half-render, which is worse than none because someone compares
against it and concludes the missing parts are fine:

- **Relative paths.** A canvas loads its design system and images relative to its
  own directory. Render from anywhere else and they all 404.
- **The design system may be a runtime, not a stylesheet**: walking the DOM at
  load time to turn custom elements into components. Extract one artboard's
  markup to render alone and you drop its bootstrap: every icon vanishes while
  the text still renders.

Render the original file, in place, unmodified, and isolate the target artboard
with injected CSS (`visibility`, not `display`, `display:none` collapses the
layout the runtime computed). And **look at the render before trusting it**: no
icons or no web fonts means it is broken. Fix it. Do not write the shortfall up
as a "known limitation", that only moves the error into the report.

### 5. Only a real backend proves the seam

Every screen was verified against a mock that answers whatever the calling code
asks. Twice it answered *plausibly wrong* for a shape it did not know, a
mislabelled row that every test passed over.

The live gate must: log in through the real UI (no minted tokens), assert values
that **exist only on the server** and that the mock provably cannot produce, and
screenshot every surface.

### 6. Release-on-device is its own environment

`android.permission.INTERNET` was declared only in the debug and profile manifests, Flutter's template default. Debug worked. **Every release APK ever produced was
denied every socket by the OS.** Two releases shipped that way.

29 tests, 188 screenshots, nine gates and a passing live gate all missed it,
because all of them run in debug or on web. Some defects exist only in the shipped
artifact.

### 7. Walk flows; never infer them

A ruling to move the suitability step was reported done. Half had landed (the old
wiring removed), half had not (the new wiring never added). It survived four waves
because everyone read the route table instead of following the path.

Done means: *"I walked signup → OTP → … → KYC and the actual order was X."*

---

## III. Work that nobody owns

Four times in one project a decision was correctly made, correctly recorded, and
simply did not happen, while every agent reported done and every gate stayed
green.

| what | why it stalled |
|---|---|
| move a step earlier in the flow | needed a router change; screen agents are fenced out of the router, so no pass owned *flow* |
| drop or park five screens | waves are organised around *building*; nothing owned *deletion* |
| replace polling with push | push landed, the polls stayed; nothing owned *removing what the new thing replaced* |
| enable a field once the backend supported it | marked "blocked on backend"; nothing owned *re-checking a cleared blocker* |

**Rules:**

1. **Every ruling names its executing pass at the moment it is made.** A ruling
   with no named pass is a wish.
2. **A blocked item names the fact that unblocks it**, phrased so a machine could
   check it, *"blocked until `signUp` accepts `phone`"*, never *"blocked on
   backend"*.
3. **Adding a thing owes removing what it replaces.** Same pass, same commit.

---

## IV. Parallel agents in one tree

1. **Never run `git stash`, `reset --hard`, or `checkout -- .`.** One agent
   stashed to check a gate baseline, captured 95 files of four other agents' work,
   and a failed pop discarded it. Recovered only via `git fsck`. To compare against
   a baseline: run the gates, record the number, change, run again.
2. **Work IS lost and spot-checks will not find it.** A theme toggle was reported
   built, was never in any commit, and a "nothing was lost" check missed it,
   because the check grepped for markers already known to exist. **Compare each
   agent's reported file list against the committed diff.**
3. **Fence shared files, and give the fence a release valve.** Forbidding edits
   without offering an alternative produces forks: one backend grew
   `S3PresignerService` in four modules and `AuthenticatedRequest` in twenty-five,
   each agent correctly obeying its fence and taking the only other option. The
   valve is a request queue drained by a serial pass.
4. **Each agent works in its own worktree and pushes its own branch; the lead
   merges by PR.** Commit early, a commit is what made a later accidental
   `git checkout` harmless. Never clean, rebase, amend, force-push or pkill
   either; kill by PID (removing a worktree once left 17 servers running).

---

## V. Truth in the product

### 1. A figure with no writer is a fake

Omit it, keep the element around it, file the gap. Never substitute a plausible
value. Observed: a hardcoded chart for one ticker while every other ticker was
live; a metric displayed on four surfaces whose only writer was the seed script.

### 2. This extends to claims, not just numbers

A screen promised *"changing it takes a 24-hour security hold"*. No such mechanism
existed. Another enforced a ₦500,000 daily limit the backend knew nothing about.

A wrong number is an error. **A guarantee nothing implements is a promise to a
customer that nobody discovers is empty until it is relied on.** Before rendering
any assertion about system behaviour, a hold, a limit, a notification, a
settlement window, confirm the mechanism exists.

### 3. The design is authoritative for design, not for facts

A canvas is authoritative for structure, layout, copy tone, flow and interaction.
It is **not** authoritative for money amounts, fees, rates, legal document sets,
statutory text or third-party branding. Where it asserts one of those and the
system disagrees, halt and ask, adopt neither side silently.

### 4. The artboard depicts one moment; the code path serves several

An artboard drew a returning user on a known device, so "Create an account" was
removed as undrawn, stranding every first-time user on a sign-in screen with no
exit. Another drew a successful transaction; the same screen must render pending
and failed.

**Before deleting an element the design omits, ask what else this code path
serves.**

### 5. A plausible justification is not a verified one

A screen shipped a circle where the design specified an oval, with a comment
defending it: *"reshaping risks the FittedBox-cover math"*. That is simply untrue.
It survived because it sounded technical enough that nobody checked.

Treat a confident-sounding rationale in a diff as a claim to verify, not a reason
to accept.

---

## VI. Composition defects

Every unit correct, the composition broken. These are invisible to unit tests by
construction.

- Sign-up created a local passcode; sign-in on a new device did not. So an
  authenticated user could exist with **no local credential**, and every control
  depending on one (transaction PIN, resume lock, cold-start lock, biometric
  enrolment) silently did nothing. Four reported bugs, one root cause.
- A resume lock hooked `paused → resumed`. **A cold start never fires that**, so
  the one case it was for, someone picking up an unlocked phone, was the case it
  missed.
- A client read an HTTP 200 and let the user proceed; the identity check's failure
  lived in a boolean inside the payload.

**Ask what state a feature depends on, and enumerate every path that fails to
establish it.**

---

## VII. Reporting

- Report what ran and what did not. "Phases 1–7 green" is not "the backend works".
- An unrun gate is recorded as **unrun**, never omitted. The moment it is omitted,
  its absence reads as a pass.
- "I could not verify this here, and why" is a valid and valuable result.
- Screenshots go **to the human**. Automated checks catch crashes and emptiness;
  only a person scrolling images catches wrongness. Every visual defect in the
  client redesign, tofu-box glyphs from a missing font, a double period, a
  screen rendering completely blank, hazard-stripe overflow on the order-confirm
  screen, was found by looking at a picture.
