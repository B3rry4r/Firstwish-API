# The four queues, and why a ruling needs one

Source incident: a real 2026-08 mobile redesign, 75 screens, ~40 agents, one
live deploy. Four times in that project a decision was **correctly made,
correctly recorded, and simply did not happen**, while every individual agent
reported done and every gate stayed green.

| # | what | why it stalled |
|---|---|---|
| 1 | move a step earlier in the flow | needed a router change; screen agents are fenced out of the router, so no pass owned *flow* |
| 2 | drop or park five screens | waves are organised around *building*; nothing owned *deletion* |
| 3 | replace polling with a push channel | push landed, the polling stayed; nothing owned *removing what the new thing replaced* |
| 4 | enable a field once a backend blocker cleared | marked "blocked on backend"; nothing owned *re-checking a cleared blocker*, found by a user, not the pipeline |

Each is a different shape of the same hole: **a task with no pass that owns it
is a task that does not happen**, and its absence is invisible because everyone
working on something else is legitimately finished. This is why the skill
mandates four named queues instead of one open-ended "todo list", an
undifferentiated backlog reproduces exactly this failure, because nothing
about it forces the question "who runs this, and when."

## Why waves alone don't cover it

A screen wave is a set of file-disjoint agents, each owning one screen, running
concurrently. That structure is correct for *building*, it is what lets many
screens progress without agents clobbering each other (cap the agents that
render or export by the machine budget in SKILL.md step 9, min(CPUs + 1,
available GB / 2.5) measured at the start; too many at once gave
out-of-memory kills; the rest queue). But it has
a blind spot by construction: **anything that isn't "build one screen" has no
natural owner inside it.**

Four kinds of work fall outside that shape:

1. **A shared-file change** a screen needs but is fenced from making itself
   (concurrent agents editing the same widget/model/token file silently
   clobber one another, see the fork incident below).
2. **A change one screen's rebuild forces in a screen outside the requesting
   agent's own scope** (cross-screen).
3. **A deletion or hide**: waves build, they don't remove.
4. **A route-graph change**: the router is deliberately fenced off from every
   screen agent (rule 5/6 of the screen-agent brief), so nothing inside a wave
   can execute it even if it wanted to.

Each gets its own queue, and each queue has a stated *executor*, not "an
agent, eventually," but a specific serial pass with a defined trigger.

## Queue 1: Shared-change requests

**Trigger:** a screen agent needs a prop, token, model field or repository
method it is fenced from adding.

**Executor:** a serial pre-step run between waves, before the next wave
dispatches. One agent (or the coordinator) applies every open request in one
pass, then the blocked screens are re-dispatched to finish.

**Why serial, not "whoever gets there first":** forbidding an agent to edit
shared code without offering an alternative produces forks. In the source
project's sibling backend, this exact gap, no queue, no serial step, produced
one service class re-implemented in four different modules and one
request-context wrapper duplicated across twenty-five, because every agent
correctly followed its fence and correctly concluded a local copy was the only
option left. A queue with a serial executor is the release valve that makes
"never fork, never edit shared files mid-wave" survivable instead of
self-defeating. (Two agents adding a prop to the same shared component in one
wave silently clobber each other and the loser's work looks never done; a local
copy compiles, passes review and forks the truth.)

**What a good entry looks like:** the file, the *exact* change (not "add
support for X", the actual prop name, the actual field, the actual method
signature if you can state it), and *why*, specific enough that whoever runs
the serial pass doesn't have to re-derive the requesting agent's intent from
the screen's code.

## Queue 2: Cross-screen follow-ups

**Trigger:** rebuilding screen A reveals that screen B, outside A's own
scope, now needs a matching change (a shared step-counter's numbering shifts,
a route another screen hardcodes needs to point somewhere new).

**Executor:** either the serial pre-step (if it's small and mechanical) or B's
own later wave slot, whichever the coordinator judges will land it soonest
without a second uncoordinated pass touching the same file.

**Why this is its own queue and not folded into shared-change:** the trigger is
different in kind. Shared-change is "I need a capability the shared layer
doesn't have." Cross-screen is "my correct change makes your screen wrong, and
you don't know that yet." Conflating them loses the information a future
audit needs, a cross-screen row is evidence of *coupling* between two
screens' contracts, which is worth knowing even after both are fixed.

## Queue 3: Removals pass

**Trigger:** any ruling that says drop, hide, or park a screen, control, or
whole feature line.

**Executor:** one dedicated pass, run serially, exactly like the shared-change
queue, never folded into an individual screen's wave.

**Why waves can't do this safely:** a removal usually touches routes, nav
entries, or call sites that several *other* screens reference. Done inside a
wave by an agent scoped to one screen, it is either a scope violation (the
agent reaches outside its own files) or a half-removal (the agent deletes only
its own screen's piece and leaves a dangling route or an orphaned call site
elsewhere). Neither is acceptable, and a single serial pass that greps for
every reference before deleting anything is the only shape that avoids both.

**Mechanical check before running it:** grep the whole tree for every
reference to what's being removed. A ruling that says "drop screen X, but its
one useful side effect (e.g. a piece of data-wiring only X performed) must
survive" needs that side effect explicitly relocated in the *same* pass, not
left to be rediscovered later. One real removal moved a screen's `finalize`
wiring into the screen that inherited its role, in the same commit as the
deletion, that's the standard to hit.

## Queue 4: Flow pass

**Trigger:** any ruling that reorders, inserts, or removes a step in the
user's path through the app, as opposed to changing what one step looks like.

**Executor:** one dedicated pass with router access, run serially.

**Why the router is fenced from screen agents in the first place:** two
screens editing route wiring concurrently is exactly the shared-file collision
problem, except worse, because the router is the one file where a silent
overwrite doesn't just lose an agent's work, it can strand a live user
mid-flow with no visible cause. Fencing it entirely and giving flow changes
their own serial pass removes the temptation to make a "quick" router edit
inside a screen's own wave.

**The half-landed trap, specifically:** a flow ruling is easy to half-execute
because *removing* the old wiring and *adding* the new wiring are two separate
edits, and it's possible to do only the first and report done, the screen
that used to be reachable becomes unreachable, and nothing crashes, because
some *other* fallback path still reaches it eventually (a gate, a
resume-check, a stale link). The pipeline reports green because nothing
errors. A human walking the actual flow, new user, first run, no shortcuts,
is the only thing that catches it. This is why the screen-agent brief and the
live gate both insist on **walking the flow, never inferring it from the route
table.** A route existing is not the same as a route being reached in the
order the ruling specified.

## The rule that ties all four together

**Every ruling names its executing pass at the moment it is made.** Not
"eventually," not "someone should." One of: a specific screen wave, the
removals pass, the flow pass, or the shared-change serial pass. A ruling with
no named pass is not a ruling, it is a wish, and it will be reported done by
every agent who correctly finishes their own unrelated work while it quietly
never happens.

A secondary rule closes the fourth incident above: **a blocked item names the
fact that unblocks it**, phrased so a machine (or a later agent) could check
it, "blocked until `signUp` accepts a `phone` field," never "blocked on
backend." "Blocked on backend" is a dead end once the backend ships, because
nothing re-checks it. A named, checkable condition is a thing a later pass can
grep for.

## Rounds, verifiers and severity

Every T1 and T2 bundle has a separate verifier before merge
(`assets/templates/VERIFIER-BRIEF.md`: lean for T1, full for T2); T0 gets the
lead's diff read; `qa-audit` is the final sweep, not the only check. A payment
page merged without a verifier ran 13 px past every phone for two days;
independent verifiers caught two blockers that a green suite had passed.
Severity decides rounds: blocker, high and medium (wrong behaviour, a visible
layout break) get a round; low (spacing, a copy nit, a test gap) goes to the
area's sweep list. At most 2 rounds, then the lead rules or re-cuts. Verdict
`merge` when nothing is medium or worse. Each screen agent works in its own
detached worktree and pushes its own branch; the lead merges by batch PR (a
comment with the gate comparison) and watches the deploy to success. The fence and the queues stay,
because they still stop forks and half-landed rulings.
