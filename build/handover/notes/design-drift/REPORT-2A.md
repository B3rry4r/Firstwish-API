# DRIFT-2 part A: the screens the first pass could not render
Design = web 71113ca (a prototype: its data is on the device, sample shoots, sample wishes and sample staff data; layout only is compared).
Now = web ee256db + API 3101211, local stack dd2a (stand-in providers, made-up example addresses). 390 and 1440, light mode.
Method: sign in as a test account (Pro Studio + creator + Pass, with wishes, 4 shoots, a reveal with 3 hearts, 3 dates, 2 Concierge orders) and as an owner staff account;
for the design, sample data on. Each screen: a list of every visible heading, button, link, input (design list vs now list) plus the picture. Pictures (design left | now right, magenta gap):
`/tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/dd2apics/pair-<name>-<390|1440>.png`; the lists are `o-d-` and `o-n-<name>-<width>.json` beside them.
Colour, spacing, copy and sample names are out of scope. Where the design drew sample people or sample numbers, a row that differs only in who or how many is "same structure".
Not repeated: rows of REPORT-2BC (Pay, vault tile, Needs you, moderation Decided, creators payout run, concierge Names and dates, etc.).

## Table (one class per difference)
| route | design had | now | class | evidence | size | picture |
|---|---|---|---|---|---|---|
| /app/pro Today, "Recent" tiles | Wishes left, Vault, Needs you, Recent (tiles with cover, name, state), People, Plan | same sections and tiles (state shown under each name); adds Table cards and Concierge rows | same structure + addition | tiles identical in role; Table cards G3 (2206147), Concierge G7 (c40c452) | none lost | pair-pro-today |
| /app/pro/vault (list) | shoot list, state pills, Vault space | same; adds "More space" buy button | addition | W3/W8 plan sheet | none lost | pair-vault-list |
| /app/pro/vault/[id] (waiting for hearts, hearts back, unsent, delivered) | name, 4-step bar, state card with one main action, Proofs row (Copy link, Play), photo grid with Show all, Finals drop, Take it out of the Vault | same, all four states drawn; adds Rename the shoot, Switch off, All/Hearted chips, Choose photos, Add photos | same structure + addition | G4 34484e4 (Rename, Choose photos, per-person hearts) | none lost | pair-vault-id, -unsent, -delivered, -hearts, -id-finals |
| /app/pro/vault/[id]/reveal | one form: client, shoot, city, date, note, credits, booking link, 11 style cards, "Save the reveal" | same form fields and style cards; button reads "Send the proofs"; adds Choose which photos, Person (hearts per person), client email, passcode, day it opens, day the link ends; after sending it shows "Proofs sent" with link, Copy, Send again | same-role rename (Save the reveal, Send the proofs) + addition | G4 34484e4; W9 880e7c5 | none lost | pair-vault-reveal-new, pair-vault-reveal |
| /app/pro/wishes (list) | chips All/Sealed/Resting/Live, rows | same; chips appear only for states that exist (my data had none sealed or resting) | same structure | state of the data | none | pair-pro-wishes |
| /app/pro/wishes/[id] | cover, "Wish No. | shoot reveal", state pill, facts, Favourites "N of M", row "Shoot in the Vault", link bar with Copy link | cover, state pill, facts (adds Counted on, Ticket), Favourites "N" only; no "Shoot in the Vault" row | **regression** | 8a45a25 (W8) removed the Vault row (design page.tsx line 53, `r?.vault`) and the "of M" total (line 52); no ruling found; the API sends the shoot id on each client wish | tiny (one row) but it is the only way from a client wish to its shoot | pair-pro-wish-id |
| /app/pro/people, /app/pro/favourites | people list with Next days / Everyone; favourites grouped by reveal, Waiting group | same; "Nobody yet" state, Season's greetings button added; my data had one reveal with hearts | same structure + addition | G9 | none lost | pair-pro-people, pair-pro-favourites |
| /app/pass (Pass active) | "Your Pass is active", name, What you have, Make a wish | same; adds "Add another year" | addition | W3 5203eb4 | none lost | pair-pass |
| /app/dates (with people) | list by month, Add, Remove | same; adds Change per row | addition | W3 | none lost | pair-dates |
| /app/concierge, /app/concierge/[id] | no such route (design: 404; Concierge only sold on /app/pass, /pricing, /contact) | list of orders, order page (your order, names, Pay, Cancel, photos and a voice note, per-name report) | addition | G7 c40c452 | n/a | pair-concierge-list, -list-order, -single |
| Pay sheet and its waiting panel (PayStart) | PaySheet: Card / Bank transfer / USSD, Pay button, receipt line | same sheet and options; after Pay a "Stand-in payment page" waiting panel with Read the result and Leave without paying | same-role rename (Pay.tsx to PayStart.tsx, answers 2BC "needs render" 3) + addition (waiting panel) | components/app/life/PayStart.tsx lines 92-114 | none lost | pair-pay-sheet, pair-pay-waiting |
| /app/creator (profile header, answers 2BC "needs render" 1) | avatar left, "Creator profile", @handle, bio, count, Edit profile, empty state | identical layout at 390 and 1440 (avatar left, text right); first pass "centred" is NOT reproduced; adds name line and "Add a picture" | addition | 79a8cd9 (profile picture). With a picture set: not rendered (needs a signed upload) | none lost | pair-creator, pair-creator-nopic |
| /app/creator/published | list of published wishes | adds Earnings, Payouts, Add bank account | addition | already in 2BC | none lost | pair-creator-published |
| Studio start (/app/creator/studio/new, /studio) | Describe box, Draft it, from nothing, scroll/swipe style cards, "From creators" cards | same; "From creators" row not drawn because no creator style is published in my stack | same structure (state) | text controls: STUDIO-TEXT | none | pair-studio-new, pair-studio-list |
| Studio editor /app/creator/studio/[id] | canvas with live wish, Look/Layers/Add/Made for/Checks, Layout (auto/free), device sizes, Ask AI, Undo/Redo, Preview, Submit | 62 of 62 listed controls equal at 390 and 67 of 67 at 1440; only the sample name differs | same structure | structure only | none | pair-studio-editor |
| /app/wishes/[id] live, sealed, draft | designed detail | same; adds "Print the card", and on a sealed wish "Take it as a video" | addition | G3 2206147 | none lost | pair-app-wish-live, -sealed, -draft |
| /w/[slug] with a real gift | design 404 for a real slug (sample ids only) | wish plays; Close, Menu, "This was a wish. Make one" | NOT RENDERED on the design side | design has no server | n/a | pair-w-live |
| /r/[code] (client reveal), /g/[slug] (friend page) | no such route in the design | reveal receiver (frames, Keep frame, Send my list, Watch) and the friend page (Add yours: voice note, pictures, words, Send) | addition | W9 880e7c5 (/r); 87e850a "Link keep/wake, friend page, gather step: first pass" (/g) | n/a | pair-r-code, pair-g-gather |
| /styles/[slug] noir, banter, gele (2BC "needs render" 2) | "Aisha's wish, in <style>" four-frame showcase, other styles strip | showcase returned ("Your wish, in <style>"), Public wishes, other styles strip; "All kinds" for "All six kinds" | same structure (fixed by DRIFT-FIX-2A) | pictures | none | pair-styles-noir, -banter, -gala |
| /admin (Overview) | Today, 4 stats, Takings by line, Needs someone, Failed payments, Failed messages, Sample data banner | same; empty queue rows hidden; no Sample data banner | same structure + owner-change (R8, no faked data) | pair | none | pair-adm-home |
| /admin/audit | filters Everyone, staff, Every section, sections; sortable columns | same filters (section list is the real route names); entries are the real audit | same structure | list | none | pair-adm-audit |
| /admin/businesses, /businesses/[id] | table (Vault space, Last invoice); detail Plan, Logins, Its record, Invoices | same; columns renamed Vault space used, Invoiced; detail adds Client wishes; "Its record" shows when there is a record | same-role rename + addition | Businesses.tsx line 129 | none lost | pair-adm-businesses, -business-id |
| /admin/concierge, /concierge/[id] | table, filter chips, Change the maker, Names and dates | table, Due column; maker is given with "Give again" and Deliver, Cancel, Payments and refunds | same-role rename (Change the maker to Give again, giveToMaker) + addition | Concierge.tsx | none lost | pair-adm-concierge, -concierge-id |
| /admin/creators | stats, table, payout run | same (see 2BC) | same structure | 2BC | none | pair-adm-creators |
| /admin/messages | template list with Send again | longer list of real templates | addition | real mail templates | none lost | pair-adm-messages |
| /admin/moderation | queue stats and chips, cards, Show it toggle | same; Decided block back (2B); Show it only on a flagged photo, none in my data | same structure | DRIFT-FIX-2B | none | pair-adm-moderation |
| /admin/numbers | Last N days, charts | N days / This month chips, adds Monthly targets | addition | pair | none lost | pair-adm-numbers |
| /admin/payments | State chips Paid (n), Failed (n), Refund started (n), Refunded (n); Back/Next | only All and "Refund due" chips; the State column remains; paging by Show more | **regression** | 52cc3a8 (W12) replaced the four state chips (design Payments.tsx lines 13 and 65); no ruling found | small (staff, finance) | pair-adm-payments |
| /admin/people, /people/[id] | list; detail Account, Sides, Pass, Record, Wishes, Payments, Ban, Erase | same; adds Ban from publishing, Show contact details | addition | pair | none lost | pair-adm-people, -person-id |
| /admin/prices | The offer, Tickets, Extras, Keeps, Pass, Pro plans, Wish pack, Vault space, Studio plans and credits, Payouts, Changes | same sections; Wish pack merged into Pro plans; adds Concierge and Limits | same structure + addition | pair | none lost | pair-adm-prices |
| /admin/settings | Providers, Switches | same two blocks, fewer switches (the introductory price and Hide sample wishes) | same structure | pair | tiny | pair-adm-settings |
| /admin/showing | requests, Listed now, Wish of the day, Decided | same, Decided returned | same structure | DRIFT-FIX-2B | none | pair-adm-showing |
| /admin/styles, /styles/review | table, chips; review with checks and Approve, Send back | same; adds Style lab, Record; Decided back; my queue was empty so Approve and Send back were not drawn | same structure (review actions: not rendered with a live submission) | 2BC rows | none | pair-adm-styles, -styles-review |
| /admin/support, /support/[id] | threads, thread, Reply, Tied to | same; adds EVERYONE'S / HANDED TO ME chips, Hand to someone | addition | 2BC | none lost | pair-adm-support, -support-id |
| /admin/team | Staff table, Invite someone, **What each role may open** | Staff table, Invite someone; the role list is gone | **regression** | d89f9ab "Staff 1 wired to the server" removed Block "What each role may open" (design Team.tsx line 59); no ruling found | tiny (staff) | pair-adm-team |
| /admin/wishes, /wishes/[no] | list with Back/Next; detail with Extend N days | Show more paging; house wishes listed; "Extend the term" | same-role rename | pair | none lost | pair-adm-wishes, -wish-no |

## REBUILD LIST (regressions, ranked by size and how many people open the screen)
1. /admin/payments state chips: restore Paid / Failed / Refund started / Refunded with counts. Restore from design `components/admin/c/Payments.tsx` lines 13 and 65 (state Chips); now drawn by the same file, line 78 (Show: All, Refund due). Opened by finance and support.
2. /app/pro/wishes/[id]: restore the row "Shoot in the Vault" (link to /app/pro/vault/<shoot>) and Favourites "N of M". Design `app/app/pro/wishes/[id]/page.tsx` lines 52-53; now the same file lines 77-84. Opened by every Pro person who sent a reveal.
3. /admin/team: restore Block "What each role may open". Design `components/admin/d/Team.tsx` line 59; now `components/admin/d/Team.tsx` (block removed in d89f9ab). Staff only.

## LEDGER (owner-change entries)
```json
[
 {"id":"dd2a-admin-no-sample-banner","route":"/admin","part":"'Sample data' banner and sample numbers on the staff screens","kind":"owner-change","owner_words":"nothing faked: where a server will answer, an API-seam file; AI is never faked.","date":"standing (R8, rulings.md)"}
]
```

## Bug found on the way (not a drift)
- /admin/wishes (now): the console shows "Encountered two children with the same key" (rows with a repeated key, the house wishes). Both 390 and 1440. A rows-key fix in components/admin/Wishes.tsx.

## Counts
Screens compared at 390 and 1440 against the design: 60 screen states (Pro and person screens in 4 vault states, studio start, list and editor, wish detail x3, pass, dates, pay sheet and waiting panel, creator x2, 3 style pages, and 23 admin routes). Pictures: 61 pairs at each width.
Differences by class: regression 3, addition 19, same-role rename 5, owner-change 1, same structure (no difference) 15.

## NOT RENDERED (and why)
- /w/[slug] with a real gift, /r/[code], /g/[slug] on the design side: the design has no such routes or no server; now side rendered.
- /admin/sign-in on the now side, as a separate screen: not captured (the design's sign-in was seen). 
- /admin/styles/review with a live submission (Approve and place, Send back, automatic checks) and /admin/moderation with a flagged photo (Show it): my stack had none open.
- Studio "From creators" row with a published creator style, creator header with a picture set, a sealed wish played at /w/, Concierge order after payment (maker, deliveries): not seeded.
- Dark mode and light mode of every screen: light only (design admin is dark by default; colour is out of scope).
- Design side of every Pro screen shows the design's own sample data, not server data; counts and names differ by design.
