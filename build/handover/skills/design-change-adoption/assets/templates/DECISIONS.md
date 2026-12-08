# Redesign: authority and rulings

This file is the reason a design adoption goes wrong, and the reason this one
should not.

Left unsaid, a model applies its correct default, **don't break the working
thing**, to a case where the opposite is wanted. Nothing in a screen diff or a
ticket says which side yields when the new design and the shipped app disagree.
So this file says it, first and explicitly, before any screen work begins.

---

## Authority declaration

**The canvas at `<path to committed canvas directory>` is authoritative for the
UI.**

Consequences, which are rules and not preferences:

1. A screen is built as designed. It is **never** reshaped to fit what the API
   currently returns.
2. Where the design needs data the backend does not serve, that is a **backend
   change request**, written to `<path to BACKEND_GAPS.md equivalent>` with the
   artboard id and field that require it. It is never resolved by changing the
   design.
3. "The endpoint doesn't return that field" is not a reason to reshape the
   screen. It is a ticket. A part of a screen whose backing is not built is
   **not drawn**: no do-nothing button, no placeholder row. The task that
   builds the backing adds the element, as drawn. A built section with no data
   yet stays drawn, with its designed empty state. "Not drawn" is one element
   (a control, a field, a figure), written by the lead into the ledger
   (`design-changes.json`, `undrawn`) with the task that restores it. A
   section, tab, list, layout or screen is never removed for lack of backing.
4. An agent that believes the design is wrong **halts and says so**. It does not
   exercise judgement about the design on its own authority.

The one thing that outranks the canvas is a ruling in this file.

## Where rulings live

One repo holds this file. Every other repo's `CLAUDE.md` names it and says: a
ruling here outranks a code comment, a README line and any older pipeline note.
A session that touches two repos starts with both attached. Task records live
in a separate small file per round, and closed rows of the Applied table move
to an archive, so the file agents read stays short.

---

## The limit of "the design wins": read this before rule 1 above misleads you

A canvas is authoritative for **structure, layout, copy tone, flow and
interaction.** It is **not** authoritative for:

- money amounts, fees, rates
- statutory or legal text, and the count/set of legal documents
- hold periods, limits, notification guarantees, any claim about what the
  system *does*
- third-party branding

Where the canvas asserts one of these and the running system disagrees, an
agent **halts and asks.** It adopts neither the canvas's number nor the
system's silently, both are equally wrong ways to resolve a factual question
with a design tool. (One real redesign shipped a canvas whose drawn fee was
roughly a quarter of what the licensed broker actually charged. Adopting the
drawn figure would have been a pricing statement to a customer, not a layout
choice.)

If you need one sentence for this, it is the one a product owner used to
correct a vaguer version of this same rule:

> "Take the new design. Do not lose anything that works. Where the canvas
> asserts a fact the system does not have, a fee, a rate, a hold period, a
> document count, a guarantee, the system wins and the gap gets written down."

---

## Source of truth

| artifact | role |
|---|---|
| `<canvas dir>/*.dc.html` (or equivalent export) | the design. **Committed to the repo** so it cannot silently go stale the way a hand-transcribed spec does when the canvas grows underneath it. The authoritative spec. |
| `<canvas-inventory.json>` | machine inventory built by `canvas_inventory.py`: per-artboard id, title, copy, structure hash. Regenerate after every canvas update, never hand-edit. |
| `<coverage.json>` | output of `coverage.py`: every app screen mapped against candidate artboards, both directions. |
| `RULINGS.md` | the human decisions on every screen with no clear artboard, built by `build_rulings.py`. |
| `BACKEND_GAPS.md` | design needs the system cannot serve yet, named artboard, named field, what shipped instead. |
| this file | authority + rulings that outrank everything above |

If a prior design system, admin dashboard, or component library exists in the
repo and was **reverse-engineered from this same app** rather than being the
original source, name it here and rule it out of scope explicitly, reading
tokens or structure back out of a derivative pulls decisions made for a
*different surface* (e.g. a desktop admin panel) into this one. State plainly
which file remains the source of truth for tokens/palette until the new canvas
actually supersedes it.

Regenerate the inventory after any canvas update:

```bash
python3 assets/scripts/canvas_inventory.py <canvas-dir> --out <canvas-inventory.json>
```

---

## What the diff actually shows

Fill this in from `canvas_diff.py` (old canvas → new canvas) if a prior canvas
exists, or from a first-pass `coverage.py` run if this is the first canvas ever
committed. Record it before any screen work, because it sets the shape of the
whole effort:

- old canvas: **N** screens. new canvas: **M** screens.
- best content overlap between any matched pair, and the median, a low number
  here means this is a wholesale rewrite, not an incremental edit, and "only
  touch what changed" does not apply.
- app screens vs. designed artboards, **this gap is the entire risk of the
  adoption**, and no screen work starts before the ruling sheet below is
  complete.

Features present in the app (or a prior canvas) and **absent by name** from the
new canvas:

| feature | old mentions | new mentions |
|---|---|---|
| `<feature>` | `<count>` | `<count>` |

**Absence from the canvas is never evidence of removal.** Each row above is a
ruling, not a deletion.

---

## Rulings

Every ruling in this section follows the same shape. Copy it per decision:

```
### R-<n>: <one-line summary of what was decided>
*Ruled by <who>, <date>.*

**Words:** <the ruler's exact words>
**Covers / does not cover:** <what the words apply to, and what they leave alone>

<the decision>

A phrase that reads two ways is asked, not chosen. (One owner's "other parts of
the site should not show" was read as also hiding the landing page.)

**Executing pass:** <screen wave | removals pass | flow pass | shared-change
pass>, a ruling with no named pass is a wish, not a ruling. See
`references/queues.md`.
```

Two worked examples, kept to show the shape (delete once your own rulings
replace them):

### R-1: Undesigned screens: no default, rule each one
*Ruled by the product owner, on adoption kickoff.*

There is **no blanket policy** for app screens with no matching artboard. Every
one is listed with evidence in `RULINGS.md` and ruled individually before any
work on it starts. An agent may not infer keep, restyle or cut.

**Executing pass:** the ruling sheet itself gates every screen wave; no wave
starts until this list is empty.

### R-2: Backend yields to the UI, by addition
*Ruled by the product owner, on adoption kickoff.*

Per the authority declaration above: screens are built as designed and backend
shortfalls are filed as gaps. Backend changes are **not** made in the same pass
as the screen work, they are a separate, separately reviewed body of work. On a
live system the backend yields by addition only: new tables, nullable columns,
new routes. Nothing a live client calls is renamed, retyped or widened; a
removal is its own task, after two weeks with no calls. Surfaces not yet
adopted (a web app, a dashboard) keep working as built until the owner says
they follow.

**Executing pass:** screen waves build the UI; a separate backend workstream
consumes `BACKEND_GAPS.md`.

---

## Rulings still open

A table, not prose, so the count of what remains undecided is visible at a
glance and doesn't hide inside a wall of paragraphs. Group related screens into
one decision rather than listing 30 rows for what is really 6 real questions.
For the owner, show it as a one-page board (the count open, one-word answers,
short labels).

| # | decision | screens affected |
|---|---|---|
| D-1 | `<the actual question, stated so a non-technical reader can rule on it>` | `<n>` |

None of the rows above may be resolved by an agent.

---

## Open items raised during the build

Small rulings surfaced by screen agents while doing other work. Batch them
rather than interrupting for each one; none should block its own screen from
finishing everything else.

| # | raised by | question | recommendation |
|---|---|---|---|
| B-1 | `<screen/artboard>` | `<what the agent found>` | `<what it suggests, and why>` |

---

## The recurring structural defect: work that nobody owns

Read `references/queues.md` and the LESSONS.md `§ III` it's built from before
running a second wave. The short version: a ruling recorded here is not the
same thing as a ruling *executed*. Every row above must carry an executing
pass, or it joins the pile of correct decisions that simply didn't happen.
