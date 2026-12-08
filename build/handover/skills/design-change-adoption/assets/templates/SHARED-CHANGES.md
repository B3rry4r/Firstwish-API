# Shared-change queue

Screen agents may not edit shared directories (`<widgets/components>`,
`<data/models>`, `<theme/tokens>`, `<router>`) while a wave is running (brief
rule 5). They file requests here instead, and a **serial pre-step between
waves** applies them.

This exists because forbidding an agent to edit shared code without giving it a
legal alternative is what produces forks, see `references/queues.md` for the
incident this is built from.

There are **four queues** in this file, and they are not interchangeable. Each
has a different owner and a different trigger:

| queue | what lands here | who applies it |
|---|---|---|
| **Shared-change requests** | a prop, token, model field or repo method a screen agent needs but is fenced from adding itself | the serial pre-step, between waves |
| **Cross-screen follow-ups** | a change one screen's rebuild makes necessary in a screen *outside* the requesting agent's scope | the serial pre-step, or the owning screen's own later wave |
| **Removals pass** | a ruling that deletes or hides something, has no home in a wave, because waves are organised around building | one dedicated, serial pass |
| **Flow pass** | a ruling that changes the *route graph*, the order screens appear in, not their content | one dedicated, serial pass, fenced router access |

If your project's ruling touches the route graph, it goes in the flow-pass
table below, not the shared-change table, even though both eventually touch a
router file. The distinction is *why* the file changes, because that is what
determines which pass can safely make unrelated concurrent edits to it.

## Open requests

| # | from | file | change | status |
|---|---|---|---|---|
| S-1 | `<wave · screen>` | `<file path>` | `<the exact change needed, and why the requesting screen needs it, specific enough that the serial pass doesn't have to re-derive intent>` | open |

## Cross-screen follow-ups

Changes one screen's rebuild makes necessary in *another* screen's file. An
agent correctly refuses to reach outside its scope, so these land here instead
of being silently skipped.

| # | raised by | target | change | status |
|---|---|---|---|---|
| X-1 | `<screen>` | `<file outside the raising agent's scope>` | `<what needs to change there, and why this screen's change forces it>` | open |

## Removals pass: rulings that delete or hide, and have no home in a wave

A ruling that says "remove this" has nobody assigned to it inside a
build-oriented wave structure. Track every one here and run them as one
dedicated, serial pass, exactly like the shared-change queue.

| # | ruling | action | status |
|---|---|---|---|
| D-1 | `<ruling id from DECISIONS.md>` | `<the concrete deletion/hide, file(s), route(s), nav entries, and anything that must move with it rather than be lost, e.g. a data-wiring call site the old screen owned>` | awaiting pass |

**Before running this pass:** grep for every reference to what's being removed
first. A removal that leaves one dangling caller is worse than not removing,
it looks deleted and isn't.

## Flow pass: rulings that change the route graph, and have no owner

Same structural gap as the removals pass, wearing different clothes: waves are
per-screen and the router is fenced off from screen agents, so a ruling that
reorders the flow has nobody assigned to it either.

| # | ruling | required | status |
|---|---|---|---|
| F-1 | `<ruling id>` | `<every call site that currently hardcodes the old next-step, the new destination each should point to, and any state (e.g. "sign-in complete") that fires partway through the old order and must move with the step it was attached to, not silently vanish>` | awaiting pass |

**Half-landed is worse than not-started.** A flow change that removes the old
wiring but never attaches the new one leaves a screen reachable only through
whatever fallback path happens to still exist, invisible until a fresh user
walks the flow and gets stranded. Trace the *live* chain end to end after the
pass, not the route table; a route existing is not the same as a route being
reached.

## Harness follow-ups

Anything the redesign needs from your test/screenshot harness itself, a new
fixture variant, a new sub-state to capture, that no single screen agent owns.

| # | raised by | change | status |
|---|---|---|---|

## Corrections to the queue itself

If the build queue or ruling sheet was assembled by a fuzzy matcher (title
overlap, token overlap) rather than by hand, it will be wrong sometimes. Record
every correction here, it tells you how much to trust the queue going
forward, and it protects the agent that caught the error from looking like it
went off-script.

| # | the error | how it surfaced | fix |
|---|---|---|---|

## Removal candidates found mid-build

Dead code, unreachable routes, or duplicated screens an agent noticed while
working on something else. Not a ruling by itself, flag it, do not delete it,
and route it to the removals pass or a fresh D-row in `DECISIONS.md`.

| # | screen | finding |
|---|---|---|

## New screens discovered mid-build

Artboards with no app counterpart, found while building a neighbouring screen
rather than during the initial coverage pass. Add these to the build queue
directly if a standing ruling already covers the reason (e.g. "the canvas owns
flow structure" already licenses building a missing intermediate step); file a
fresh ruling row if it doesn't.

| # | artboard | screen | why it is separate |
|---|---|---|---|

## Applied

Once the serial pass actually executes a row above, move (or mirror) it here
with what was actually done, not what was planned. This is what makes "every
ruling names its pass" auditable rather than aspirational: an open row plus a
matching Applied row is proof of execution; an open row with nothing here after
several waves is the exact failure mode this file exists to catch.
After each wave, move closed rows to an archive file so the file agents read
stays small (task files that grew to 50-73k tokens were re-read on every step).

| # | change | what was actually done |
|---|---|---|

Record gate/test counts before → after each pass here too. A pass that doesn't
move the needle on the counts it should have moved is worth a second look.
