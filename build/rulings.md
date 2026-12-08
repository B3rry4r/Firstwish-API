# Owner rulings (exact words, who, when). These outrank code comments.

R1 (owner, 15 Nov 2026): "front end Next.js, which is what it is currently. Back end Nest.js."
   Covers: the API is NestJS. Does not cover: the database or ORM (lead default: PostgreSQL + Prisma).
R2 (owner, 15 Nov 2026): "for the storage. If Cloudflare are to accept cards ... on the end of the month ... We'll be going with Cloudflare.
   Then if not, we are just going to use DigitalOcean for everything. DigitalOcean spaces, and probably have the Cloudflare integration
   for later when we want to probably switch ... pre-launch or on launch time, or even after launch"
   Covers: storage sits behind one interface with two adapters (Cloudflare R2, DigitalOcean Spaces), chosen by configuration; hosting on
   DigitalOcean unless told otherwise. Does not cover: which one is live on day one (owner decides at the end of November).
R3 (owner, 15 Nov 2026): "the front end is deployed on Vercel. Yeah, I just have to connect the domain name."
R4 (owner, 15 Nov 2026): "The admin dashboard, I've not seen what it looks like ... Please design the whole dashboard thing and let me see.
   Then proceed with the integration. Proceed with full build the backend."
   Covers: admin screens are designed and shown to the owner first; the backend build follows. Does not cover: what each admin screen
   holds (lead default from the documents' operations needs, build/tasks/ADM.md; owner may override).
R5 (owner, 15 Nov 2026): "App and web please" (asked which is right, the documents or the app and website).
   Covers: where documents and the app/website differ on a price, term, limit, name or rule, the app/website is the truth.
R6 (owner, 15 Nov 2026): "We can't call it done when it's just ... basically still UI."
   Covers: nothing is reported done until it works against the real backend. Front-end-only work is called "screen built".
R7 (owner, 13 Nov 2026): "Don't use fable agents ... a model that is not too expensive but can still get the job done and will not mess things up."
   Covers: builders and verifiers run on Opus or Sonnet, never Fable.
R8 (owner, standing): plain short words; say "kind" (never format, category, type) for kinds of wish; never "forever", "launch", "coming soon",
   "abroad", "diaspora" in customer copy; no emojis; no native browser controls; Portrait and Landscape (never "sideways"); orientation never
   tied to money; no dead controls; nothing faked: where a server will answer, an API-seam file; AI is never faked.
R9 (owner, 15 Nov 2026): "Use the Aisha copper" (brand accent #c8693a). "leave the preview videos quality as is". Levels table approved "for now",
   changeable in the admin dashboard.
R10 (owner, 15 Nov 2026): "you kept on building it on the browser ... You don't just leave some things to be stored on the browser. Nothing should be
   stored on the browser. Follow the workflows, my workflows, properly and accurately."
   Covers: the web app keeps NOTHING in localStorage, sessionStorage or IndexedDB; every piece of data lives on the server. Phase 6 is not
   finished while one such call remains: a gate (exit code) fails the build on those words anywhere in app/, components/, lib/.
   Default (lead), owner may override: staying signed in uses one cookie the server sets and page code cannot read (httpOnly); the short
   access token lives in memory only; the light/dark choice is saved on the account and follows the device when signed out; a choice made
   before sign-in travels in the link. Does not cover: the browser's own cache of files (pictures, scripts, fonts).
R11 (owner, 15 Nov 2026): "we're not using SMS or WhatsApp providers for now. Their process is too messy, it's too long."
   Covers: every message Firstwish sends goes by email. Sign-in is a code to an email, or Google; a phone number is a plain detail, never
   verified, never the key of an account. The SMS and WhatsApp ports stay declared with no adapter ("deferred by owner").
   Consequence (named): a receiver gets the link because the sender shares it (share sheet, their own WhatsApp) or by email when the sender
   gives the receiver's email. Admin Support is an email inbox; WhatsApp is a plain link to the owner's number.
R12 (owner, 15 Nov 2026): "Email sending provider and domain. Yeah, so it's going to be resend."
   Covers: Resend is the email adapter. Does not cover: the sending address (default: a firstwish address on moxnafrica.com; needs DNS records the owner adds).
R13 (owner, 15 Nov 2026): "We're not using AI to, we're not selling audios to AI ... It's basically text to speech [speech turned to text by the device,
   as the Claude app and websites do]. Then the AI figures out what the user is saying accurately."
   Covers: speaking a letter uses the browser's own dictation; only the text goes to the AI; no audio is sent to any AI and no transcription
   provider is used. Default (lead): where a browser has no dictation, the person types. Does not cover: voices recorded to PLAY inside a
   wish; those are still kept as sound files in storage.
R14 (owner, 15 Nov 2026): "payout threshold for creators ... you have to suggest on that one. Suggest what is going to work properly."
   Default (lead), owner may override: ₦5,000. Paid on the 5th of each month for what was earned up to the end of the month before; less than
   ₦5,000 rolls on to the next month. PROVISIONAL until the owner says yes; changeable in admin Prices.
R15 (owner, 15 Nov 2026): contact on the site: email "motionafrica@gmail.com. You know the way I spell motion" = moxnafrica@gmail.com (owner confirmed
   the spelling in writing, 15 Nov 2026); WhatsApp "+234 810 534 0452".
R16 (owner, 15 Nov 2026): owner will give Paystack test keys "when that time has reached" and the Anthropic key; has a DigitalOcean account; needs a
   walkthrough to get the Google sign-in client. Until then: stand-ins behind the same ports, marked NOT RUN against the real provider.
R17 (owner, 15 Nov 2026): "Did the workflow not tell you to use sonnet as builders ... Opus is damn expensive"
   Covers: EVERY agent (builders, checkers, patches, integration) runs on Sonnet, set on every spawn, as the build-orchestration
   skill says (law 2; costs.md A10: one lead, Sonnet agents). No Opus agents, no Fable agents. An Opus agent is never resumed:
   a fresh Sonnet agent picks up its branch. This replaces the "Opus or Sonnet" wording of R7.

## December 2026 (recorded 8 Dec from the journal; the exact words where the journal kept them)
R18 (owner, 27 Nov 2026): deploy the server on Railway and the web on Vercel from ccr-91b3ed11-fx445c, real providers with TEST keys; keep
   Railway's bill low. Done 1 Dec (HANDOVER.md section 5).
R19 (owner, 5 Dec 2026): every open item that needs the owner goes on ONE status page (the artifact in PROTOCOL.md section 0); every update
   ends with "This is what you need to settle: ...". The owner does not scroll back through the chat.
R20 (owner, 6 Dec 2026): "all these should be errors picked up by you and the walk agents not me or my QA team anymore ... run a thorough
   workflow ... QA now should not be to pick up issues but rather confirm humanly that everything is good, once." Also: "QA should only
   confirm, not find"; "spawn lots of checkers per section". Covers: agents find the bugs; the owner's QA team walks
   build/handover/human-confirm.md once.
R21 (owner, 6 to 7 Dec 2026): "don't change the design"; "I never want to see any bug again". Covers: a fix changes only what the finding
   names; no visible defect is left for the owner to find.
R22 (owner, 6 Dec 2026): wish actions must not be hidden behind the three dots; Studio elements must move and layer; the contrast Fix must
   clear the warning. Done and live 8 Dec.
R23 (owner, 7 Dec 2026, 13:32 UTC): "Please stop deploying, stop pushing to Vercel until everything is live. You have made so much calls to
   approve Vercel and deployment. Don't be a fool." Covers: no deploy per fix; merge and check each fix locally; the web branch is not pushed
   until every open fix is merged and checked; then ONE release (push, one Railway upload of api + worker, one Vercel deploy, one live
   check, one status page update). Keep calls that need the owner's approval (Vercel, Railway, artifact publishes) to a minimum.
R24 (owner, 8 Dec 2026): the Home tab is not the design ("There was a social media structure for home screen ... for normal accounts and
   creators ... go back, check the Git history and check what the home page actually looks like"). "Fix all this with immediate effect and
   deploy!" Covers: Home goes back to the designed social feed (web 71113ca) for every account kind; every other screen that drifted from
   its design is found by agents and rebuilt; released as soon as checked.
R25 (owner, 8 Dec 2026): "How is it even possible that with my workflow ... a builder literally messed up my layouts? ... I need my
   workflow, my skills files, the necessary ones to be updated ... check them, search for flaws based on everything we have learned ...
   optimize them, and give me the new skills, and give me the updated skills. And if there is a need for new skills ... share that."
   Covers: the lead analyses the owner's authored skills against this build's mistakes and hands back updated skills and any new ones.
R26 (owner, 8 Dec 2026): Studio text: "we try to increase the size ... a pinboard something ... then the heading just snaps and shrinks,
   becomes very small ... this was not happening before ... What else is broken? I realized letter spacing was not even working. I thought
   you tested every single thing." Covers: fix the size snap and letter spacing at their cause; a check that drives EVERY text control on
   every style; a sweep of everything that shares code with a recent fix (what else broke).
R27 (owner, 8 Dec 2026): "Be thorough about everything... documentation status on the repo because this [chat] would timeout soon."
   Covers: the repo always carries the current state, unfinished work included (build/handover/wip patches, briefs, notes), so the next
   chat loses nothing.
