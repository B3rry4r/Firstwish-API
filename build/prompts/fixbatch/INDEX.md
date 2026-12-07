# Fix batch INDEX
21 bundles (7 T2, 14 T1), 84 findings. T2 (money, identity, deletes, privacy) first, then T1.
Already done and not re-cut: wish actions end card and dots menu (WA1, merged); Studio move, layering, contrast, positions, autosave 409 (SF1, in check). See FB19 for the items marked covered by SF1.
Sources: qa8-result.json (confirmed), audit7/*.md, lead items. Dropped/duplicates: DROPPED.md. Low, no user impact: SWEEP.md.

| Bundle | Tier | Area | Repos | Findings | Main files | Overlaps | Order |
|---|---|---|---|---|---|---|---|
| FB01 | T2 | Studio plan payment (pay sheet) | web+API | 3 | web lib/studio-api.ts, components/app/life/PayStart.tsx, app/app/pass/page.tsx; API src/modules/payments/return-path.ts | FB21 (app/app/pass/page.tsx), FB04 none | 1 |
| FB02 | T2 | Creator bank, payouts, admin creators table | web+API | 4 | web app/app/creator/published/page.tsx, new lib/bank-api.ts + bank sheet, components/admin/b/Creators.tsx, components/admin/b/Styles.tsx, styles/admin | catalog.ts (new payout-sent notice) overlaps FB05, FB06, FB08: merge after FB02 or add the key in a separate hunk | 2 |
| FB03 | T2 | Pro billing and no-plan business | web+API | 3 | web app/app/pro/plan/page.tsx, app/app/pro/vault/page.tsx, app/app/pro/vault/[id]/reveal/page.tsx, lib/pro-api.ts; API plan-view offers (plan-billing) | FB15 (vault/page.tsx, new-shoot sheet): merge FB03 first | 3 |
| FB04 | T2 | Account identity, onboarding, erase, delete | web+API | 4 | web app/(auth)/welcome/page.tsx, AuthFlow redirect, app/app/you/page.tsx (name field, erase sheet), app/app/dates/page.tsx; API accounts.service.ts, P | FB21 (app/app/you/page.tsx): merge FB04 first | 4 |
| FB05 | T2 | Receipts and admin refund-due | API+web | 2 | API src/modules/notices/catalog.ts (receipt), email-layout.ts (detailsBloc), payments/settlement.service.ts (lines ~240-259), payments.service.ts refu | catalog.ts overlaps FB02, FB06, FB08; email-layout.ts overlaps FB08: FB05 before FB08 | 5 |
| FB06 | T2 | Moderation take-down, restore, receiver trust | API+web | 4 | API src/modules/moderation (decide, reports.service.ts), wishes/wish-lifecycle.service.ts (line ~160), notices/catalog.ts, code-email.ts; web app/wish | catalog.ts overlaps FB02, FB05, FB08; app/app/wishes/[id]/page.tsx overlaps FB18: FB06 first | 6 |
| FB07 | T2 | Style publishing pipeline (privacy and approvals) | web+API | 6 | API src/modules/studio/submissions.service.ts, creators public styles read, studio/submission-checks.ts; web components/admin/b/Review.tsx, app/styles | FB20 (Sheets.tsx, Home.tsx): merge FB07 first; SF1 (Sheets.tsx) rebase | 7 |
| FB08 | T1 | Transactional emails | API | 5 | API src/modules/notices/email-layout.ts (HERO_KEYS l197, BUTTONS l194), notices.service.ts (restingJob l340-361), wishes/wish-lifecycle.service.ts, sh | catalog.ts and email-layout.ts overlap FB02, FB05, FB06: run last of the email bundles | 8 |
| FB09 | T1 | Signed-in feed, saved, follow | web+API | 4 | web components/app/feed/Feed.tsx, ShowCard.tsx, Profile.tsx, lib/person.ts (listShowing), app/app/you/page.tsx link, new app/app/saved/page.tsx, style | lib/person.ts overlaps FB21; Make one helper shared with FB10; app/app/you/page.tsx with FB04/FB21 | 9 |
| FB10 | T1 | Make one like this and house wishes | web+API | 4 | web components/wish/ShowcaseMenu.tsx, components/site/ShowingGallery.tsx (href /make), app/app/new prefill, app/w/[slug]/page.tsx; API sample-wishes s | ShowcaseMenu.tsx overlaps FB11; makeOneHref shared with FB09: FB10 first | 10 |
| FB11 | T1 | Played wish layout (phone, landscape, desktop) | web | 4 | web components/engine/Host.tsx (fe-turn), components/wish/ShowcaseMenu.tsx, styles/wish.css (.wp-link-menu-btn), styles/cinema.css, components/styles  | ShowcaseMenu.tsx overlaps FB10; WA1 touched menu and end card: rebase on WA1 (merged); wish actions end card/dots covered by WA1 | 11 |
| FB12 | T1 | Public site: sample reveal, pricing copy, table | web | 4 | web lib/config.ts (SAMPLE_REVEAL_URL), components/site/CategoryPage.tsx (l39, l93), components/site/Concierge.tsx (l27), app/contact/page.tsx (l47), a | none with other bundles | 12 |
| FB13 | T1 | Public site: nav, contact form, copy consistency | web | 4 | web components/site/Nav.tsx (l104, l216), components/site/ContactForm.tsx, lib/site-book.ts (TICKET_WORDS), app/how/page.tsx, app/page.tsx | none | 13 |
| FB14 | T1 | Shoot reveal for the client | web+API | 3 | web components/styles swipe/shoot reveal styles, RevealPlay mapping (recipe/fromContent), download handler; API reveal service (biz.business vs brand  | reveal service touches notices (no catalog edit expected) | 14 |
| FB15 | T1 | Pro app forms and people | web+API | 6 | web app/app/pro/page.tsx (state map), app/app/pro/vault/page.tsx (new-shoot sheet), vault/[id]/reveal/page.tsx, lib/pro-api.ts makerHref, app/app/pro/ | app/app/pro/vault/page.tsx overlaps FB03: FB03 first; DatePick shared with FB17 | 15 |
| FB16 | T1 | Maker photos and gather list | web+API | 4 | web components/app/maker/Photos.tsx (l17, l47), lib/maker.ts, components/app/maker/Gather.tsx; API uploads error mapping | none | 16 |
| FB17 | T1 | Maker wedding steps and previews | web | 4 | web components/app/maker date step (wedding DatePick min), scene and style step previews, lib/occasions.ts, components/app/studio/bank.ts and Thumb.ts | Maker.tsx overlaps FB18; DatePick overlaps FB15 | 17 |
| FB18 | T1 | Wish detail and sealed screen | web | 4 | web app/app/wishes/[id]/page.tsx, components/app/maker/Maker.tsx (sealed step), lib time formatting | app/app/wishes/[id]/page.tsx overlaps FB06; Maker.tsx overlaps FB17: FB06 first | 18 |
| FB19 | T1 | Studio canvas, remaining after SF1 | web | 5 | web components/app/studio/Canvas.tsx (l288, l411), Element.tsx, AddPanel.tsx (l90), Grips, Added.tsx, nodes.tsx | Canvas.tsx, Element.tsx overlap SF1 (in check): cut after SF1 merges. Covered by SF1: audit7 SE-1, SE-2, SE-4 (move), qa8 F1/F2 (contrast Fix), qa8 editor #1 effect under | 19 |
| FB20 | T1 | Studio home and submit | web+API | 4 | web components/app/studio/Home.tsx (counts), Panels.tsx (MADE FOR), Sheets.tsx, studio creator-profile gate; API studio/submission-checks.ts | Sheets.tsx overlaps SF1 and FB07: after both; Home.tsx overlaps FB07 | 20 |
| FB21 | T1 | You page: payments, notices, reminders | web+API | 3 | web app/app/you/page.tsx, app/app/pass/page.tsx, new app/app/payments/page.tsx and notices prefs, lib/person.ts; API notice-prefs (existing), lifecycl | you/page.tsx overlaps FB04, FB09; pass/page.tsx overlaps FB01; lib/person.ts with FB09: last of these | 21 |

## File overlaps (merge in this order)
- notices/catalog.ts: FB02, FB05, FB06, FB08 (FB08 last; email-layout.ts shared by FB05 and FB08).
- app/app/you/page.tsx: FB04, FB09, FB21. app/app/pass/page.tsx: FB01, FB21. lib/person.ts: FB09, FB21.
- app/app/pro/vault/page.tsx: FB03 then FB15. DatePick: FB15, FB17. Maker.tsx: FB17, FB18.
- app/app/wishes/[id]/page.tsx: FB06 then FB18. ShowcaseMenu.tsx: FB10 then FB11.
- Studio: Sheets.tsx FB07, FB20, SF1; Canvas.tsx and Element.tsx FB19 and SF1 (cut FB19 after SF1 merges).
## Owner decisions (recommended default in brackets)
1. SAMPLE_REVEAL_URL target (FB12): [a seeded shoot-reveal sample on firstwish, same origin].
2. Date reminders for non-Pass accounts (FB21 A2): [change copy to say Pass].
3. Staff refusal keeps the review used (FB07): [keep, say so on the Submit sheet].
4. Instant hide on This is me with any mailbox (FB06): [keep instant, tell asker and sender, add undo by staff].
5. Opened-notice promise (FB13): [change copy, not tickets]. 6. Pro plans payable on site, primary button favours wish pack (audit7 PS-07, P3): [out of this batch].
7. Add/delete/duplicate/reorder scenes in Studio (qa8 F8, #3): [not now]. 8. Refresh cookie reuse kills session (audit7 ACC-12, S-12): [keep, it is a security design].
