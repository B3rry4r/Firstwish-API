# Failure classes from the WAWUAfrica build (A to L)

Every item is a bug the product owner found, not the pipeline: each class is a
gate the pipeline did not have. Per-side green was actively misleading, cited
as proof of doneness (the contract suite was green while every file upload was
broken, and while paying for a subscription did not make you a creator). Three
defects were documented in code comments as "out of scope" by the agent that
made them, and shipped anyway: prose is not a resolution.

| Class | What shipped | Gate owed |
|---|---|---|
| A. Sold but not built | Communities could not be created (no POST route); private communities were a dead end (`pending` never became `joined`); both were on the pricing cards | Every entitlement in pricing or spec maps to a reachable, tested code path |
| B. Written by one role, read by another | Buyers never saw a creator's DM price (written, never selected by the public-profile read; client hardcoded `false`/`0`); KYC submit changed no other screen | Trace each field writer to store to every reader; a field with no reader, or a hardcoded reader, is a defect |
| C. States with no entry or no exit | Paying never set `accountType = 'creator'`, so every creator guard returned 403; paying stamped `kycStatus: 'pending'` for a review nobody started | Enumerate state machines; test each purchase through the gate it unlocks, not just that a row was written |
| D. Third-party integration | Every upload returned 400 (SDK default checksum signed into the presigned URL; no storage tests); the MIME allowlist was advisory (presigner dropped ContentType); bucket had no CORS | Assert the artifact handed to the third party (the signed URL, the payload); attack each security control |
| E. Metrics with no provenance | A score shown on 4 surfaces, expanded once in a code comment, written only by two seed upserts | Each displayed metric: a writer on a real event path, a definition in the docs, a user-facing explanation |
| F. Forks and duplicated truth | A second `ErrorState` (a 403 read as "check your connection"); a second `ApiError` class (silent `instanceof` miss); two KYC label tables that disagreed | Mechanical duplicate-symbol and duplicate-component detection |
| G. Interaction states | 103 of 114 buttons had no hover state, no `cursor: pointer` anywhere; a global `a:hover` turned destructive links purple, and the first fix killed every deliberate text hover | Enumerate states per control type and measure them in a browser; CSS cascade questions are empirical |
| H. Layout at real widths | `auto-fit` collapsed empty tracks and stretched one card full width; reported 5 times | Render each route at real viewports (1280 as the honest worst case) and measure boxes |
| I. Copy rules | The banned word "free" came back in 5 places in code written later the same session; a wallet icon in a product spec'd as "no wallet" | Product invariants (banned words, currency, credits as a count) as an executable check |
| J. Test-suite health | 13 tests red for a long time and two agents worked around them (one was a real bug); a teardown never returned a claimed slot, so `slotsUsed` ratcheted +1 per run | A red or flaky suite halts the pipeline; fixture ownership per spec |
| K. Naming collisions | "Verification" meant two systems (KYC earning gate vs trust-badge ladder); the screen so titled never read KYC | Collision audit over domain vocabulary |
| L. Version idiom and wire shape | Next 15 `use(params)` written into a Next 14 app; a list typed `{items}` that the interceptor unwraps to a bare array; Postgres inferred `integer` for a float weight | Pin the framework major's idiom; generate client types from the server contract |

What the class list says about gates: "contract tests pass" was green through
A, B, C and D; nothing treated scope declarations, field-level flow, interaction
states, product invariants or a red suite as a halt; and the end-to-end
browser check was specified and never run when a browser was available.
