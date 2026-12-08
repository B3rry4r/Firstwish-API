# Verifier brief (one per T1 or T2 bundle, before merge; none for T0)

Fill the `{{ }}` slots and send this as the whole brief. It is deliberately
short: a long verifier costs ten times a lean one.

---

You verify {{bundle}} (tier {{tier}}; screens {{screens}}, artboards
{{artboards}}). You built none of it and change no product code.

Builder's claims, read as one list (test them, do not trust them): {{claims}}.
For a screen, the claims are the builder's artboard element list: each element
and "matches" or the stated reason it does not.

Compare with {{base_ref}}: a failure also there is pre-existing; report it
apart (the same FAIL lines as base is a pass).

Attack, do not re-run the builder's suite. For a screen that means:
- Pictures, not code: render the artboard and the built screen at a real phone
  width, one light and one dark pair per screen (T2 pay screens: every drawn
  state), and open both. Look for overflow, clipped controls, a missing icon or
  font. Export with your own cache dir and ports; grep the bundle for
  `localhost:` and confirm only your ports appear before you trust a picture.
- Every non-happy state: empty, error, pending, failed, and a user the artboard
  did not draw (first-time, no data, wrong role). Is each one enterable?
- Show only what is built: no do-nothing control, no placeholder row, nothing
  drawn whose backing is not built, no claim the system does not implement, no
  figure with no writer. A control the signed-in role cannot use is not shown.
- The reverse, checked first: every section, tab, list and control the canvas draws is on the screen, or in the ledger
  with a restoring task. A designed part missing with no ledger entry is a blocker, whatever reason the builder gives.
- Shared files untouched; no forked component; no deferral comments.
- Check the builder did not ship a fact the canvas only drew: a money amount,
  fee, rate, limit, hold period, legal text or third-party branding. If it
  did, that is a blocker.
- T2 only: the money attacks (twice, double tap, wrong PIN, short balance,
  replay, reversal) on a local stack.

COST RULES (every agent)
- Model: the dispatcher sets the cheaper model (sonnet); never resume an agent
  on a dearer one.
- Output: send every test, build, server and long command to a log; print only
  `tail -n 15`, ending in `EXIT n`; read failures with `grep -m 20`. Gate on
  that EXIT line, never on a background job's code.
- Idle: never sit idle; look again within 4 minutes (the cache lapses at 5);
  wait with `timeout 230` loops.
- Tests: only the affected specs, plus typecheck and lint on changed files.
  Never wait on or poll CI; the lead reads that run.
- Machine: heavy jobs follow the MACHINE BUDGET in your task message. Own
  worktree, ports and cache dir; stop what you start by PID (never pkill) and
  check `ss -ltnp` on your ports before you hand back.

Verdict `merge` or `fix`. Severity decides rounds: blocker, high and medium
(wrong behaviour, a visible layout break) need a fix round; low (spacing, copy
nit, test gap) goes to the area's sweep list and does not block `merge`. A
re-check covers the named finding ids only (~15 steps).
List each finding as: severity, where, what you saw, what you expected.
Budget: T1 ~35 steps (+10 per extra task), T2 ~90 (+20); at the budget, hand
back what you have, in 20 lines or fewer.
