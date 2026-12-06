TASK G9-TEAMS (launch: business/teams Acts I to III, pricing Studio card, terms "The mark") | TIER T1 | API + web | Budget 170 steps.
S=/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad. Read build/common-rules.md, rows 13, 15, 16 of
$S/build/doc-gap/REPORT.md, the live business/teams page and pricing Studio card; API people/people.controller.ts, pro-business approve-date;
web app/app/pro/people/page.tsx, app/app/pro/brand/page.tsx, lib/engine/adapt.ts.
Worktrees: `git worktree add -b g9 $S/build/wt/g9-api <api head>` and g9-web. Stack g9, ports 6120-6139, TEST_DB_PREFIX=g9. Never send real mail.
 1. Seven days before a person's date, the team gets ONE link (email to the team members the business listed) to add a message to that
    person's wish; the day before, the HR approver gets the approve step (existing approve-date). Scheduled job, once per date, idempotent.
 2. Season's greetings: from the people sheet, pick an occasion and a style, and make one wish per selected person in one step (names and
    contacts from the sheet); a preview list, a count, the price from the price book before paying, and progress while they are made.
 3. Business logo and colours on the played wish: the brand page's logo and colours reach the engine (adapt.ts) and the wish link; the
    business name or logo shows beside the Firstwish mark as the terms say. A wish from a business without a logo is unchanged.
Do not edit notices/catalog.ts lines other than adding your template entries. Keep payment code to the existing pay path (price book).
Specs: one team link per date, approve gating, a batch of 0 / 1 / 200 people, logo only on that business's wishes.
Tests: affected specs; registry/contracts for new routes; web sync, tsc, lint, test:client, build; screens at 360/390 light/dark to
$S/build/g9pics, plus a played wish with a logo. Commit on g9 in both repos; do not push; stop by PID. Hand back ONCE in 12 lines.
