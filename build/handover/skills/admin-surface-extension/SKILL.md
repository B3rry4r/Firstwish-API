---
name: "admin-surface-extension"
description: Extend a LIVE backend with an admin surface for a newly built dashboard UI, without breaking the shipped mobile/web app that backend already serves. Use this skill whenever the user wants to add admin endpoints to an existing production backend, wire a new admin dashboard to a live API, reconcile dashboard/app feature drift (dashboard screens with no app basis, or app features with no dashboard coverage), or build an admin layer for a sub-app whose user auth lives on a unified SSO/identity backend. Trigger on phrases like "admin endpoints were never written", "wire the dashboard without breaking the app", "admin panel for a live backend", "brownfield admin build", or "the app moved past the dashboard". Do NOT use for greenfield backend generation; use contract-driven-backend for that. Do NOT freestyle-edit a live backend from full-app context.
---

# Admin Surface Extension (Brownfield Pipeline)

Add an admin layer (dashboard UI ↔ new admin endpoints) to a backend that is **already live and serving a shipped app**. The shipped app is the priority: nothing it depends on may change. This inverts the greenfield skill: the first contract extracted is from the live backend itself, and its role is *protection*, not construction.

## Core laws (never violate these)

Phase 0 installs `verification-harness` and the pipeline runs it at every phase boundary (Phase 4.5 baseline, every Phase 6 wave gate, Phase 8's triple smoke pass). Every law below was written down correctly before and ignored once by a model deep into a build that wanted to finish. A law that is not an exit code is not a law; the prose explains *why*, but where a gate exists, the gate holds.

1. **Two protected surfaces.** (a) The live backend's existing endpoints, schema semantics, DTOs, and behavior. (b) The SSO/unified-identity integration, if present: the identity backend itself and the sub-app's token-validation middleware. Both are inventoried, frozen as `protected-registry.json`, and are READ-ONLY territory for every agent in every phase.
2. **App is truth for scope.** Dashboard features with no basis in the app/backend are ORPHANS, ruled on (the owner, or the lead's recorded default), never auto-built. App/backend features with no dashboard coverage are GAPS, surfaced on the defaults list, never silently ignored.
3. **Additive only.** New modules, new routes under the admin namespace, new tables, new nullable columns, new indexes. Never: drop, rename, retype, narrow, or widen anything existing. Widening a live response DTO is a breaking change for strict mobile parsers; admin gets its own DTOs instead. **One permitted edit to an existing file**: declaring your new route, rate limit, money field or env var in the repo's inventory spec (the spec that fails the deploy for an undeclared item), with a reason, in the same change. Editing a spec to make it pass is never allowed. For a changed endpoint, a spec proves the old request still gets a byte-for-byte identical answer.
4. **Regression tests are the tripwire.** Contract tests generated FROM the protected registry (one live backend froze 129 routes) must pass against the backend before wave 1 and after every wave. They run once per wave (CI on push, or the dispatcher), not in every build agent, and are judged against the BASE branch's copy of the registry and lock, so a branch cannot loosen the tripwire it is judged by. A wave that adds a failure fails immediately.
5. **Admin identity is a separate model.** Its own `AdminUser` table in the sub-app backend, own credentials, own token secret + issuer + audience. Admin auth NEVER flows through the SSO identity backend, never reuses user token machinery, and an admin token must be cryptographically incapable of passing user auth checks (and vice versa).
6. **Framework is deterministic, never chosen.** The admin layer is built in the SAME framework, same major version, same conventions (project layout, validation style, auth idiom, ORM, test runner) as the live backend, detected in Phase 1, recorded in the protected registry, inherited by every agent. Nobody asks the user what framework; nobody introduces a second one into a live codebase. Where this document uses framework-flavored words (guard, module, middleware, policy, migration), each means "the detected framework's equivalent idiom": a NestJS guard, a Laravel middleware/policy, an Express middleware chain, a Django permission class, etc.
7. **One agent, one scope; coordination in artifacts; frozen registries; mechanical triage.** Each agent has one scope (one screen, or one bundle of 2 to 5 resources of one wave, each with its own fence) and never touches files outside it. The dispatcher (you) reads artifacts, spawns, collects and enforces scope; it makes no design decision mid-flight and writes no task code. A frozen registry is read-only: an agent that finds it wrong HALTs and reports. Triage is mechanical, and conflicts go to the human. Two carry-overs to name explicitly: **"green in isolation is not green"** (per-side suites never prove the seam; here that gate is the Phase 8 rendered pass, which is why it is not optional) and **"coded is not reachable"** (a state or control that exists in code but cannot be entered at runtime is an open task, not an implementation).
8. **Identity formats in live data are facts, not choices.** A phone/email/external id in a shipped database is whatever the app has been writing, possibly in several spellings. Admin lookups must match ALL observed spellings of one identity; admin writes must not "tidy" stored values into a canon (that is a destructive change to a protected surface, forbidden by law 3). An admin that searches one spelling silently reports real users as nonexistent, the failure looks like missing data, never like a bug.
9. **Nothing fake ships silently.** Every data surface inside every kept screen is classified (wired / mock-fixture / placeholder / dead-control / static) and ruled on (WIRE / HONEST-EMPTY / CUT) before wiring. HONEST-EMPTY is only for a surface whose task is built and has no data yet; a surface whose backing is not built is not drawn (no placeholder row, no do-nothing control). Design-quality defects (hardcoded hex, fixed-px layout, off-reference styling) are NOT this pipeline's to fix; they belong to the UI-generation pipeline, but they ARE this pipeline's to detect and report in `defect-handoff.md`; the human rules whether they block ship. Detect and refuse to ship silently; never restyle.
10. **Every agent files an anomaly report.** Each agent's output ends with an anomalies section for out-of-scope defects it observed (fake data, dead controls, crashes, styling violations). Agents never fix out-of-scope defects, but an empty anomaly report on a demonstrably defective surface is an agent failure, same severity as failing tests. Observation is pipeline signal, not something to note and ship past.
11. **Done is evidence, never self-assessment.** Build done = affected contract tests green AND, for T1 and T2, a separate verifier's `merge` (law 15); T0 is the lead's diff read. Wiring done = the route loads headless with zero console errors and a seeded datum is visible in the rendered output. "The code connects to data" is not a done state anywhere in this pipeline.
12. **A scope declaration is a stub** (the highest-yield law). "Out of scope for this module", "the write path belongs to X", "REAL but not readable here"; each is a tracked stub with a required resolution, not a note. Three of the worst shipped defects in one build were described in a comment by the agent that created them. Grep the deferral phrasings; do not rely on noticing them.
13. **Admin must not invent truth the app cannot see.** An admin surface that displays a metric, status or score must read the same field the app writes, and must not compute a second definition of it. Two definitions of one number is how a support agent and a creator end up looking at different realities on a call. Where the app's number is itself a fake (no writer, seed-only), that is a GAP for the human; never something admin quietly recomputes.
14. **Autonomy never widens the protected surface.** Under autonomous mode (below), every default resolves toward *less* change to the live backend, never more. An absent human is not consent for a destructive migration, a widened DTO, or a touched auth path.
15. **Nothing certifies its own work.** A wiring or build agent's own "done" report is a claim to test, not evidence (law 11). Every T1 and T2 bundle gets a separate verifier before it merges (`references/agent-prompts.md` § Verify: lean for T1, full with the money attacks for T2); T0 gets the lead's diff read; `qa-audit` (full coverage from a source outside the code, findings only) is the final pass after Phase 8, never the only check. (Observed: 188 screenshots, each by the agent that wrote the screen, and an independent look found ten defects in an hour; a UI-only change merged unverified shipped a payment page 13 px past every phone for two days.)

## Pipeline artifacts (`.pipeline/` at backend repo root)

```
.pipeline/
├── conventions.md            # Phase 0: identity topology, admin auth design, namespace, error/pagination
├── protected-registry.json   # Phase 1: live backend inventory + SSO integration contract. FROZEN.
├── scan-map.json             # Phase 2: dashboard stack + screen inventory
├── fragments/<screen>.json   # Phase 2: per-dashboard-screen needs
├── triage.json               # Phase 3: needs classified REUSE/EXTEND/NEW/ORPHAN/GAP + per-surface WIRE/HONEST-EMPTY/CUT
├── rulings.json              # Phase 3.5: human decisions on ORPHANs, GAPs, and in-screen surfaces (owner's exact words, who, when)
├── defect-handoff.md         # Phase 3: UI-pipeline-owned defects (styling, layout, reference drift); human rules block/pass
├── admin-registry.json       # Phase 4: contracts for what WILL be built. FROZEN after approval.
├── dep-graph.json            # Phase 4: waves for admin resources
├── sweep.md                  # Phase 6+: low-severity findings, drained in one sweep, never a fix round
└── status.json               # Dispatcher state
```

Schemas: `references/schemas.md`. Agent prompts: `references/agent-prompts.md`; build every sub-agent prompt from those templates; the fences are load-bearing.

## Tiers and bundles

Run the fleet per build-orchestration's tiers. The tier is set when the task is cut and is the brief's first line:
- **T0 lean** (copy, records, config, test-only, generated files such as the typed client): one run, ~25 steps, affected tests and typecheck, no verifier agent (the lead reads the diff), no rounds.
- **T1 plain** (read-only admin endpoints and screens, pruning, sweeps): one builder per bundle, ~90 steps (+30 per extra task); lean verifier ~35 (+10); pictures for screens only, one light/dark pair.
- **T2 money and identity** (the admin auth module, admin writes that move money or change a user's state, deletes, migrations on money tables, third parties): builder ~130 (+40); full verifier ~90 (+20) with the money attacks and a local stack.
- **Bundle**: 2 to 5 tasks of one area, one brief, one branch, one verifier; never mix T0 upward.
- **Checks**: agents run only the affected tests, typecheck and lint on changed files, to quiet logs gated on the EXIT line. The full protected suite and backend suite run in CI on every push; agents never wait on or poll CI: push, hand back with head shas; the lead (or a no-model watcher) reads the run once and sends the agent back only if red.
- **Rounds**: blocker, high and medium get a round; low goes to `sweep.md`. At most 2, then the lead rules (accept with a sweep row) or re-cuts; a fix of 30 lines or fewer closing named findings may be accepted on the lead's diff read.
- **Batches**: merge at 6 checked tasks or 6 hours, money first, one PR at a time.

## Phase 0: Conventions (with the user)

Besides the usual conventions (error envelope, pagination, ORM, naming; defaults in `references/admin-conventions.md`), this phase MUST capture:

- **Identity topology**: is user auth local or on a unified SSO backend? If SSO: the identity backend's role, what token the sub-app validates (issuer, audience, validation middleware location). This whole surface goes into the protected registry.
- **Admin auth design** (defaults in `references/admin-conventions.md`): separate `AdminUser` model, local credential login at `/admin/auth/login`, distinct token secret + `iss`/`aud` claims, an admin auth check + admin role check in the detected framework's idiom, optional admin sub-roles (superadmin, support, moderator) with a matrix if >1.
- **Admin namespace**: default `/admin/*` route prefix and an `admin/` code tree placed per the detected framework's project layout (e.g. `src/admin/` in NestJS, `app/Admin/` + route group in Laravel).
- **NOT asked in Phase 0**: framework, ORM, validation library, test runner; these are facts of the live codebase, detected in Phase 1 and inherited. Only genuinely new decisions (admin roles, namespace, deprecation policy, admin pagination) are user questions.
- **Admin pagination**: dashboard tables usually want offset/paged even if the app uses cursor. Admin endpoints get their own documented convention; the existing one is never bent.
- **Deprecation policy**: confirmed default; orphaned dashboard screens are HIDDEN/REMOVED by a pruning agent (screen + nav entries + dead routes), recorded in a deprecation report.

## Phase 1: Ground truth (1–2 agents)

Inventory the live backend into `protected-registry.json`:

- **Framework & conventions fingerprint** (drives everything downstream): framework + version, project layout, ORM + migration tool, validation approach, auth idiom, error-shape production, test runner and test conventions. Recorded as `frameworkProfile` in the registry; every build-phase agent receives it and MUST write code indistinguishable in style from the existing codebase.
- Every existing route: method, path, auth checks, request/response shapes, roles.
- Schema map: tables, columns, relations, soft-delete semantics (CRITICAL: note whether deletes are soft or hard per entity; admin delete actions must match the app's existing semantics).
- **Identity formats actually present in the data** (law 8): for every column used to identify or look up a record (phone, email, external/provider ids, reference codes), run the shape query the dispatcher gives you against a staging copy (agents never hold production credentials) and record the DISTINCT SHAPES found with counts, digits masked, never a real number, e.g. `phone: {"+234XXXXXXXXXX": 812, "0XXXXXXXXXX": 47}`. Do not read this off the schema or the app's validators; a `String` column tells you nothing. Two shapes of one identity means the app has been writing both, and every admin lookup, join and search must tolerate both. Record it in the protected registry as a FACT (it is protected data, the fix is tolerant reads, never a normalizing migration).
- Auth flows: user token issuance/validation; if SSO, the exact validation middleware files and expected claims.
- Side effects worth protecting: webhooks, queues, scheduled jobs, push/notification triggers.

If the frontend app's repo is available, a second agent may cross-check the app's consumed feature set (improves GAP detection in triage). The protected registry is frozen on your review; every later agent receives the relevant slice as read-only context.

## Phase 2: Detect + Extract + Surface audit (dashboard side)

One detect agent emits `scan-map.json` for the dashboard repo (Next.js/React/Flutter web, stack-agnostic via detection), then one extraction agent per dashboard screen emits fragments describing needs in entity/field terms. Extraction agents do not know or care what exists on the backend; classification is triage's job, not theirs.

**Surface audit rides along with extraction, no separate pass.** The extraction agent is already inside the screen's files, so its fragment additionally classifies every data-bearing or interactive surface on the screen:

- `wired`: genuinely connected to a data source/handler
- `mock-fixture`: renders `*DemoData`/fixture constants as if live
- `placeholder`: literal stand-ins ("[ Line Chart Visualization ]", lorem, TODO panels)
- `dead-control`: buttons without handlers, uncontrolled inputs, links to nowhere (a search box, bell icon, or avatar menu that does nothing)
- `static`: plausibly meant to stay local (labels, help copy)

It also runs the cheap static design checks (grep-level, seconds): hardcoded hex where a token system exists, fixed-px on layout containers (flex/%/clamp expected; px only for true intrinsics like icons/avatars), and, if the user pointed at a reference design/app in Phase 0, obvious shell/side-panel divergence. These findings are anomalies, NOT extraction output: they route to `defect-handoff.md` for the UI pipeline, never to this pipeline's build scope.

**Stub signals are GREPPED, not noticed** (same pass, same cost). A surface can look `wired` and still be fed by a constant. Search each screen's files for: state holders returning a literal where a real source belongs (`useState(true)` / `const isOnline = true` feeding a render condition); comments matching `real impl|TODO|FIXME|stub|mock|for now|later|placeholder`; providers/hooks bound to `Fake*`/`Stub*`/`Mock*` outside test directories; controls whose write path reaches no API call. Each becomes a `placeholder`/`dead-control` classification with its file:line; reading for them is how they get missed, so grep.

**State coverage per surface**: alongside the classification, record which of `loading | empty | error` the surface can actually render, and the condition that enters each. A table with no error state will show a blank panel the first time the API 500s, and no test that mocks a happy response will ever reveal it. Missing states become needs in triage, ruled like anything else.

## Phase 3: Triage (mechanical + classifier, no free reasoning)

Every fragment need is classified against the protected registry and (if available) the app feature set:

- **REUSE**: an existing endpoint fully serves it, including auth scope. Rare: app endpoints are usually self-scoped (`/me`, own records); admin needs cross-user scope. Same data + wrong scope is NOT reuse → EXTEND.
- **EXTEND**: new admin endpoint over an existing resource. New route in admin namespace, new module, reads existing tables via existing services (read-only imports) or its own queries. Admin gets its own view DTO (e.g. `AdminUserView`) even when it overlaps an existing DTO, existing DTOs are never widened.
- **NEW**: genuinely new resource (audit log, moderation queue, admin notes). New tables, additive migrations.
- **ORPHAN**: dashboard needs it; neither backend nor app has any basis for it. Goes to `rulings.json` for the human. Default recommendation: deprecate (app is priority), but every orphan is an explicit human call: `deprecate` or `greenlight` (greenlit orphans become NEW/EXTEND entries).
- **GAP**: backend/app features with zero dashboard coverage. Detected by sweeping the protected registry for endpoints/entities no fragment references, especially moderation-shaped ones (report, block, flag, appeal), compliance data, and lifecycle states. Each gap goes to `rulings.json`: `add-to-scope` (a proposed admin screen contract is drafted) or `ignore` (logged).

**In-screen surface triage (same pass):** every non-`wired` surface from the Phase 2 audits gets a ruling, the functional analog of ORPHAN, at control granularity:

- **WIRE**: real feature, wrong plumbing: enters the registry as a need and gets wired like everything else (mock-fixture charts over real data usually land here).
- **HONEST-EMPTY**: only where the surface is built and has no data yet: render the truthful empty/zero state, never fixture data dressed as live. A surface whose backing is not built is not drawn.
- **CUT**: remove the control/section from the kept screen (dead search boxes, decorative bells): executed by the prune agent in Phase 7.

**Defect handoff:** styling/layout/reference findings from the audits are compiled into `defect-handoff.md`, addressed to the UI-generation pipeline, not built here. The human rules once: `blocks-ship` (pipeline halts at Phase 8 until the UI pipeline fixes them) or `ship-with-known-defects` (logged).

**HALT CONDITION**: triage output is presented as a table (need/surface → classification → evidence). Pipeline does not proceed until every ORPHAN, GAP, and non-wired surface has a ruling in `rulings.json` and `defect-handoff.md` has its block/pass ruling: the owner's when it is one of the six owner cases (§ Autonomous mode), otherwise the table's default, recorded "Default (lead), owner may override" and listed on one board, never asked. An owner ruling keeps the owner's exact words, who and when; a phrase that reads two ways is asked, not chosen.

## Phase 4: Admin registry + additive schema

Reconcile the EXTEND/NEW/greenlit/add-to-scope set into `admin-registry.json` (canonical admin resources, endpoints, DTOs, admin-role gates) + `dep-graph.json` waves. Frozen on approval.

Schema agent then produces **additive-only** migrations: new tables, nullable new columns, indexes. FORBIDDEN: drop/rename/retype/constraint-tightening on anything in the protected registry's schema map. Halts if an admin contract appears to require a destructive change; that is a human decision, not an agent one. Gate: migrations run clean on a copy of the current schema, and the existing app's ORM layer still compiles/boots. Widening a CHECK or enum is additive only with a spec on live-shaped rows: every old row unchanged, and old-style rows refused exactly what they were refused before. Each migration ships a `rollback.sql` that refuses while it would lose data. When several branches carry migrations, keep a stamp registry; the dispatcher renames a branch's migration at merge so it sorts after main's last.

## Phase 4.5: Regression baseline (before any build)

One agent generates contract tests FROM `protected-registry.json` (every existing endpoint: valid request → contracted status + response shape; guard behavior preserved) and runs them against the current backend. All green = baseline locked. A red the registry caused = the registry is wrong, fix it with the human first. A red that is a real failure of the live backend is baselined (name, reason) beside the lock: a wave is judged on no new failure versus base, and a pre-existing defect users hit gets its own small round. The suite is re-run once per wave (not inside each build agent) and in the final smoke.

## Phase 5: Admin auth module (1 agent, T2, tightly fenced)

Builds the separate admin identity in the detected framework's idiom: `AdminUser` entity + additive migration, `/admin/auth/*` (login, refresh, me), distinct token config (own secret env var, own `iss`/`aud`), admin auth check + admin role check per the `frameworkProfile`, seed command for the first superadmin. FORBIDDEN: touching user auth, SSO validation middleware, existing guards, or sharing token secrets/config with the user flow. Its contract tests must additionally assert **cross-rejection**: a valid admin token fails user guards; a valid user/SSO token fails admin guards.

## Phase 6: Build in waves (one agent per bundle of admin resources)

Each agent builds its bundle's admin resources from the Build template (`references/agent-prompts.md`: routes as contracted, service layer, validation, role enforcement, contract tests, a CLAIMS list), inside these brownfield fences: scope is the agent's own admin-tree directory for its resource (+ the single registration line/route-group entry the `frameworkProfile` prescribes); existing services importable read-only; NO edits to existing modules, response shapes, auth checks, middleware, or entities.

**Lookups must be format-tolerant** (law 8): any admin query, search, filter or join on an identity column must match every shape the protected registry recorded for it (e.g. `WHERE phone IN (variants)`), and the resource's contract tests must include a lookup by each observed shape. Never normalize stored values, and never assume the shape the dashboard sends is the shape the database holds. All generated code must match the `frameworkProfile`, same patterns, naming, validation, and test style as the live codebase, so the admin layer reads like it was always there. If an agent believes it must modify existing code, it HALTS; that's an upstream defect. **Admin writes that move money or change a user's state** take an Idempotency-Key, a confirm step and an audit-log row; read the provider's balance live, never add up our own rows (law 13). Agent gate: its affected contract tests plus the regression specs for the modules it touched. Wave gate: the full protected suite in CI on the push, with no new failure versus base (a red result names the commit to revert); the lead reads that run, the agent does not wait on it. Bundle gate: per tier, a separate verifier returns `merge` before the bundle merges (§ Verify: builder claims read as one list, compared with base), or the lead reads the diff (T0).

## Phase 7: Wire dashboard + prune (per screen)

- **Pre-step (single agent, once): typed client generation.** From the frozen `admin-registry.json`, emit shared types in the dashboard's language (TS types for React/Next; every resource shape, request/response DTO, and the `Paged<T>`/error envelopes) plus a typed API client (admin token storage, refresh, envelope parsing) whose methods return those types. Wiring agents import; they NEVER hand-write a response shape. A hand-typed shape is how a `o.map` crash is born; this pre-step makes the class impossible, not just caught.
- **Wiring agents** (one per surviving screen, or per bundle of screens sharing a pattern): connect surfaces ruled WIRE to admin endpoints via the typed client; implement HONEST-EMPTY rulings as real empty states (never fixture data dressed as live). **Done = evidence**: the screen's route loads headless with zero console errors and a seeded datum from the test backend is visible in rendered output. "Compiles and calls the API" is not done. A separate verifier returns `merge` before the bundle merges (T1 lean; pictures one light/dark pair per screen). **Controls the signed-in admin role cannot use are not rendered** (create/edit for a read-only role is a dead control). Anomaly report mandatory.
- **Pruning agent(s)**: two scopes now, (a) whole ORPHAN screens ruled `deprecate`: remove screen, nav entries, dead routes; (b) **in-screen controls ruled CUT**: remove the control/section from kept screens, verifying no surviving code references it. Both recorded in `deprecation-report.md` with ruling references, recoverable from git.

## Phase 8: Triple smoke pass

1. **Admin contracts**: every endpoint in `admin-registry.json`, per admin role, status + shape asserted; cross-rejection re-asserted.
2. **Regression**: full protected-registry suite one final time.
3. **Rendered dashboard**: production-build the dashboard, boot it against the seeded backend, and **sign in through the real `/admin/auth/login` flow in the browser; no injected token, no seeded session, no test backdoor** (a smoke that mints its own token has skipped the one path every human takes, and cannot see a broken login, a CORS rejection, or a token the client stores but never sends). Then load EVERY surviving route headless (Playwright or equivalent). FAIL on: any console error or uncaught exception (the `o.map` class), any surviving placeholder literal in rendered output (grep the DOM for the audit's placeholder patterns), any WIRE-ruled surface not displaying its seeded datum, any HONEST-EMPTY surface rendering fixture data instead of its truthful empty state. Drive at least one **error path** (point a surface at a failing endpoint) and confirm the error state renders rather than a blank panel. **Sign in as each admin role** and assert every control exists for the role that can use it and is absent for the one that cannot. Write every assertion as a **capability** an admin user can exercise: "an admin can search a user by either phone spelling and see their real order history," not "the users screen renders", and every seeded datum asserted must be a value the mock/fixture layer provably cannot produce. Absence of an error view is not evidence of anything: a live gate that asserted only "no error card on any surface" once passed while a sign-up field was dead and a money-moving action asked for no confirmation. Screenshot every route into a review folder for human eyes; automated checks catch crashes and fakes, not ugliness; the screenshots are how the human catches the rest in one scroll.

All three green = done. A failure names the screen/resource that caused it → re-dispatch only that agent. **Report what ran**: if the rendered pass was skipped or partial (no browser available, routes unreachable), the honest report is *"admin contracts and regression green; the dashboard has never been proven to load against the backend"*; never let two green passes imply a working product. An unrun gate is reported as unrun, never simply left off the summary; omission is what makes its absence read as a pass. "I could not verify this here, and why" is itself a valid, complete result.

## Phase 9: Ship

Server first. Then a read-only live check by the dispatcher alone (a public GET or a page render, never a write or a payment; agents never call production hosts). Then the dashboard. Merge by batch PR (6 checked tasks or 6 hours, money first, one PR at a time) with a merge commit and a comment stating the gate comparison against base; watch the deploy to success and the health endpoint. The new admin routes join `protected-registry.json` for the next extension. Day-one data the owner gave (a code at a price and a limit) is seeded by the migration with `ON CONFLICT DO NOTHING`.

## Ownership of cross-cutting rulings

Rulings in `rulings.json` and dispositions in `defect-handoff.md` are easy to record and easy to leave unexecuted (a GAP ruled `add-to-scope` with no wave, an ORPHAN ruled `deprecate` with no prune agent, a `blocks-ship` defect nobody re-checks): every gate stays green while the ruling never happens, because nothing owns it.

1. **Every ruling names its executing pass when it is written.** A ruling with no phase/wave to carry it out is a wish, not a decision.
2. **A blocked ruling names the machine-checkable fact that clears it** ("blocked until the UI pipeline's PR merges and `nav.dashboard` gains a `reports` entry", never "blocked on the frontend team"); re-check it before Phase 8.
3. **Greenlighting an orphan, or wiring over a mock-fixture, owes removing what it replaces, same pass, same commit** (the fixture; a deprecated screen's nav entry and dead route).

## Dispatcher rules and parallel agents

- **Set the model on every spawn** (the cheaper one; never leave it to inherit, never resume an agent on a dearer model). The dispatcher orchestrates, merges and waits; it writes no task code. Wait for CI and deploys with a no-model watcher script, never by polling in-session. The lead stops: hand-editing boards (generate them), polling CI, reading full verifier reports (hand-backs carry severities), mid-run messages (a brief that names its defaults needs none).
- **Measure the machine first** (`nproc`, `free -g`, `df -h` on the work and temp folders) and put the figures in every brief. **Spawn read-only agents freely. Agents that run suites, servers, builds or exports: at most min(CPUs + 1, available GB / 2.5), rounded down, measured at the start, the rest queue**; a heavy job starts only with 5 GB available, and a memory kill is memory, not a code failure (`references/agent-prompts.md` § Machine budget). 4 CPUs and 15 GB held 3 to 6 agents; 9 gave OOM kills, flaky timing tests and re-runs.
- **Briefs are lean**: from templates, 25 lines or fewer: tier, bundle, step budget, file map, exact cases; no rule text or history; the shared rules file is 40 lines or fewer. Hand-backs: builder 10 lines, verifier 20 (severities, not full reports). A brief file is never appended to by later rounds; findings go in a separate small file.
- **Each agent gets its own sandbox**: a detached worktree, DB prefix, ports and cache dir (a shared bundler cache once baked another agent's ports into a build). It pushes its own branch; the dispatcher merges by batch PR. Never stash, `reset --hard`, `checkout -- .`, `clean`, rebase, amend, force-push or `pkill`; kill by PID (removing a worktree left 17 live servers; one stash captured 95 files of four other agents' work). Before trusting a "done" report, compare the agent's reported file list with its branch diff.
- **A fence needs a release valve.** A build agent that HALTS because it needs a change to protected or shared code routes the request into a queue (e.g. `shared-edit-requests.json`) drained by one serial pass between waves, never worked around. A fence with no alternative produces forks: one backend that forbade touching a shared service ended up growing it independently in four modules and redeclaring the same interface in twenty-five places.

## Autonomous mode and owner questions

The owner is asked in six cases only: a money figure the sources do not give; a legal, licence or brand word; a key, account or live number only the owner holds; a destructive change to real money or data; ledger and provider disagreeing; changing a rule the owner made. Everything else the lead decides and lists, never asks; an owner who has handed over ("implement it", "I'm going to sleep") changes nothing. **Decide, record, continue. Never block, never silently skip.** Each other HALT-and-ask applies its documented default (else the conservative, reversible, additive option), writes the call to `.pipeline/decisions.json` as "Default (lead), owner may override" (what, options, evidence, rule applied, `confidence` high | medium | low) and continues. At the end, `.pipeline/REVIEW.md` is a one-page board for the owner (counts, short labels, one-word overrides naming the files to change), leading with low then medium confidence calls. **A number an agent has to invent (a cap, a limit, a rate) is marked PROVISIONAL in `decisions.json` with an owner, and REVIEW.md lists it first.** Autonomy never relaxes destructive actions, the evidence gates (Phase 8 still has to run) or honest reporting. This pipeline is ruling-heavy (ORPHANs, GAPs, per-surface WIRE/HONEST-EMPTY/CUT, defect block/pass), so without documented defaults it stalls on Phase 3.5 the moment the human steps away.

**Defaults for this pipeline's rulings:**

| Ruling | Autonomous default | Why | Confidence |
|---|---|---|---|
| ORPHAN screen (dashboard need with no app/backend basis) | **Hide it (not drawn)**, record as orphan and in the ledger (`design-changes.json`) with what would restore it | Deleting a screen the human designed is not reversible in one word; hiding it is, and a surface whose backing is not built is not shown | medium |
| GAP (backend feature with no dashboard coverage) | `add-to-scope` if it is moderation/compliance/lifecycle shaped; otherwise log | Missing moderation tooling is an operational risk, not a nice-to-have | medium |
| Surface: `mock-fixture` | **WIRE** if a real endpoint exists or is in scope; else CUT | Fixture data dressed as live is the one outcome that is always wrong | high |
| Surface: `placeholder` / `dead-control` | **CUT** | A control that does nothing is worse than an absent one | high |
| Surface with no error/empty state | Implement the missing state | It is a blank panel on the first 500 otherwise | high |
| `defect-handoff.md` block/pass | **ship-with-known-defects**, logged in REVIEW.md | Styling is not this pipeline's to fix and should not gate an admin surface | high |
| Identity column with >1 shape in live data | **Tolerant reads**, never a normalizing migration | Law 3 and law 8; normalizing touches protected data | high |
| Admin contract appears to need a destructive change | **Decline, record as blocked** | Law 14 | high |
| Rendered smoke unrunnable | Run what is runnable, report the gap plainly | Never an implied pass | high |

**Still not auto-approved, ever:** dropping/renaming/retyping anything in the
protected registry, widening a live response DTO, touching user-auth or SSO
validation, or sharing token config between admin and user flows. These
auto-*decline* and get recorded; absence of a human is not consent.

## The dashboard's design is locked too

The newly built dashboard UI is a design reference: pin it (`design-lock`) before wiring. A wiring agent changes where a
dashboard screen's data comes from, never what the screen is. An endpoint the live backend cannot offer is an admin
endpoint to build, or an ORPHAN ruling by the owner recorded in the ledger; it is never a reason for an agent to delete
or simplify a designed surface. Every wiring branch is fence-checked (data-layer files only), and the verifier compares
the dashboard design, the base and the branch.

## Halt conditions (stop; the lead applies the default above unless it is one of the six owner cases)

A registry or scan map found wrong or incomplete; a conflict between sources; an agent failing its tests twice; migrations failing on a copy of the schema; unruled ORPHANs/GAPs or non-wired surfaces; `defect-handoff.md` without a block/pass ruling; a contract requiring a destructive migration; a new regression failure versus base at any point; any agent requesting to edit protected-surface code; an agent submitting an empty anomaly report over a demonstrably defective surface; a rendered-smoke failure a single re-dispatch doesn't fix; ambiguity about SSO token validation ownership.

Plus two identity/evidence halts: **an identity column holding more than one shape in live data**, report the shapes and counts and get a ruling (tolerant reads is the default answer; a normalizing migration touches a protected surface and is the human's call alone, never an agent's). And **the rendered pass cannot run at all** (no browser/driver, dashboard won't build), say so plainly and get an explicit ruling; an unrunnable seam gate is a stated risk, never an implied pass.

## References

- `references/agent-prompts.md`: the cost rules every agent gets, plus prompt templates: GroundTruth, Detect, Extract(+audit), TriageClassifier, Schema, AdminAuth, Build, Verify, TypedClient, Wire, Prune, RenderedSmoke.
- `references/schemas.md`: JSON schemas incl. scan-map, fragment, dep-graph, status, protected-registry, triage (needs + surfaces), rulings, defect-handoff.
- `references/admin-conventions.md`: admin auth defaults (SSO-aware), namespace, pagination, soft-delete handling.
