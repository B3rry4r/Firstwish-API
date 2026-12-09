# Design drift audit: 71113ca (design) vs ccr-91b3ed11-fx445c head (now)
Home (/app) skipped. Pictures: /tmp/claude-0/-home-user/eafa830a-41bc-56b4-853f-17665575469b/scratchpad/build/ddpics (D-* design, N-* now, S-* side by side, M-* montages), 390 and 1440.

| # | Sev | Route | Design had | Now | Commit | Pictures |
|---|-----|-------|-----------|-----|--------|----------|
| 1 | MED | played style showcase: /w/<style> (design) -> /w/<wish slug>, /sample, /t | Top bar "Love - Birthday" pill + close X; sheet "Watch it as another kind or occasion" (kind and occasion switch of one style). Component ShowcaseMenu | Same file now a share/report/make-one menu behind "..."; kind/occasion switch gone; style showcases play one house wish. (Owner-asked WISH-ACTIONS moved the actions; the switch itself was dropped, not ruled) | 46d2b21 (W7), 0699786/7984075/3d1a5e8 (WISH-ACTIONS), ec5b073 | D-w-noir-390, N-w-live-390, M-m7 |
| 2 | MED | /app/styles/[slug] | Style detail with KIND and OCCASION chip rows that change the preview, then "Use this style" | Chip rows gone; "By Firstwish @firstwish" line instead; preview plays one wish | 95019b4 (W2) / ec5b073 | D-a-style-390, N-a-style-390, M-m8 |
| 3 | LOW | /app/pro/reveal/new | One page: 01 Frames, 02 Client, 03 Shoot ... 06 Note | First screen is "Choose a shoot" (empty = New shoot button); the designed form comes after (h2 client preview kept). "Use sample photos" gone (ruled) | 880e7c5 (W9), f3bff02, 6ec48bd | D/N-a-pro-reveal-new-390, M-m8 |
| 4 | LOW | /showing | Hero carousel, kind chips, 2-up grid | Same, plus a 43-chip style filter row and "Show 10 more / 7 of 43" paging | ec5b073, 7f6a317 | S-pub-showing-390 |
| 5 | LOW | /app/creator (Profile) | Avatar centred over @handle, bio | Avatar left, handle right, "Add a picture" link | W3-era (5203eb4..) | M-m5 |
| 6 | LOW | /app/creator/published | Empty-state card only | Adds Earnings rows (This month/Waiting/Sending/Paid) and Bank account block | later creator payout work | M-m5 |
| 7 | LOW | /app/creator/studio | "Draft it" button inside the prompt card | Prompt card with inline "Draft it"; start-from tiles same | SW/Studio fixes (studio/Home.tsx) | M-m5 |
| 8 | LOW | /app/wishes/[id] | Actions: Share, Preview, video, publish, delete | Adds "Print the card" row (new /card route) | later card work | S-a-wish-live-390 |
| 9 | LOW | /contact | "Three things" cards | Replaced by "Send a message" form; Order Concierge button added | W2 (95019b4) | S-pub-contact-390 |

## Checked, no structure drift
Public: / (home), /how, /pricing, /make, /business, /business/photographers, /business/teams, /creators, /styles, /styles/noir, /wishes, /wishes/love (same headings, same section order; made-up customer quotes removed per ruling HP, so Proof strip differs). Sign-in (phone first -> email first: R11/Q13 ruled), welcome, /app/wishes, wish detail live/sealed/draft, /app/styles list, /app/you, /app/pass, /app/dates (state differences only), maker steps (name, call, photos, chapters, ask-letter/reasons/memory, opening, scene, ending, style: same order; MK1 words step ruled), /app/pro, wishes, people, plan, brand, vault list, creator Studio/new, desktop shell at 1440 (rail, tabs).
Deleted designed files: Feed rail/stories/cards/live/aside (Home only, out of scope), Pay.tsx -> PayStart.tsx (same role), WishPlayer.tsx (feed player, Home only).
New screens with no design (not drift): /app/saved, notices, payments, concierge*, creators/[handle], /g gather, /r, /receiver, /t, /render.

## Not rendered / only partly
- /app/pro/vault/[id] and /reveal, /app/pro/wishes/[id], studio editor /app/creator/studio/[id], concierge/[id], receiver, /g with sent gifts, business space with data (Recent tiles on Pro Today): needs seeded shoots/styles/orders; empty states looked the same as the design chrome. Recommend a second pass with seeded data.
- Design "Pass active" and "Dates with people" were states, compared only as layout.
- Live site pages matched the local build for public pages; signed-in pages rendered on the local stack (all three sides, one wish each live/sealed/draft/gather).
