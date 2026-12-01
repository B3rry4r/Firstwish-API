# VERDICT GW1: MERGE (no HIGH found; 1 MED, 2 LOW)
API 45b125c, web 01c0a86. Scripts and logs: $S/build/verify/gw1/*.mjs, $S/build/logs/vgw1-*.log.
Checks: API tsc, WHOLE lint, gates.sh, check-contracts/drift/routes all exit 0; specs gather, stored-files, wishes, public-wishes, accounts 42 suites 342 tests pass.
Web: tsc, gates (0 fail), test:client 12/12, lint 786 warnings (<=863), build all pass. Registry diff additive (two note texts reworded, nothing removed); migration applied on a dump of a 75-wish database: 75 rows kept, table made.
1 Limits PASS: 2 friends x3 and 15 pictures confirmed in parallel on a limit of 4: exactly 4 arrived (409 photos_full for the rest); confirm with no put 422 and no row; another link's id 404; owner's own upload id 409/404; 280 emoji ok, 281 refused; 280 and 281 precomposed Yoruba ok/refused; 13th words 409 (sequential); opened wish: ask 409 and confirm 409 gather_closed.
2 Markup PASS: script, img onerror, javascript: link in words and names: shown as text on gather page, owner screen (owner-xss-360.png), receiver 1440/360 (receiver-1440.png), render page; no dialog, no live element. Names with < or > refused 422.
3 Files: sizes exist (IM4). Held/refused: owner sees no address, receiver read leaves them out (status set by SQL). EXIF: see NOT run.
4 Erase PASS: owner removal of a photo and of words (204, row, file, all addresses 404); other account 404, no sign-in 401; wish erase and account erase: 0 rows, 0 names/words, 0 stored_file, every signed address 404 (erase.mjs, erase2.mjs).
5 Render page (own driver rend.mjs, 3 styles, friends' pictures and words): letter done, all 3 names, 2/2 pictures; scrapbook done, "From Tobi" drawn (render-scrapbook.png).
FINDINGS
- MED gather.service.ts addGift (~line 300): the 12-words cap is count then insert, no lock; parallel asks from several addresses could pass 12. Not reachable from one address (5 asks/hour, 429 at the 6th); could not test with one machine. Same for the voice cap pattern as before.
- LOW receiver closing panel at 360: a long unbroken first name (javascript:alert(5), 18 chars) is clipped at the edge, not wrapped (receiver-360.png).
- LOW a draft wish's link takes gifts (same as voices, canAdd allows draft and sealed); noted only.
NOT run
- EXIF/GPS on the stack: the stand-in sizer does not strip, so a stack file kept the tags (the owner path too); the real SharpImageSizes writes no metadata (my sharp recipe on a GPS file left none) and gather uses the same confirm. Not proven end to end.
- A real stand-in screening hold or refusal of a friend's picture (rules key on file names, gather keys have none).
- node scripts/live/flows/r4.mjs itself (it makes no friends); reel style did not reach done in my 160 stepped seconds (not concluded); 1440 gather page.
