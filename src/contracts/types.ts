/*
 * Firstwish shared contracts: one shape per registry resource and one request and response per registry endpoint.
 * Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it). Types only: no runtime imports, so the
 * web app can use contracts/firstwish-contracts.d.ts (npm run contracts:export) without importing the API.
 */

/** A UUIDv7 id issued by the server. */
export type Id = string;
/** An instant on the wire: ISO-8601 UTC ("2026-11-15T14:30:00.000Z"). */
export type Instant = string;
/** A calendar date: "YYYY-MM-DD" (ruling C-29). */
export type DateOnly = string;
/** A whole number of kobo (NGN). Never a float, never a formatted string. */
export type Kobo = number;
export type Currency = "NGN";
/** Money on the wire where a field carries amount and currency together. */
export interface Money {
  amount: Kobo;
  currency: Currency;
}
/** Every list: ?cursor=&limit= (1 to 50, default 20). */
export interface PaginatedList<T> {
  items: T[];
  nextCursor: string | null;
}
export interface ListQuery {
  cursor?: string;
  limit?: number;
}
/** Every error. */
export interface ErrorEnvelope {
  error: { code: string; message: string; fields?: Record<string, string>; requestId: string; /** 429 only: the true wait in seconds (same as Retry-After). */ retryAfterSeconds?: number };
}
/** A response with no body fields. */
export type Empty = Record<string, never>;
/** 204 No Content: an endpoint whose registry response is null answers with no body (Q12). */
export type NoContent = void;
/** What every payment start returns about the payment it opened (Q12, DEC-139). */
export interface PaymentStart {
  reference: string;
  state: Payment["status"];
  amountKobo: Kobo;
  /** The provider's checkout page the payer goes to. */
  authorizationUrl: string;
}
/** A payment start: the payment, beside what it buys (null until the verified payment fulfils it). */
export interface PaymentStarted<T> {
  payment: PaymentStart;
  item: T | null;
}
/** A start that may cost nothing (E-228: the Pass covers the keep): payment is null then. */
export interface PaymentStartedOrCovered<T> {
  payment: PaymentStart | null;
  item: T | null;
}

/** One earning line of the numbers page (FB2): the key staff set targets by, the words staff read, and the kobo earned. */
export interface NumbersLine {
  line: NumbersTarget["line"];
  name: string;
  definition: string;
  amount: Kobo;
}
/** E-5. */
export interface HandleCheck {
  free: boolean;
  problem?: string;
}
/** E-57, E-58. */
export interface FollowResponse {
  handle: string;
  following: boolean;
}
/** E-155, E-156. */
export interface SaveResponse {
  saved: boolean;
  counts: Record<string, number>;
}
/** E-142, E-143. */
export interface ReactResponse {
  reaction: Reaction | null;
  counts: { reactions: number; saves: number };
}
/** E-166. */
export interface ShareResponse {
  url: string;
  title: string;
  text: string;
}
/** E-60: the invoice file. */
export interface InvoiceFile {
  name: string;
  type: "text/html";
  text: string;
}
/** E-171, E-172. */
export interface ShootFilesAdded {
  shoot: Shoot;
  added: number;
  previews: number;
}
/** E-132 (LL2, DEC-182): the reaction as kept and how many of each reaction the wish holds. Never the sender's wish. */
export interface ReactionResult {
  reaction: string;
  counts: Record<string, number>;
}
/**
 * E-134 (LL2, DEC-182): ok with a token (and when it stops working) once a passcode or an answer was right; an unprotected wish
 * answers ok alone. The page sends the token back in the x-unlock-token header.
 */
export type UnlockResult = { ok: true; token?: string; expiresAt?: Instant } | { ok: false; error: string };
/** E-15, E-16 (shape in the registry note of E-15). */
export interface StyleChange {
  base?: string;
  theme?: unknown;
  scenes?: Record<string, unknown>;
  made?: unknown;
  tags?: unknown;
  ops?: unknown[];
  said: string[];
  credits: number;
}
/** E-20, E-53, E-159 (T1, DEC-150): a sign-in or a refresh. The refresh token is only in the httpOnly cookie. */
export interface AuthResult {
  /** The access token the web app keeps in memory only (R10). */
  accessToken: string;
  accessExpiresAt: Instant;
  /** true when this sign-in made the account (the web app shows Welcome). */
  isNew: boolean;
  session: { id: Id; expiresAt: Instant };
  /** E-53 only: the path the Google sign-in started from. */
  returnTo?: string;
}
/** E-176, E-234 (S5, DEC-148): a staff sign-in or a staff refresh. The refresh token is only in the httpOnly staff cookie. */
export interface StaffAuthResult {
  staff: StaffAccount;
  accessToken: string;
  accessTokenExpiresAt: Instant;
}
/** E-54 (T2, DEC-151): where the browser goes to sign in with Google. */
export interface GoogleStart {
  url: string;
}
/** A read that returns every row in ONE answer, no paging (X28, DEC-166): nextCursor is always null. */
export interface AllList<T> {
  items: T[];
  nextCursor: null;
}
/** UploadTicket.upload (X20, DEC-163): the signed PUT. It binds the content type and length (X26). */
export interface SignedUpload {
  url: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresAt: Instant;
}
/** One priced line of a quote (X13, DEC-160). */
export interface QuoteLine {
  sku: string;
  name: string;
  qty: number;
  /** The list price of one. */
  listKobo: Kobo;
  /** The price charged for one at the quote's moment. */
  unitKobo: Kobo;
  /** unitKobo times qty. */
  totalKobo: Kobo;
  discounted: boolean;
}
/** E-213 (X13, DEC-160): ONE quote for a ticket and its extras, priced by the server from the price book. */
export interface TicketQuote {
  /** The price-book version the quote used. */
  version: number;
  versionId: Id;
  lines: QuoteLine[];
  totalKobo: Kobo;
  listTotalKobo: Kobo;
  /** IL3: with `wish` named: every ticket of the book, whether it can be bought for that wish now and the server's words when not. Absent without `wish`. */
  tickets?: TicketOfferState[] | null;
}
/** IL3: one ticket in the offers read. `reason` is the refusal's code (the start answers the same) and `words` the sentence to show; both null when it can be bought. */
export interface TicketOfferState {
  ticket: string;
  name: string;
  canBuy: boolean;
  reason: string | null;
  words: string | null;
  priceKobo: Kobo;
  listKobo: Kobo;
}
/** E-125 (X14, DEC-161): the public price book, paged by ?cursor=&limit=. */
export interface PriceBook {
  version: number;
  items: Price[];
  promotion: Promotion | null;
  lifecycle: LifecycleConfig | null;
  entitlements: Entitlements;
  /** HW4 (R14): the creators' payout threshold and day, with the PROVISIONAL mark; null when the book has none */
  payout: PayoutSetting | null;
  nextCursor: string | null;
}
/** HW4 (R14): the payout setting the price book serves and the payout run acts on. */
export interface PayoutSetting {
  thresholdKobo: Kobo;
  /** the day of the month the payout run starts (1 to 28) */
  day: number;
  /** the day in words: "the 5th of each month" */
  schedule: string;
  /** PROVISIONAL until the owner confirms (CONFIRMED) */
  status: string;
  provisional: boolean;
}
/** E-225 (CC1, DEC-170): a saved draft: the version to send with the next write, and when this one landed. */
export interface WishSaved {
  version: number;
  updatedAt: Instant;
}
/** One row an import left out (BB8, DEC-169): its position in the pasted rows (1 is the first) and why. */
export interface PeopleImportSkipped {
  row: number;
  reason: string;
  /** the field that was refused (API-BASE-6) */
  field?: string;
}
/** E-121 (BB8, DEC-169): how many people were added and which rows were skipped. */
export interface PeopleImportResult {
  added: number;
  skipped: PeopleImportSkipped[];
  /** HR5: one entry for every row sent, in order: accepted, or refused with the field and the words; a person twice is a duplicate */
  rows: PeopleImportRow[];
}
/** HR5: what became of one row of an import. */
export interface PeopleImportRow {
  row: number;
  state: "accepted" | "refused" | "duplicate";
  /** the field that was refused: name, birthday, start, phone or row */
  field?: string;
  reason?: string;
}
/** E-19: the registry names the response SignInCode and gives no fields. */
export type SignInCode = Record<string, unknown>;
/** E-202 (DEC-65): a read view of a live StudioStyle with its submission. */
export type SubmittedStyle = StudioStyle & { submission?: StyleSubmission | null };
/** A support thread with its messages: what E-207, E-208, E-209 and the contact page answer (YY3). */
export type ThreadDetail = SupportThread & { messages: SupportMessage[] };
/** E-133 without a code: the code was mailed, nothing is filed yet (QQ1). */
export interface TakeDownSent {
  sent: true;
  expiresAt: Instant;
}
export type TakeDownResult = Report | TakeDownSent;
/** What the creator's earnings list carries beside the page (WW7). */
export interface RoyaltySummary {
  thisMonthKobo: Kobo;
  waitingKobo: Kobo;
  sendingKobo: Kobo;
  paidKobo: Kobo;
  byStyle: { styleSlug: string; amountKobo: Kobo }[];
}
/** E-154: the creator's accruals and reversals, newest first, with the summary (WW7). */
export interface RoyaltyEarnings extends PaginatedList<RoyaltyAccrual> {
  summary: RoyaltySummary;
  /** The payout bank account now on file (number masked), or null when none is set. */
  bank?: BankAccount | null;
}

/** Account: table. written by E-3, E-7, E-9, E-11 and server:sessions; the person's account (sessions declaration Me); erase really removes personal fields, so name, contact (the email, S-27), phone, bio and handle are nullable in storage */
export interface Account {
  action: "ban" | "lift" | "erase";
  /** HR3 (E-6, E-7): the business the person owns and every business they are a login of, owner first: id, name, role and the login's state */
  businesses?: Array<{ id: string; name: string; role: "owner" | "login"; state: "owner" | "invited" | "active" | "removed" }>;
  /** HW2 (E-6, E-7): the creator's profile picture, read through a signed address; null when there is none */
  picture?: { fileId: string; url: string; expiresAt: Instant; variants?: PictureSize[] } | null;
  ban?: Record<string, unknown> | null;
  bio?: string | null;
  business: string;
  contact: string;
  creator: boolean;
  dates: unknown[];
  email: string;
  erased: boolean;
  handle: string;
  here: string;
  id: string;
  joined: string;
  lastSide: string;
  mode: "light" | "dark" | "system";
  name: string;
  pass?: { active: boolean; endsAt: Instant } | null;
  phone: string;
  pro?: Record<string, unknown> | null;
  reason: string;
  record: unknown[];
  side: unknown;
  sides: Array<"person" | "creator" | "business">;
  space?: "me" | "business" | "creator" | null;
  timeZone?: string | null;
  wishCount: number;
  wishes: unknown[];
}

/** AiRequest: table. written by E-12..E-16 and server:ai-writing (one row per AI request, credits charged) */
export interface AiRequest {
  accountId?: string | null;
  ask?: string | null;
  base?: string | null;
  createdAt: Instant;
  creditsSpent: number;
  description?: string | null;
  fileIds?: unknown[] | null;
  id: string;
  inputFileId?: string | null;
  inputTokens?: number | null;
  instruction?: string | null;
  kind: "letter-from-voice" | "reasons-from-voice" | "photo-pick" | "studio-draft" | "studio-change";
  made?: unknown;
  model: string;
  output?: Record<string, unknown> | null;
  outputTokens?: number | null;
  prompt?: string | null;
  status: "queued" | "done" | "failed";
  styleId?: string | null;
  target?: Record<string, unknown> | null;
  transcript?: string | null;
  voiceFileId?: string | null;
  wishId?: string | null;
}

/** ApprovedDate: table. the dates a business has approved for its people, read by GET /v1/business/approved-dates and written by POST and DELETE /v1/business/approved-dates (BB1, DEC-168); each row is one business's */
export interface ApprovedDate {
  key: string;
}

/** AuditEntry: table. written by server:audit-log in the same transaction as every staff change (DEC-117); append-only, no update (database trigger) */
export interface AuditEntry {
  action: string;
  actorId?: string | null;
  actorType: "staff" | "account" | "system";
  after?: Record<string, unknown> | null;
  at: Instant;
  before?: Record<string, unknown> | null;
  by: string;
  createdAt: Instant;
  from: unknown;
  href?: string | null;
  id: string;
  ip?: string | null;
  reason?: string | null;
  requestId: string;
  section: string;
  subjectId: string;
  subjectType: string;
  what: string;
}

/** AuthCode: table. written by E-19, E-20 and server:auth-codes (one-time sign-in codes, hashed) */
export interface AuthCode {
  attempts: number;
  channel: "email";
  code: string;
  codeHash: string;
  consumedAt?: Instant | null;
  contact: string;
  createdAt: Instant;
  destination: string;
  expiresAt: Instant;
  id: string;
  ip?: string | null;
  mode: "up" | "in";
  purpose: "sign-in" | "confirm-email" | "staff-sign-in";
  via: "email";
}

/** Ban: table. written by E-21 and server:moderation */
export interface Ban {
  accountId: string;
  by: string;
  createdAt: Instant;
  id: string;
  reason: string;
  scope: "publishing" | "account";
  until?: Instant | null;
}

/** BankAccount: table. written by E-22 (a creator's payout bank account) */
export interface BankAccount {
  accountNumber: string;
  bankCode: string;
  /** The bank's name for its code, as the creator sees it. */
  bankName?: string;
}

/** Business: table. written by E-9 (set up) and E-26 (brand); a business side of an account; brand is embedded JSON (Brand) */
export interface Business {
  allowance: number;
  business: string;
  id: string;
  invoices: Kobo;
  logins: unknown[];
  month: string;
  name: string;
  ownerName: string;
  pack: number;
  packEnds?: Instant | null;
  person: string;
  plan: string;
  record: unknown[];
  renews?: Instant | null;
  rolled: number;
  since: Instant;
  used: number;
  vault: Kobo;
  vaultUsedGb: number;
  wishes: unknown[];
  brand?: Record<string, unknown> | null;
}

/** ChapterSpec: config. the chapter catalogue served by GET /v1/chapter-specs; staff keep it */
export interface ChapterSpec {
  ask?: Record<string, unknown> | null;
  heading?: string | null;
  line: string;
  rule: string;
  title: string;
  type: unknown;
  why?: string | null;
}

/** ClientWish: table. written by E-30, E-32, E-33 (a business's wish for a client) */
export interface ClientWish {
  client: string;
  createdAt: Instant;
  day: DateOnly;
  endsAt?: Instant | null;
  from: string;
  hearts: unknown[];
  id: string;
  key: string;
  kind: string;
  madeOwn?: boolean | null;
  no: string;
  occasion: string;
  openedAt?: Instant | null;
  reveal?: Record<string, unknown> | null;
  /** DF3: how many frames the reveal holds (the pictures of the sent set); on the one-wish read and the list, only for a wish with a reveal */
  frames?: number;
  /** DF3: the Vault shoot the reveal came from, when it still exists in the caller's own business (the Vault opens it for every login of the business); only on the one-wish read */
  vaultShoot?: string | null;
  /** HR4: the day (date only) the wish a removed draft took goes back to the business's pack: the day its restore window ends; absent unless the draft is removed and waiting */
  returnsToPackOn?: DateOnly | null;
  sample?: boolean | null;
  sentAt: Instant;
  set: "proofs" | "finals";
  shoot: string;
  wish: string;
  wishId?: string | null;
}

/** HW2: one file a Studio style holds, read through a signed address (url is null while the file is not ready to be read). */
export interface StyleFile {
  fileId: string;
  purpose: StoredFile["purpose"];
  kind: "image" | "sound" | "model" | "video";
  contentType: string;
  bytes: number;
  status: StoredFile["status"];
  /** II2 (DEC-303): the plain words of a refusal when status is rejected, else null */
  reason: string | null;
  url: string | null;
  expiresAt: Instant | null;
  /** IM4 (DEC-330): a picture's sizes (w320, w768, w1600); left out for a file that is not a picture */
  variants?: PictureSize[];
  createdAt: Instant;
}
/** HW2: the files of the style a wish is played in (the style is approved), those that passed screening. */
export interface StyleFiles {
  style: string;
  items: StyleFile[];
  /** II1 (DEC-302): the approved document of the wish's Studio style, as the creator's own read types it; null for a house style or one never approved */
  document: StudioStyle | null;
}
/** HW7: a wish as the staff lists and details read it: number, state and term, never its words or photos. */
export interface StaffWish {
  no: string;
  link: string;
  forName: string;
  person: string;
  kind: string;
  occasion: string;
  ticket: string;
  extras: string[];
  state: string;
  opensAt: string;
  endsAt?: Instant;
  isPublic: boolean;
  timeline: Array<{ at: Instant; what: string; by?: string; reason?: string }>;
}
/** HW7: a person as the staff person screen reads it (contact masked). */
export interface StaffPerson {
  id: string;
  name: string;
  phone: string;
  email: string;
  contact: string;
  joined: Instant;
  sides: Array<{ side: string; name: string }>;
  pass: { active: boolean; endsAt: Instant } | null;
  ban: { at: Instant; by: string; reason: string } | null;
  erased: boolean;
  wishCount: number;
  record: Array<{ at: Instant; what: string; by?: string; reason?: string }>;
}
/** HW7: one line of a payment. */
export interface PaymentLine {
  sku: string;
  name: string;
  qty: number;
  unitKobo: Kobo;
  totalKobo: Kobo;
}
/** HW7: what a payment's start request named. */
export interface PaymentRequestView {
  purpose?: string;
  subjectId?: string;
  id?: string;
  key?: string;
  plan?: string;
  packs?: number;
  ticket?: string;
  title?: string;
  way?: string;
}
/** HW7: one place the ledger and the provider differ. */
export interface LedgerDiff {
  kind: "provider_only" | "ours_only" | "amount_differs";
  reference: string;
  oursKobo: Kobo;
  theirsKobo: Kobo;
}
/** HW7: a figure counted for a kind, an occasion, a style or a keep length. */
export interface NumbersCount {
  key: string;
  name: string;
  count: number;
  paid?: number;
}
/** HW7: wishes opened on one day. */
export interface NumbersOpenDay {
  day: DateOnly;
  count: number;
}
/** HW7: what one style earned in a payout's month. */
export interface PayoutStyleRow {
  styleSlug: string;
  amountKobo: Kobo;
}
/** HW7: an email sent about a wish, as staff read it. */
export interface StaffWishMessage {
  id: string;
  what: string;
  channel: "email";
  to: string;
  state: string;
  at: Instant;
  wish: string;
}
/** HW7: a payment as the staff wish and person screens list it. */
export interface StaffPaymentRow {
  ref: string;
  what: string;
  line: string | null;
  amount: Kobo;
  state: string;
  at: Instant;
  person: string;
  wish?: string;
}

/** ConciergeOrder: table. written by E-34, E-35, E-39, E-40 and server:concierge-orders */
export interface ConciergeOrder {
  accountId: string;
  amount: Kobo;
  brief: string;
  businessId?: string | null;
  count: number;
  createdAt: Instant;
  deliverBy?: Instant | null;
  due: unknown[];
  dueAt?: Instant | null;
  from: string;
  id: string;
  invoiceId?: string | null;
  kind: "single" | "list";
  makerId?: string | null;
  makerName: string;
  names: unknown[];
  namesFileId?: string | null;
  nextDate?: Instant | null;
  occasion: string;
  /** DRIFT-FIX-2C: staff reads only (never on the buyer's own read) */
  paidAt?: Instant | null;
  givenAt?: Instant | null;
  deliveredAt?: Instant | null;
  cancelledAt?: Instant | null;
  paymentId?: string | null;
  /** HY4 (DEC-257): the provider reference of the order's payment; in the answer for ops and owner only */
  paymentReference?: string | null;
  person?: string | null;
  placed: Instant;
  quoteKobo?: Kobo | null;
  reason: string;
  record: unknown[];
  reportFileId?: string | null;
  rush: boolean;
  shape: string;
  state: "placed" | "quoted" | "paid" | "given" | "making" | "delivered" | "cancelled" | "refunded";
  status: "brief" | "quoted" | "paid" | "given" | "making" | "delivered" | "cancelled" | "refunded";
  to: Instant;
  updatedAt: Instant;
  wishIds: unknown[];
}

/** ContactReveal: view. a person's phone and email, answered once to staff with a reason (FB1, DEC-201) */
export interface ContactReveal {
  email: string;
  phone: string;
}

/** Creator: table. the public creator profile, 1:1 with an account (DEC-76); credits, plan and signed are written by payment fulfilment (E-91, E-93, E-94) */
export interface Creator {
  bank?: Record<string, unknown> | null;
  counts: Record<string, unknown>;
  credits: number;
  earned: Kobo;
  following: boolean;
  handle: string;
  house?: boolean | null;
  href: string;
  id: string;
  img?: string | null;
  /** IM4 (DEC-330): the sizes of the profile picture that `img` addresses (w320, w768, w1600) */
  imgVariants?: PictureSize[];
  line: string;
  name: string;
  own?: boolean | null;
  payoutMonths?: Array<{ month: string; earnedKobo: number; payoutStatus: "pending" | "sent" | "succeeded" | "failed" | null; due: boolean }>;
  person: string;
  plan: string;
  signed: boolean;
  styles: Record<string, unknown>;
}

/** CreatorOffer: view. creator plan prices and shares read from the price book (DEC-96) */
export interface CreatorOffer {
  addons: Kobo;
  derivativeShare: unknown;
  includedAiCredits: unknown;
  monthlyFromHundredWishes: Kobo;
  plans: Kobo;
  reviewsPerMonth: unknown;
  royaltyPerPaidWish: Kobo;
  royaltyPercent: number;
}

/** CreatorState: table. written by E-44 and server:ai-writing (a creator's credits and reviews left) */
export interface CreatorState {
  accountId: string;
  credits: number;
  extraReviews: number;
  on: boolean;
  packs: number;
  periodEndsAt?: Instant | null;
  plan: string;
  renews: Instant;
  reviewsLeft: number;
  signed: boolean;
  /** HW3: the end of the Creator plan's paid time (null on the Open plan) and its Lagos day */
  planUntil?: Instant | null;
  planEndsOn?: DateOnly | null;
  /** HW3: the plan was moved to Open and runs to planUntil without renewing */
  planEnding?: boolean;
  /** HW3: the end of Signed's paid time (null when Signed is off) and its Lagos day */
  signedUntil?: Instant | null;
  signedEndsOn?: DateOnly | null;
  /** HW3: Signed was turned off and runs to signedUntil without renewing */
  signedEnding?: boolean;
}

/** DateRow: table. written by E-46, E-47 (a person's remembered dates) */
export interface DateRow {
  count: number;
  date: DateOnly;
  days: number;
  for?: string | null;
  id: string;
  key: string;
  name: string;
  person: unknown;
  what: string;
  who: string;
  years: number;
}

/** DayPick: table. written by E-49 (staff pick for a day on Now showing) */
export interface DayPick {
  date: DateOnly;
  pick?: Record<string, unknown> | null;
  reason: string;
  wish: string;
}

/** EarningsSummary: view. totals over royalty accruals and payments for a period (DEC-67); E-50 is a read */
export interface EarningsSummary {
  count: number;
  from: Instant;
  grossKobo: Kobo;
  line: string;
  period: string;
  to: Instant;
}

/** EndingPurpose: config. the ending catalogue served by GET /v1/ending-purposes; staff keep it */
export interface EndingPurpose {
  id: string;
  /** the line a person reads under the name */
  line: string;
  /** the name a person reads (API-BASE-6) */
  name: string;
  /** the purpose's own word: wish, question, reveal, date, credits or close (API-BASE-6) */
  slug: string;
}

/** Entitlements: config. price-book declaration: what each ticket, plan and pass includes; changed by staff as part of a price-book version */
export interface Entitlements {
  conciergePassDiscountPercent: number;
  creator: Record<string, unknown>;
  keepsakeExtrasCeilingKobo: Kobo;
  passUpgrades: number;
  passWishes: number;
  /** W148: the fewest photos a wish asks for before the maker goes on, by kind and by `kind/occasion` where an occasion differs (the server holds the numbers; the web types none) */
  photoLeast: Record<string, number>;
  pro: Record<string, unknown>;
  tickets: Record<string, unknown>;
  vatRate: unknown;
}

/** Event: table. written by E-52 and server:analytics-events (raw app events) */
export interface Event {
  accountId?: string | null;
  amountKobo?: Kobo | null;
  at: Instant;
  id: string;
  kind?: string | null;
  line?: "tickets" | "extras" | "keeps" | "pass" | "pro" | "vault" | "concierge" | "creator" | null;
  name: "preview-started" | "preview-finished" | "paid" | "opened" | "kept" | "published" | "style-previewed" | "plan-bought" | "pass-bought" | "vault-billed" | "concierge-paid" | "creator-plan-bought";
  props: Record<string, unknown>;
  styleSlug?: string | null;
  wishId?: string | null;
}

/** ExternalIdentity: table. written by E-53..E-56 and server:google-identity (a Google sign-in linked to an account) */
export interface ExternalIdentity {
  accountId: string;
  code: string;
  createdAt: Instant;
  email?: string | null;
  emailVerified: boolean;
  id: string;
  provider: "google";
  returnTo: string;
  state: string;
  subject: string;
}

/** Extra: view. extras and their prices per ticket, read from the price book (DEC-96) */
export interface Extra {
  keepsake: string;
  moment: string;
  name: string;
  premiere: string;
  price: Kobo;
  signature: string;
}

/** Follow: table. written by E-57, E-58 (an account follows a creator) */
export interface Follow {
  handle: string;
}

/** Invoice: table. a business invoice issued for a paid plan or pack; listed by E-59, the file built from it by E-60 */
export interface Invoice {
  amount: Kobo;
  date: Instant;
  id: string;
  key: string;
  lines?: Record<string, unknown> | null;
  no?: string | null;
  vat: Kobo;
  what: string;
}

/** Job: table. written by E-62 and server:jobs (timed work definitions and state); one row per job type and subject key (CC4), a second schedule moves the same row */
export interface Job {
  attempts: number;
  createdAt: Instant;
  id: string;
  runAt: Instant;
  status: "scheduled" | "running" | "succeeded" | "failed" | "dead" | "cancelled";
  subjectId: string;
  type: "open-wish" | "rest-wish" | "erase-wish" | "restore-window-end" | "erase-now" | "send-notice" | "send-message" | "make-image-sizes" | "screen-file" | "render-video" | "make-qr-card" | "abandon-payment" | "reconcile-ledger" | "pass-period" | "plan-period" | "creator-period" | "vault-billing" | "royalty-accrual" | "payout-run" | "style-level-review" | "upload-cleanup" | "clean-link-hits" | "check-style-submission";
}

/** JobRun: table. written by server:jobs (a recorded run of a job) */
export interface JobRun {
  changed?: Record<string, unknown> | null;
  error?: string | null;
  finishedAt?: Instant | null;
  id: string;
  jobId: string;
  outcome: "succeeded" | "failed" | "skipped";
  startedAt: Instant;
}

/** LedgerDay: view. one day of ledger totals against the provider's settlement */
export interface LedgerDay {
  day: Instant;
  /** HW7: where the ledger and the provider differ for this day */
  diffs: LedgerDiff[];
  ours: Kobo;
  oursCount: number;
  theirs: number;
  theirsCount: number;
}

/** LedgerEntry: table. written by server:ledger and E-65; append-only (no update or delete: database trigger) */
export interface LedgerEntry {
  account: "customer-cash" | "provider-clearing" | "revenue-tickets" | "revenue-extras" | "revenue-keeps" | "revenue-pass" | "revenue-pro" | "revenue-vault" | "revenue-concierge" | "revenue-creator" | "vat-payable" | "provider-fees" | "refunds" | "royalties-payable" | "payouts";
  amountKobo: Kobo;
  createdAt: Instant;
  currency: "NGN";
  direction: "debit" | "credit";
  from: Instant;
  id: string;
  journalId: string;
  memo: string;
  paymentId?: string | null;
  payoutId?: string | null;
  refundId?: string | null;
  to: Instant;
}

/** LifecycleConfig: config. one row of lifecycle terms served inside the public price book (DEC-70); staff change it */
export interface LifecycleConfig {
  HOLD_DAYS: number;
  KEEPS: Kobo;
  OFF: number;
  OFF_LINE: unknown;
  RESTORE_DAYS: number;
  TERM_DAYS: Record<string, unknown>;
  eraseWithin: string;
  friendMessagesMax: number;
  keepsakeExtrasCeiling: Kobo;
  maxPhotos: number;
  /** HW6: the most one picture, poster, cover or profile picture may weigh (bytes); the upload check reads the same number */
  photoMaxBytes: number;
  /** HW6: the most one Studio sound may weigh (bytes) */
  soundMaxBytes: number;
  /** HW6: the most one Studio 3D model may weigh (bytes) */
  modelMaxBytes: number;
  /** HW6: hours within which one Concierge wish is delivered after payment; the Concierge code reads the same number */
  conciergeDeliveryHours: number;
  /** HW6: days after its open time that a sealed wish nobody opens is put to rest (it is erased after the resting hold, HOLD_DAYS); an erase itself happens at once and has no period (HX2); the lifecycle reads the same number */
  unopenedDays: number;
  /** IE3: days after an order that was never paid last changed that the files given with it are removed (PROVISIONAL: the owner may change it); the sweep reads the same number */
  conciergeFilesDays: number;
  noticeBeforeTermEnds: string;
  restingHoldMonths: number;
  restoreWindow: string;
  restoreWindowDays: number;
  termRestWindow: string;
}

/** Login: table. written by E-67, E-68 (a business's member logins) */
export interface Login {
  contact: string;
  id: string;
  overPlan: boolean;
  status: string;
}

/** Maker: view. staff with the maker role and their open Concierge orders */
export interface Maker {
  id: string;
  name: string;
  open: number;
}

/** MessageDelivery: table. written by E-70, E-72, E-73 and server:messages-email; II3: idempotencyKey is unique, so one key is one email (the advisory lock is gone) */
export interface MessageDelivery {
  at: Instant;
  attempts: number;
  channel: "email";
  costKobo?: Kobo | null;
  createdAt: Instant;
  error?: string | null;
  id: string;
  idempotencyKey: string;
  providerMessageId?: string | null;
  purpose: "auth-code" | "wish-delivery" | "opened" | "term-notice" | "anniversary" | "date-reminder" | "publish-notice" | "pass" | "plan" | "invite" | "receipt" | "support" | "sealed" | "opens";
  reason: string;
  resent?: unknown;
  state: string;
  status: "queued" | "sending" | "sent" | "delivered" | "failed" | "dropped" | "bounced" | "complained";
  templateKey: string;
  to: string;
  updatedAt: Instant;
  vars: Record<string, unknown>;
  what: string;
  wish?: string | null;
}

/** MessageTemplate: config. message wording kept by staff (messages-email declaration) */
export interface MessageTemplate {
  approvedRef?: string | null;
  body: string;
  channel: string;
  editedAt?: Instant | null;
  editedBy?: string | null;
  key: string;
  locale: string;
  name: string;
  placeholders: unknown[];
  subject: string;
  version: number;
}

/** Moment: config. the opening and ending scene catalogue served by GET /v1/moments; field definitions stay in the web app (DEC-82) */
export interface Moment {
  dimension?: string | null;
  fields?: Record<string, unknown> | null;
  from?: string | null;
  id: string;
  kind: string;
  kinds?: unknown[] | null;
  level?: string | null;
  line: string;
  name: string;
  occasions?: Record<string, unknown> | null;
  quiet?: boolean | null;
  serves?: unknown[] | null;
  slug: string;
  source: unknown;
  tags: Record<string, unknown>;
}

/** SampleWish: config. the designed sample wishes the style previews play, one per kind and occasion, served by GET /v1/sample-wishes (IJ1, DEC-309, DEC-312); seeded once from the web, then owned here; never a wish (DEC-310). It carries every field of an open PublicWishView (E-129) but the slug, with the same names and types, so a preview plays it with no second code path (the ab16 spec checks it is assignable to Omit<PublicWishView, 'slug'> and that its keys are a real open wish's) */
export interface SampleWish {
  call: string;
  /** the designed words, as the maker keeps a wish's content; content.files is the same list as files */
  content: Record<string, unknown>;
  /** the day the sample's cover shows, as the designed source writes it, e.g. 07 · 11 · 2026; text, not an instant */
  date: string;
  /** {role, url}: the site's own picture paths, as the public wish read lists a wish's photos */
  files: Array<{ role: string; url: string }>;
  /** OW1 (DEC-332): what friends gave through a gather link; a sample has none, so always the empty list (the same shape as an open wish's) */
  friends: [];
  kind: string;
  occasion: string;
  occasionName: string;
  openable: true;
  /** an instant already past, so a preview always opens */
  opensAt: Instant;
  /** the same pictures as plain paths on the site, /img/aisha-N.webp */
  photos: string[];
  receiverName: string;
  /** always true: this is a sample, never a person's wish */
  sample: true;
  state: "open";
  /** the instant the sample opens at (its opensAt) */
  openedAt: Instant;
  endsAt: null;
  opening: null;
  keepOffer: null;
  /** now, as the public wish read gives it */
  serverTime: Instant;
  /** "": the preview names the style */
  styleSlug: "";
  /** the zone a new wish takes (Africa/Lagos) */
  timeZone: string;
  wishNo: null;
  house: false;
}

/** Notice: table. written by E-76 and server:notices */
export interface Notice {
  accountId?: string | null;
  body: string;
  createdAt: Instant;
  dateRowId?: string | null;
  deliveryId?: string | null;
  dueAt: Instant;
  edited?: Record<string, unknown> | null;
  id: string;
  key: string;
  kind: "opened" | "term-ends-soon" | "anniversary" | "date-reminder-7d" | "date-reminder-1d" | "pass-ends-soon" | "pass-ended" | "plan-renewal" | "plan-ended" | "publish-notice";
  name: string;
  reason: string;
  status: "scheduled" | "sent" | "skipped" | "cancelled";
  subject: string;
  to: string;
  when: string;
  wishId?: string | null;
}

/** NoticePrefs: table. written by E-78 (an account's notice choices) */
export interface NoticePrefs {
  channel: "email";
  muted: unknown[];
  /** YOU-A4: the messages a person can turn off, from the server's catalog (the sign-in code, receipts and legal mails are not in it). */
  kinds?: { key: string; label: string; when: string; audience: string }[];
}

/** Numbers: view. figures worked out by the server (DEC-113); each line's target is read from NumbersTarget, null when no target is set (DEC-132, which closes HALT-1) */
export interface Numbers {
  days: number;
  keeps: NumbersCount[];
  kinds: NumbersCount[];
  lines: NumbersLine[];
  occasions: NumbersCount[];
  /** HW7: wishes opened, a count for each day */
  opens: NumbersOpenDay[];
  paid: number;
  period: string;
  previews: number;
  styles: NumbersCount[];
  /** HW7: the monthly target of each money line, null where none is set */
  targets: Record<string, Kobo | null>;
}

/** NumbersTarget: config. monthly targets per money line that staff set by E-80 (DEC-132); one row per line and period, no seed rows (no target set reads null) */
export interface NumbersTarget {
  line: "tickets" | "extras" | "keeps" | "pass" | "pro_plans" | "vault_space" | "concierge" | "creator_plans";
  period: "month";
  setAt: Instant;
  setBy: string;
  targetKobo: Kobo;
}

/** OpeningDef: config. the opening catalogue served by GET /v1/opening-defs; staff keep it */
export interface OpeningDef {
  fields: Record<string, unknown>;
  id: string;
  /** the id the maker and a wish's opening use: sealed, countdown, passcode, question, presents or open (API-BASE-6) */
  slug: string;
  line: string;
  lock: string;
  name: string;
}

/** Overview: view. the admin overview worked out by the server (DEC-113) */
export interface Overview {
  day: string;
  failedMessages: unknown[];
  failedPayments: unknown[];
  queues: unknown[];
  takings: Record<string, unknown>;
  today: Record<string, unknown>;
}

/** PassMembership: table. a Pass bought by an account, granted by payment fulfilment E-104 (DEC-94); read by E-83 */
export interface PassMembership {
  amount: Kobo;
  endsAt?: Instant | null;
  live: boolean;
  since?: Instant | null;
  upgradesLeft: number;
  upgradesTotal: number;
  upgradesUsed: number;
  validUntil: unknown;
  way: string;
  wishesLeft: number;
  wishesTotal: number;
  wishesUsed: number;
}

/** PassOffer: view. the Pass offer read from the price book (DEC-96) */
export interface PassOffer {
  items: unknown[];
  name: string;
  off: string;
  price: Kobo;
  term: string;
  upgrades: number;
  was: Kobo;
  wishes: number;
}

/** Payment: table. written by E-86, E-87, E-88 and server:payments */
export interface Payment {
  accountId?: string | null;
  amountKobo: Kobo;
  at: Instant;
  businessId?: string | null;
  channel?: string | null;
  createdAt: Instant;
  currency: "NGN";
  feeKobo?: Kobo | null;
  id: string;
  idempotencyKey: string;
  line: string;
  /** HW7: what the payment was for, one entry per price-book line */
  lines: PaymentLine[];
  /** HW7: what the buyer asked for, as the start request named it (no money in it) */
  options: { request?: PaymentRequestView };
  payerContact?: string | null;
  person: string;
  personName: string;
  priceBookVersion: number;
  provider: "paystack";
  providerReference: string;
  purpose: "ticket" | "extra" | "upgrade" | "keep" | "pass" | "pro-plan" | "wish-pack" | "vault-space" | "concierge" | "creator-plan" | "signed" | "credit-pack" | "extra-review";
  reason: string;
  record: Kobo;
  ref: string;
  reference: string;
  state: string;
  status: "started" | "pending" | "succeeded" | "failed" | "abandoned" | "refunded" | "partly-refunded";
  subjectId?: string | null;
  title: string;
  updatedAt: Instant;
  verifiedAt?: Instant | null;
  way: "card" | "transfer" | "ussd";
  what: string;
  wish?: string | null;
}

/** Payout: table. written by E-114, E-115 and server:royalties-payouts */
export interface Payout {
  amountKobo: Kobo;
  bankAccountId: string;
  carried: Kobo;
  createdAt: Instant;
  creatorId: string;
  earned: Kobo;
  handle: string;
  id: string;
  month: string;
  name: string;
  paid?: { decision: string; at: Instant | null; reason: string } | null;
  payDay: string;
  providerReference?: string | null;
  reason: string;
  /** HW7: what each style earned in the month */
  rows: PayoutStyleRow[];
  state: string;
  status: "pending" | "sent" | "succeeded" | "failed";
  threshold: Kobo;
  total: Kobo;
}

/** Person: table. written by E-118..E-121 (a business's client people) */
export interface Person {
  birthday: DateOnly;
  id: string;
  name: string;
  phone: string;
  rows: unknown[];
  start: DateOnly;
  team: string;
}

/** PersonDetail: view. staff view of one account with its payments and wishes (DEC-113) */
export interface PersonDetail {
  payments: StaffPaymentRow[];
  person: StaffPerson;
  wishes: StaffWish[];
}

/** PlayWish: view. a wish and its content for playing in the app */
export interface PlayWish {
  /** the wish's content with `files`: each {fileId, role, url, expiresAt, variants?}; a photo carries its sizes (IM4, DEC-330) */
  data: Record<string, unknown>;
  wish: { id: string; no: string | null; kind: string; occasion: string; styleSlug: string; receiverName: string | null };
}

/** Price: config. price-book lines in kobo (price-book declaration); staff change them by E-124 as a new version */
export interface Price {
  changed?: boolean | null;
  conciergeDeliveryHours?: number | null;
  conciergeSingleWish?: Kobo | null;
  confirmation?: { provisional: boolean; confirmedBy: "owner" | null; confirmedAt: Instant | null } | null;
  discountable: boolean;
  from?: string | null;
  group?: string | null;
  items?: unknown[] | null;
  key: string;
  kind: "naira" | "date" | "bytes" | "hours" | "days";
  lead?: string | null;
  listKobo?: number | null;
  name: string;
  payoutDay?: number | null;
  per?: string | null;
  price?: Kobo | null;
  promoKobo?: Kobo | null;
  reason?: string | null;
  sku: string;
  sla?: string | null;
  title?: string | null;
  value: Kobo | Instant;
  vatIncluded: boolean;
  version: number;
  was?: Kobo | null;
}

/** PriceBookVersion: config. price-book versions written by E-126, E-127 (owner publishes, finance drafts) */
export interface PriceBookVersion {
  at: Instant;
  by: string;
  createdAt: Instant;
  createdBy: string;
  effectiveFrom: Instant;
  from: Kobo;
  key: string;
  name: string;
  note: string;
  prices: unknown[];
  reason: string;
  to: string;
  version: number;
}

/** ProPlan: view. Pro plans and prices read from the price book (DEC-96) */
export interface ProPlan {
  items: unknown[];
  key: string;
  logins: number;
  monthly: boolean;
  name: string;
  pop?: string | null;
  price: Kobo;
  tag: string;
  vault: number;
  was: Kobo;
  wishes: number;
}

/** ProPricingCopy: view. figures on the business page read from the price book (DEC-96) */
export interface ProPricingCopy {
  marginPerWish: Kobo;
  packagePriceRange: Kobo;
  starterWishPrice: Kobo;
  startingPrice: Kobo;
}

/** ProUsage: view. a business's wishes used and left this period */
export interface ProUsage {
  allowance: number;
  canMake: boolean;
  left: number;
  pack: number;
  resets: Instant;
  rolled: number;
  total: number;
  used: number;
}

/** Promotion: config. the price-book promotion row with its end date (DEC-121) */
export interface Promotion {
  appliesTo: unknown[];
  endsAt: Instant;
  endsOn: string;
  id: string;
  label: string;
  percentOff: number;
}

/** Provider: config. the provider list shown on admin settings; which adapter is on comes from Settings */
export interface Provider {
  key: string;
  line: string;
  name: string;
  state: unknown;
  who: string;
}

/** PublicWishView: view. what the public link returns (DEC-64), worked out from the wish, its link and its opens; the POST routes on /v1/w/:slug write WishOpen, Report and Wish, never this shape */
export interface PublicWishView {
  /** G9 (DEC-350): the business that made the wish, from its brand: its name, its logo (a signed read) and its two colours; null for a wish that is not a business's */
  business?: { name: string; logo: { url: string; expiresAt: Instant; variants?: PictureSize[] } | null; colours: [string, string] | null } | null;
  content?: Record<string, unknown> | null;
  endsAt?: Instant | null;
  /** IM1 (DEC-328): each file of a real wish with its sizes (variants: w320, w768, w1600); a sample wish's files carry the role and url only */
  files: Array<{ role: string; url: string; fileId?: string; expiresAt?: Instant; variants?: PictureSize[] }>;
  /** OW1 (DEC-332): the pictures and words friends gave through the gather link, each marked with the friend's first name; once the wish is open */
  friends?: Array<{ id: string; from: string; kind: "photo" | "words" | "voice"; words: string | null; url: string | null; expiresAt: Instant | null; variants?: PictureSize[] }> | null;
  house: boolean;
  /** HU2 (DEC-287): what a held link offers: the wish's id, the signed proof, and the keeps on offer with their price book prices; null for a house wish, a wish whose ticket cannot be kept, a head read or no price book */
  keepOffer?: { wishId: string; proof: string; proofExpiresAt: Instant; resting: boolean; wake: boolean; keeps: Array<{ key: "month" | "half" | "year"; name: string; days: number | null; priceKobo: Kobo }> } | null;
  kind: string;
  occasion: string;
  openable: boolean;
  openedAt?: Instant | null;
  opening?: Record<string, unknown> | null;
  opensAt?: Instant | null;
  prompt?: string | null;
  receiverName?: string | null;
  serverTime: Instant;
  slug: string;
  state: "sealed" | "countdown" | "passcode" | "question" | "open" | "resting" | "gone";
  styleSlug: string;
  timeZone?: string | null;
  wishNo?: string | null;
}

/** RenderWish: view. what the web's render page reads to play one wish with no gate (R3, IK6): the public link's view as a receiver gets it after a right unlock (state open, the opening passed, content without any secret, signed file addresses that live as long as the render may run plus a margin), the style the wish holds with its Studio style document and files, and the render's kind and length; read once with the render's one-use token, never a session, never cached */
export interface RenderWish {
  height: number;
  kind: "status-video" | "keepsake-export";
  seconds: number;
  style: StyleFiles;
  width: number;
  wish: PublicWishView;
}

/** PublishRequest: table. written by E-135..E-137 and server:now-showing-review */
export interface PublishRequest {
  consent: boolean;
  consentConfirmed: boolean;
  createdAt: Instant;
  decision: "approve" | "decline";
  id: string;
  level: "public-link" | "now-showing";
  publicChapters: unknown[];
  reason: string;
  receiverNotifiedAt?: Instant | null;
  receiverRefusedAt?: Instant | null;
  reviewedBy?: string | null;
  screening: "pass" | "review" | "reject";
  status: "waiting" | "approved" | "refused" | "withdrawn";
  wishId: string;
}

/** PublishedWish: table. a wish listed on Now showing (DEC-63, house wishes are seeded rows); written by E-139 */
export interface PublishedWish {
  at: Instant;
  counts: { reactions: number; saves: number };
  creator: { handle?: string; name: string } | null;
  date: Instant;
  decided?: Record<string, unknown> | null;
  featured?: boolean | null;
  forName: string;
  from: string;
  href: string;
  id: string;
  img: string;
  /** IM4 (DEC-330): the sizes of the cover that `img` addresses (w320, w768, w1600); left out when there is no cover */
  imgVariants?: PictureSize[];
  kind: string;
  listedAt: Instant;
  mine: { reaction?: "love" | "joy" | "clap" | "wow" | null; saved?: boolean };
  name: string;
  no?: string | null;
  occasion: string;
  occasionName: string;
  own?: boolean | null;
  pos: string;
  publishedAt?: Instant | null;
  reason: string;
  scope: string;
  screen: Record<string, unknown>;
  style: string;
  styleName: string;
  title: string;
  wish: string;
}

/** QrCard: table. written by E-141 and server:qr-card */
export interface QrCard {
  createdAt: Instant;
  eventId?: string | null;
  fileId?: string | null;
  id: string;
  kind: "wish-card" | "table-card";
  names: unknown[];
  status: "queued" | "done" | "failed";
  /** The print-ready card itself (the SVG the server drew, the codes in it made by the server), given when status is done. */
  svg?: string | null;
  wishIds?: string[] | null;
}

/** Queue: view. counts of work waiting on admin overview */
export interface Queue {
  count: number;
  href: string;
  key: string;
  label: string;
  oldest?: Instant | null;
}

/** Reaction: table. written by E-142, E-143 (an account's reaction to a feed wish) */
export interface Reaction {
  reaction: "love" | "joy" | "clap" | "wow";
  wish: string;
}

/** Reconciliation: table. written by E-144 and server:ledger (daily settlement against the provider) */
export interface Reconciliation {
  createdAt: Instant;
  day: Instant;
  differenceKobo: Kobo;
  id: string;
  ledgerTotalKobo: Kobo;
  mismatches: unknown[];
  providerTotalKobo: Kobo;
  status: "matched" | "mismatch";
}

/** Refund: table. written by E-145, E-146 and server:refunds */
export interface Refund {
  amountKobo: Kobo;
  approvedBy?: string | null;
  createdAt: Instant;
  id: string;
  paymentId: string;
  providerReference?: string | null;
  reason: "delivery-failed" | "duplicate" | "staff-decision" | "chargeback";
  requestedBy: string;
  status: "requested" | "approved" | "sent" | "succeeded" | "failed";
  updatedAt: Instant;
}

/** RenderJob: table. written by E-148 and server:video-render */
export interface RenderJob {
  createdAt: Instant;
  deliveredVia?: string | null;
  /** IK4: a short-lived signed address of the finished file; only on the owner's own read of a ready job */
  downloadExpiresAt?: Instant | null;
  downloadUrl?: string | null;
  height: number;
  id: string;
  kind: "status-video" | "premiere-clip" | "keepsake-export";
  outputFileId?: string | null;
  seconds: number;
  status: "queued" | "rendering" | "done" | "failed";
  updatedAt: Instant;
  width: number;
  wishId: string;
}

/** Report: table. written by E-150, E-151 and server:moderation */
export interface Report {
  accountId?: string | null;
  at: Instant;
  contact: string;
  createdAt: Instant;
  decided?: Record<string, unknown> | null;
  decidedAt?: Instant | null;
  decidedBy?: string | null;
  decision: "take_down" | "keep" | "ban" | "reject_appeal";
  dueAt: Instant;
  forName: string;
  from: string;
  /** IM4 (DEC-330): with the sizes of the photo (w320, w768, w1600) */
  heldPhoto?: { url: string; expiresAt: Instant; variants?: PictureSize[] } | null;
  id: string;
  late: boolean;
  minutesLeft: number;
  note: string;
  personId: string;
  photo?: string | null;
  queue: string;
  reason: "this-is-me" | "abuse" | "child" | "copyright" | "other";
  reporterContact?: string | null;
  score?: number | null;
  slug: string;
  status: "open" | "upheld" | "dismissed";
  styleId?: string | null;
  what: string;
  who: string;
  whoLine: string;
  wishId?: string | null;
  wishState: string;
}

/** RevealLink: table. written by E-153 (the proofs or finals link a business copies) */
export interface RevealLink {
  /** IB2 (DEC-264): whether the link gives download addresses (finals only); left on unless the business switches it off */
  downloads?: boolean | null;
  /** IB1 (DEC-263): the photo positions the client marked at this link */
  hearts?: number[] | null;
  /** G4: what each named person marked at this link, as positions, in the order of `people` */
  heartsBy?: Array<{ person: string; hearts: number[] }> | null;
  link: string;
  /** G4: the names on a reveal that names its people */
  people?: string[] | null;
  set: "proofs" | "finals";
}

/** RevealPlay: view. a client wish's reveal as the receiver plays it */
export interface RevealPlay {
  business?: string | null;
  content?: unknown;
  date?: Instant | null;
  /** IB2 (DEC-264): for finals with downloads on, one named download address for each photo, in the order of `photos` */
  downloads?: { name: string; url: string }[] | null;
  /** IB1 (DEC-263): the photo positions the client marked (positions in the reveal's file list, as `index` has them) */
  hearts?: number[] | null;
  /** G4: what each named person marked, as positions, in the order of `people`; left out when the reveal names no one */
  heartsBy?: Array<{ person: string; hearts: number[] }> | null;
  /** G4: the names on a Couple or Family reveal, each hearting on their own */
  people?: string[] | null;
  index?: unknown[] | null;
  no?: string | null;
  photos?: unknown[] | null;
  /** IM4 (DEC-330): the sizes of each photo in the order of `photos`; null where a file is not a picture */
  photoVariants?: Array<PictureSize[] | null> | null;
  state: string;
  style?: string | null;
}

/** RoleAccess: config. the Team access table: which admin sections each staff role opens (DEC-112); seeded */
export interface RoleAccess {
  /** a staff role (owner, ops, moderator, reviewer, support, finance, maker) */
  role: string;
  /** the admin section paths the role opens, from the one table the staff guard reads (the owner opens every section the table names), sorted */
  sections: string[];
}

/** PaymentCounts: view. the number on each State chip of the staff payments screen, for one search and flag (DF3) */
export interface PaymentCounts {
  all: number;
  paid: number;
  failed: number;
  refundStarted: number;
  refunded: number;
}

/** RoyaltyAccrual: table. written by server:royalties-payouts on each paid wish in a creator's style */
export interface RoyaltyAccrual {
  amountKobo: Kobo;
  basis: "premium-style" | "pro-wish" | "template-share";
  createdAt: Instant;
  creatorId: string;
  id: string;
  month: string;
  paymentId: string;
  styleSlug: string;
}

/** SavedReply: config. support saved replies that staff keep */
export interface SavedReply {
  id: string;
  name: string;
  text: string;
}

/** SavedWish: table. written by E-155, E-156 (an account saves a feed wish) */
export interface SavedWish {
  wish: string;
}

/** ScreeningResult: table. written by E-157, E-158 and server:upload-screening */
export interface ScreeningResult {
  createdAt: Instant;
  fileId: string;
  finalVerdict?: "pass" | "reject" | null;
  id: string;
  labels: unknown[];
  provider: string;
  reviewedBy?: string | null;
  verdict: "pass" | "review" | "reject";
}

/** Session: table. written by server:sessions and E-159..E-161 (rotating refresh tokens) */
export interface Session {
  accountId?: string | null;
  code: string;
  contact: string;
  createdAt: Instant;
  expiresAt: Instant;
  familyId: string;
  id: string;
  ip?: string | null;
  refreshTokenHash: string;
  revokeReason?: string | null;
  revokedAt?: Instant | null;
  rotatedAt?: Instant | null;
  staffId?: string | null;
  userAgent?: string | null;
}

/** Settings: config. admin switches and the storage choice, written by E-164, E-165 (owner only) */
export interface Settings {
  choice: unknown;
  key: unknown;
  on: boolean;
  providers: unknown[];
  reason: string;
  storage: unknown;
  switches: Record<string, unknown>;
}

/** Share: table. written by E-166 (a share of a feed wish; the link comes from the server, DEC-89) */
export interface Share {
  style: string;
  wish: string;
}

/** Shoot: table. written by E-168, E-169, E-171, E-172 (a business's Vault shoot) */
export interface Shoot {
  client: string;
  createdAt: Instant;
  date: DateOnly;
  /** IM4 (DEC-330): each file {id, name, size, url?, variants?}; a picture carries its sizes (w320, w768, w1600) */
  files: Array<{ id: string; name: string; size: number; url?: string; variants?: PictureSize[] }>;
  finals: Array<{ id: string; name: string; size: number; url?: string; variants?: PictureSize[] }>;
  finalsReveal?: Record<string, unknown> | null;
  hearts: unknown[];
  /** G4: what each named person marked, as file ids, over every reveal of the shoot; left out when none names its people */
  heartsBy?: Array<{ person: string; files: string[] }> | null;
  id: string;
  proofs: Array<{ id: string; name: string; size: number; url?: string; variants?: PictureSize[] }>;
  proofsReveal?: Record<string, unknown> | null;
  set: unknown;
  shoot: string;
  title: string;
}

/** SignedUrl: table. written by E-173 (the storage port issues a short-lived signed read; the row records the read granted) */
export interface SignedUrl {
  expiresAt: Instant;
  url: string;
}

/** StaffAccount: table. written by E-174..E-181 and server:staff-accounts */
export interface StaffAccount {
  code: string;
  createdAt: Instant;
  email: string;
  id: string;
  lastSignInAt?: Instant | null;
  name: string;
  reason: string;
  role: unknown;
  roles: unknown[];
  sections: string[];
  /** HW7: for each section this role opens that has actions, the actions the role may do there (take_down, ban, mark_paid, set_target and the like) */
  actions: Record<string, string[]>;
  seen?: Instant | null;
  since: Instant;
  state: string;
  status: "invited" | "active" | "suspended" | "removed";
  updatedAt: Instant;
  version: number;
}

/** StaffSession: view. the staff sign-in form's inputs; what is kept is the AuthCode and the Session (sessions declaration) */
export interface StaffSession {
  code: string;
  email: string;
}

/** StoredFile: table. written by E-182..E-184 and server:storage */
export interface StoredFile {
  businessId?: string | null;
  bytes: number;
  contentType: string;
  createdAt: Instant;
  driver: "r2" | "spaces";
  fileId: string;
  id: string;
  kind: "image" | "sound" | "model" | "video";
  objectKey: string;
  ownerAccountId?: string | null;
  purpose: "wish-photo" | "voice-note" | "video-clip" | "vault-file" | "studio-asset" | "brand-logo" | "profile-picture" | "render" | "qr-card" | "export";
  /** II2 (DEC-303): when the screening refused the file (status rejected), the reason in the server's plain words, from a fixed list by the screening result's own kind; null in every other state */
  reason: string | null;
  sha256?: string | null;
  status: "pending" | "uploaded" | "screening" | "ready" | "rejected" | "deleted";
  styleId: string;
  updatedAt: Instant;
  variants: unknown[];
}

/** StudioPrefs: document. the Studio editor's preferences for one account, stored whole as JSON (written by E-186) */
export interface StudioPrefs {
  addTab?: string | null;
  bottom?: string | null;
  coached?: boolean | null;
  fav?: unknown[] | null;
  looks?: unknown[] | null;
  recent?: unknown[] | null;
  span?: string | null;
}

/** StudioStyle: document. a Studio style (DEC-65: StudioStyle is the document), stored whole as validated JSON with its owner and state as columns */
export interface StudioStyle {
  art: unknown[];
  at: Instant;
  base: string;
  brief?: string | null;
  byline: string;
  ending?: string | null;
  fallback?: string | null;
  from?: Record<string, unknown> | null;
  holds?: Record<string, unknown> | null;
  id: string;
  level?: string | null;
  liveAt?: Instant | null;
  made: Record<string, unknown>;
  moments?: Record<string, unknown> | null;
  name: string;
  on: boolean;
  opening?: string | null;
  piece?: string | null;
  poster: Record<string, unknown>;
  review?: Record<string, unknown> | null;
  scenes: Record<string, unknown>;
  seen?: unknown;
  sound?: string | null;
  soundSet?: Record<string, unknown> | null;
  status: string;
  still: string;
  style: unknown;
  submittedAt: Instant;
  tags: Record<string, unknown>;
  template: boolean;
  theme: unknown;
  useExtra: boolean;
}

/** Style: table. the server's style record: slug, level, on/off, creator, counts (DEC-69); written by E-194 and events (DEC-124) */
export interface Style {
  addedAt?: Instant | null;
  by: string;
  creator: { handle: string; name: string } | null;
  dimension: string;
  feel: string;
  get: string;
  house: boolean;
  img: string;
  kinds: Array<string>;
  level: "starter" | "standard" | "premium";
  light: boolean;
  line: string;
  look?: string | null;
  mood: Array<string>;
  motion?: string | null;
  moves: string;
  name: string;
  occasions?: Record<string, unknown> | null;
  on: boolean;
  orientation: string;
  pace: string;
  packaged: boolean;
  paid: number;
  pos: string;
  previews: number;
  rate?: number | null;
  reason: string;
  record: unknown[];
  sample: Record<string, unknown>;
  say?: string | null;
  /** II1 (DEC-302): the style's approved document, as the creator's own read types it; present on the single read E-196 (null for a house style), left out of lists */
  document?: StudioStyle | null;
  /** HS3: the slug of the house wish that plays this style, at /w/<slug> (null when the style has none or is off) */
  showcaseSlug?: string | null;
  slug: string;
  tier: string;
}

/** StyleLevel: config. style levels set by staff (E-197) and server:style-levels */
export interface StyleLevel {
  by: string;
  level: "starter" | "standard" | "premium";
  reason?: string | null;
  since: Instant;
  slug: string;
  styleSlug: string;
}

/** StyleRate: view. preview-to-paid rate per quarter worked out from events; E-199 is a read */
export interface StyleRate {
  level: "starter" | "standard" | "premium";
  name: string;
  paid: number;
  previews: number;
  quarter: string;
  rate?: number | null;
  styleSlug: string;
}

/** StyleSubmission: table. written by E-201, E-202 and server:style-review (DEC-65) */
export interface StyleSubmission {
  checks: unknown[];
  createdAt: Instant;
  creatorId: string;
  decision: "approve" | "return" | "refuse";
  id: string;
  level?: "standard" | "premium" | null;
  note?: string | null;
  open: number;
  reason: string;
  reviewedBy?: string | null;
  status: "review" | "returned" | "live" | "refused";
  styleId: string;
  version: number;
}

/** SubmissionView: view. staff view of a submission with its style and creator (DEC-113 Submission = StyleSubmission) */
export interface SubmissionView {
  at: Instant;
  baseName: string;
  checks: Record<string, unknown>;
  creator: string;
  creatorName: string;
  decided?: Record<string, unknown> | null;
  handle: string;
  id: string;
  kinds: unknown[];
  name: string;
  plan: string;
  rights: Record<string, unknown>;
  snapshot?: Record<string, unknown> | null;
  still: string;
  style: string;
}

/** SupportMessage: table. written by E-203 and server:support-threads */
export interface SupportMessage {
  body: string;
  createdAt: Instant;
  fileIds: unknown[];
  from: "customer" | "staff";
  id: string;
  threadId: string;
}

/** SupportThread: table. written by E-204, E-208..E-211 and server:support-threads */
export interface SupportThread {
  accountId?: string | null;
  assigneeId?: string | null;
  body: string;
  contact: string;
  createdAt: Instant;
  email: string;
  id: string;
  last: string;
  name: string;
  notes: unknown[];
  person?: string | null;
  priority: "normal" | "priority";
  reason: string;
  state: "closed" | "open";
  status: "open" | "waiting" | "closed";
  subject: string;
  text: string;
  updatedAt: Instant;
  wish?: string | null;
  wishFor?: string | null;
  /** staff read of one thread only: when the account joined (null when erased or none) */
  joinedAt?: string | null;
  /** staff read of one thread only: where the tied wish stands, and when it opens */
  wishOpensAt?: string | null;
  wishState?: string;
}

/** Template: config. house Studio templates served by GET /v1/studio/templates; staff keep them */
export interface Template {
  base: string;
  dimension: string;
  handle: string;
  house: boolean;
  id: string;
  kinds: unknown[];
  line: string;
  mood: unknown[];
  name: string;
  orientation: string;
  pace: string;
  theme?: unknown;
}

/** ThreadCounts: view. support thread counts, their own read (DEC-123) */
export interface ThreadCounts {
  all: number;
  closed: number;
  open: number;
  waiting: number;
}

/** Ticket: view. tickets and their prices read from the price book (DEC-96) */
export interface Ticket {
  cta: string;
  hot?: boolean | null;
  href: string;
  items: unknown[];
  lives: string;
  name: string;
  photos: string;
  price: Kobo;
  slug: string;
  style: string;
  tag: string;
  video: string;
  was: Kobo;
}

/** TicketOffer: view. the price to move a wish to another ticket, worked out on read (T-32) */
export interface TicketOffer {
  adds: Record<string, unknown>;
  ok: boolean;
  total: number;
  was: Kobo;
  why: string;
}

/** TicketTerms: view. ticket terms on the terms page read from the price book (DEC-96) */
export interface TicketTerms {
  keepsake: unknown;
  momentDays: number;
  premiere: unknown;
  signature: unknown;
}

/** UploadTicket: table. written by server:storage (a signed upload granted, waiting for its confirm) */
export interface UploadTicket {
  id: string;
  purpose: string;
  upload: SignedUpload;
}

/** VaultFile: view. a business's Vault files */
export interface VaultFile {
  id: string;
  name: string;
  size: number;
  url?: string | null;
  /** IM4 (DEC-330): the sizes of a picture (w320, w768, w1600); left out for a file that is not a picture */
  variants?: PictureSize[];
}

/** VaultPricing: view. Vault space prices read from the price book (DEC-96) */
export interface VaultPricing {
  block: number;
  bulkFrom: number;
  bulkPrice: Kobo;
  packDays: number;
  price: Kobo;
}

/** VaultStorage: view. a business's Vault space used and paid for */
export interface VaultStorage {
  blocks: number;
  cost: Kobo;
  free: number;
  included: number;
  month: string;
  over: number;
  packGB: number;
  packUntil?: DateOnly | null;
  peak: number;
  planGB: number;
  used: number;
}

/** VoiceNote: table. a voice note recorded for a wish (dep-graph VoiceNote to Wish), its audio a StoredFile */
export interface VoiceNote {
  audio: unknown;
  data: string;
  seconds: number;
  sound: unknown;
  voice?: string | null;
  wishId: string;
}

/** WebhookEvent: table. written by E-217 and server:payments; stored once by event id */
export interface WebhookEvent {
  createdAt: Instant;
  event: unknown;
  eventId: string;
  id: string;
  payload: Record<string, unknown>;
  processedAt?: Instant | null;
  provider: string;
  signatureValid: boolean;
  type: string;
}

/** Wish: table. written by E-220, E-222..E-233 and server:wish-lifecycle; content is a document column; content is JSON (DEC-64 typed WishData, DEC-82 Wish.content.details object) typed object in the registry (HM4, DEC-215) */
/** IM1 (DEC-328): one size of a picture: the signed address of w320, w768 or w1600, or, with `sized` false, the clean full-size copy (the size is not made yet). */
export interface PictureSize {
  width: number;
  variant: string;
  url: string;
  expiresAt: Instant;
  sized: boolean;
}
/** IL2: one extra a wish holds, as the owner's read says it: where it came from (its ticket or a purchase), whether the wish still holds it, and the state of a refund of the purchase. */
export interface WishAdd {
  sku: string;
  from: "ticket" | "purchase";
  held: boolean;
  refund: "sent" | "done" | null;
  reference: string | null;
}
/** IL1a: what the wish may hold, from the price book (so no screen holds a number of its own): photos, voices, and clips (`count` places; `seconds` is the length each place takes, longest first, for example [15, 15, 15, 60]). */
export interface WishLimits {
  photos: number;
  /** W148: the fewest photos this wish's kind and occasion ask for before the maker goes on */
  minPhotos: number;
  voices: number;
  clips: { count: number; seconds: number[] };
}
export interface Wish {
  accountId: string;
  action: unknown;
  activity?: { opens: number; plays: number; reactions: Record<string, number>; favourites: number; shares: number } | null;
  /** IL2 (DEC-319): the extras the wish holds, each with where it came from and a refund's state; sent on the owner's single and list reads only (absent on every other answer) */
  adds?: WishAdd[];
  /** IL1a (DEC-324): what the wish may hold: photos, voices and clips (how many, and the length each place takes); sent on the owner's single and list reads only */
  limits?: WishLimits;
  allowedStyles?: Array<string> | null;
  extrasOpen?: Record<string, boolean> | null;
  amount: Kobo;
  at: Instant;
  businessId?: string | null;
  content?: Record<string, unknown> | null;
  createdAt: Instant;
  days: number;
  endsAt?: Instant | null;
  eraseAfter?: Instant | null;
  erasedAt?: Instant | null;
  everyoneAgrees: boolean;
  extraDays: number;
  extras: unknown[];
  files: unknown;
  forName: string;
  from: string;
  hasPasscode: boolean;
  id: string;
  isPublic?: boolean | null;
  keep: null | "month" | "half" | "year";
  keepKey: "month" | "half" | "year";
  keptBy?: "pass" | "now-showing" | "pro-plan" | "keep" | null;
  keptUntil?: Instant | null;
  kind: string;
  link: string;
  name: string;
  no?: string | null;
  occasion: string;
  openable: boolean;
  openedAt?: Instant | null;
  opensAt?: Instant | null;
  patch: unknown;
  payWay: unknown;
  paymentWay: "card" | "transfer" | "ussd";
  person: string;
  personName: string;
  /** IM1 (DEC-328): each picture with its sizes: `variants` is w320, w768 and w1600; `sized` false is a size not made yet (the url is then the clean full-size copy). A picture the server cannot open is `refused` with words. */
  pictures: Array<{ fileId: string; role: "photo" | "cover"; status: "ready" | "screening" | "refused"; url: string | null; expiresAt: Instant | null; variants?: PictureSize[] }>;
  price: Kobo;
  publish?: { status: string; reason: string | null; decidedAt: string | null; listed: boolean; hidden?: boolean; appealed?: boolean; receiverRefused?: boolean } | null;
  reaction?: string | null;
  reason: string;
  removedAt?: Instant | null;
  restingSince?: Instant | null;
  /** IF4 (DEC-285): the instant until which a wish its owner removed can be brought back; null when the wish is not removed by its owner */
  restorableUntil?: Instant | null;
  result: unknown;
  sealedAt?: Instant | null;
  sound: string;
  state: "draft" | "sealed" | "live" | "resting" | "taken_down" | "erased";
  status: "draft" | "sealed" | "live" | "resting" | "removed";
  step: number;
  style: string;
  styleLevel?: "starter" | "standard" | "premium" | null;
  ticket?: "moment" | "keepsake" | "signature" | "premiere" | null;
  /** ID1 (DEC-270): the ticket payment of this wish that waits to be paid: {ticket, reference, startedAt, lapsesAt}; null when none waits */
  ticketPayment?: { ticket: string; reference: string; startedAt: Instant; lapsesAt: Instant } | null;
  timeZone: string;
  updatedAt: Instant;
  version: number;
  video: "none" | "asked" | "rendering" | "ready" | "failed";
  weddingDate?: Instant | null;
  wishId: string;
  makerNote?: Record<string, unknown> | null;
}

/** WishData: document. a wish's content (DEC-64: public link content is typed WishData), stored whole as validated JSON on the wish */
export interface WishData {
  by?: string | null;
  call: string;
  chapters: unknown[];
  clips?: Record<string, unknown> | null;
  cover: Record<string, unknown>;
  ending: Record<string, unknown>;
  from: string;
  kind: string;
  no?: string | null;
  occasion: string;
  occasionName: string;
  opening: Record<string, unknown>;
  photos: Record<string, unknown>;
  quiet?: boolean | null;
  sound?: Record<string, unknown> | null;
  soundFirst?: boolean | null;
}

/** WishDetail: view. staff view of one wish with its messages, payments and person (DEC-113) */
export interface WishDetail {
  /** HW7: the emails sent about the wish */
  messages: StaffWishMessage[];
  payments: StaffPaymentRow[];
  person?: { id: string; name: string } | null;
  wish: StaffWish;
}

/** WishLink: table. written by server:wish-link (a wish's public slug) */
export interface WishLink {
  active: boolean;
  createdAt: Instant;
  slug: string;
  wishId: string;
}

/** WishNumberSequence: table. written by server:wish-number (issues wish numbers in order) */
export interface WishNumberSequence {
  next: number;
  updatedAt: Instant;
}

/** WishOpen: table. written by server:wish-link (E-131 records an opening of the public link); LL1: the wish it is for, the kind of row (read or play), whether it was the first opening and the opening session (a hash, never an address) */
export interface WishOpen {
  slug: string;
}

/** WishTransition: table. written by server:wish-lifecycle (every state change of a wish, with the job run that made it) */
export interface WishTransition {
  cause: string;
  createdAt: Instant;
  from: string;
  id: string;
  jobRunId?: string | null;
  to: string;
  wishId: string;
}

/** E-1 GET /v1/admin/people. Auth: moderator,ops,owner,support. */
export type GetAdminPeopleParams = Record<string, never>;
export interface GetAdminPeopleQuery {
  /** string (optional; a name, an email, an account id or a wish number) */
  q?: string;
  cursor?: string;
  limit?: number;
}
export type GetAdminPeopleHeaders = Record<string, never>;
export type GetAdminPeopleResponse = PaginatedList<Account>;

/** E-2 GET /v1/admin/people/:id. Auth: moderator,ops,owner,support. */
export interface GetAdminPeopleByIdParams {
  id: string;
}
export type GetAdminPeopleByIdQuery = Record<string, never>;
export type GetAdminPeopleByIdHeaders = Record<string, never>;
export type GetAdminPeopleByIdResponse = PersonDetail;

/** E-3 POST /v1/admin/people/:id/actions. Auth: moderator,ops,owner,support. */
export interface PostAdminPeopleByIdActionsParams {
  id: string;
}
export interface PostAdminPeopleByIdActionsBody {
  /** ban|lift|erase */
  action: "ban" | "lift" | "erase";
  /** string(min 4 chars after trim) */
  reason: string;
}
export type PostAdminPeopleByIdActionsHeaders = Record<string, never>;
export type PostAdminPeopleByIdActionsResponse = PersonDetail;

/** E-4 POST /v1/admin/people/:id/contact-reveal. Auth: moderator,ops,owner,support. */
export interface PostAdminPeopleByIdContactRevealParams {
  id: string;
}
export interface PostAdminPeopleByIdContactRevealBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminPeopleByIdContactRevealHeaders = Record<string, never>;
export type PostAdminPeopleByIdContactRevealResponse = ContactReveal;

/** E-5 GET /v1/handles/:handle. Auth: signed in. */
export interface GetHandlesByHandleParams {
  handle: string;
}
export type GetHandlesByHandleQuery = Record<string, never>;
export type GetHandlesByHandleHeaders = Record<string, never>;
export type GetHandlesByHandleResponse = HandleCheck;

/** E-6 GET /v1/me. Auth: business; creator; signed in; own records. */
export type GetMeParams = Record<string, never>;
export type GetMeQuery = Record<string, never>;
export type GetMeHeaders = Record<string, never>;
export type GetMeResponse = Account;

/** E-7 PATCH /v1/me. Auth: business; creator; signed in. */
export type PatchMeParams = Record<string, never>;
export interface PatchMeBody {
  /** string (trimmed, max 80, empty becomes undefined) */
  bio?: string;
  /** string */
  contact?: string;
  /** DateRow[] (optional one new row appended) */
  dates?: unknown[];
  /** string (cleaned lowercase [a-z0-9._], 3-20, UI check handleOk) */
  handle?: string;
  /** 'someone' */
  here?: "someone";
  /** 'light'|'dark'|'system' (DEC-137) */
  mode?: "light" | "dark" | "system";
  /** string trimmed, non-empty, differs */
  name?: string;
  /** 'me'|'business'|'creator' */
  space?: "me" | "business" | "creator";
  /** string (an IANA zone name such as Africa/Lagos) */
  timeZone?: string;
}
export type PatchMeHeaders = Record<string, never>;
export type PatchMeResponse = Account;

/** E-8 DELETE /v1/me/business. Auth: business; creator; signed in. */
export type DeleteMeBusinessParams = Record<string, never>;
export interface DeleteMeBusinessBody {
  /** 'business' */
  side?: "business";
}
export type DeleteMeBusinessHeaders = Record<string, never>;
export type DeleteMeBusinessResponse = Account;

/** E-9 POST /v1/me/business. Auth: business; creator; signed in. */
export type PostMeBusinessParams = Record<string, never>;
export interface PostMeBusinessBody {
  /** string (trimmed, max 48) */
  business?: string;
  /** string */
  contact?: string;
  /** 'business' */
  here?: "business";
  /** string */
  name?: string;
  /** {plan:'pack', business:string (trimmed, maxLength 48)} */
  pro?: Record<string, unknown>;
  /** 'business' */
  space?: "business";
}
export type PostMeBusinessHeaders = Record<string, never>;
export type PostMeBusinessResponse = Account;

/** E-10 DELETE /v1/me/creator. Auth: business; creator; signed in. */
export type DeleteMeCreatorParams = Record<string, never>;
export type DeleteMeCreatorBody = Record<string, never>;
export type DeleteMeCreatorHeaders = Record<string, never>;
export type DeleteMeCreatorResponse = Account;

/** E-11 POST /v1/me/creator. Auth: business; creator; signed in. */
export type PostMeCreatorParams = Record<string, never>;
export interface PostMeCreatorBody {
  /** string max 80, optional */
  bio?: string;
  /** string */
  contact?: string;
  /** true */
  creator?: true;
  /** string 3-20 [a-z0-9._], no leading/trailing . or _, no doubles, not reserved */
  handle: string;
  /** 'styles' */
  here?: "styles";
  /** string */
  name?: string;
  /** 'creator' */
  space?: "creator";
}
export type PostMeCreatorHeaders = Record<string, never>;
export type PostMeCreatorResponse = Account;

/** E-235 POST /v1/me/erase. Auth: signed in. */
export type PostMeEraseParams = Record<string, never>;
export interface PostMeEraseBody {
  /** 'erase' */
  confirm: "erase";
}
export type PostMeEraseHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostMeEraseResponse = NoContent;

/** E-12 POST /v1/ai/letter. Auth: signed in. */
export type PostAiLetterParams = Record<string, never>;
export interface PostAiLetterBody {
  /** string (the text the browser's own dictation or the keyboard gave; at most 20000 characters) */
  transcript: string;
  /** string (optional; accepted and never read: R13) */
  voiceFileId?: string;
  /** string */
  wishId: string;
}
export type PostAiLetterHeaders = Record<string, never>;
export type PostAiLetterResponse = AiRequest;

/** E-13 POST /v1/ai/pick-photos. Auth: signed in. */
export type PostAiPickPhotosParams = Record<string, never>;
export interface PostAiPickPhotosBody {
  /** array<string> */
  fileIds: string[];
  /** string */
  wishId: string;
}
export type PostAiPickPhotosHeaders = Record<string, never>;
export type PostAiPickPhotosResponse = AiRequest;

/** E-14 POST /v1/ai/reasons. Auth: signed in. */
export type PostAiReasonsParams = Record<string, never>;
export interface PostAiReasonsBody {
  /** string (the text the browser's own dictation or the keyboard gave; at most 20000 characters) */
  transcript: string;
  /** string (optional; accepted and never read: R13) */
  voiceFileId?: string;
  /** string */
  wishId: string;
}
export type PostAiReasonsHeaders = Record<string, never>;
export type PostAiReasonsResponse = AiRequest;

/** E-15 POST /v1/ai/studio-change. Auth: creator; signed in. */
export type PostAiStudioChangeParams = Record<string, never>;
export interface PostAiStudioChangeBody {
  /** string */
  ask?: string;
  /** string (<=240 chars) */
  instruction?: string;
  /** StyleSpec (whole style minus status, seen, at; name trimmed) */
  style?: unknown;
  /** string */
  styleId?: string;
  /** {scene?: string, layer?: string} (selected element, else {scene: current scene}) */
  target?: Record<string, unknown>;
}
export type PostAiStudioChangeHeaders = Record<string, never>;
export type PostAiStudioChangeResponse = StyleChange;

/** E-16 POST /v1/ai/studio-draft. Auth: creator; signed in. */
export type PostAiStudioDraftParams = Record<string, never>;
export interface PostAiStudioDraftBody {
  /** string? */
  base?: string;
  /** string */
  description?: string;
  /** Made? */
  made?: unknown;
  /** string */
  prompt?: string;
  /** string? */
  styleId?: string;
}
export type PostAiStudioDraftHeaders = Record<string, never>;
export type PostAiStudioDraftResponse = StyleChange;

/** E-238 DELETE /v1/business/approved-dates. Auth: business. */
export type DeleteBusinessApprovedDatesParams = Record<string, never>;
export interface DeleteBusinessApprovedDatesBody {
  /** 'b'|'s' (b: birthday, s: start) */
  kind: "b" | "s";
  /** string (one of the caller's own people) */
  personId: string;
  /** integer (the year approved) */
  year: number;
}
export type DeleteBusinessApprovedDatesHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteBusinessApprovedDatesResponse = NoContent;

/** E-17 GET /v1/business/approved-dates. Auth: business. */
export type GetBusinessApprovedDatesParams = Record<string, never>;
export interface GetBusinessApprovedDatesQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessApprovedDatesHeaders = Record<string, never>;
export type GetBusinessApprovedDatesResponse = PaginatedList<ApprovedDate>;

/** E-239 POST /v1/business/approved-dates. Auth: business. */
export type PostBusinessApprovedDatesParams = Record<string, never>;
export interface PostBusinessApprovedDatesBody {
  /** 'b'|'s' (b: birthday, s: start) */
  kind: "b" | "s";
  /** string (one of the caller's own people) */
  personId: string;
  /** integer (the year approved) */
  year: number;
}
export type PostBusinessApprovedDatesHeaders = Record<string, never>;
export type PostBusinessApprovedDatesResponse = ApprovedDate;

/** E-18 GET /v1/admin/audit. Auth: ops,owner. */
export type GetAdminAuditParams = Record<string, never>;
export interface GetAdminAuditQuery {
  /** string? */
  actorId?: string;
  /** date? */
  from?: DateOnly;
  /** string? (an admin section of the role table, such as /admin/team; DEC-147) */
  section?: string;
  /** string? */
  subjectType?: string;
  cursor?: string;
  limit?: number;
}
export type GetAdminAuditHeaders = Record<string, never>;
export type GetAdminAuditResponse = PaginatedList<AuditEntry>;

/** E-19 POST /v1/auth/codes. Auth: public. */
export type PostAuthCodesParams = Record<string, never>;
export interface PostAuthCodesBody {
  /** string (email, trimmed and lowercased; /^\S+@\S+\.\S+$/; DEC-140) */
  contact: string;
  /** 'up'|'in' (the flow; the UI behaves the same) */
  mode?: "up" | "in";
  /** 'email' (DEC-140) */
  via?: "email";
}
export type PostAuthCodesHeaders = Record<string, never>;
export type PostAuthCodesResponse = SignInCode;

/** E-20 POST /v1/auth/codes/verify. Auth: public. */
export type PostAuthCodesVerifyParams = Record<string, never>;
export interface PostAuthCodesVerifyBody {
  /** string (6 digits, each of 6 boxes a digit) */
  code: string;
  /** string */
  contact: string;
}
export type PostAuthCodesVerifyHeaders = Record<string, never>;
export type PostAuthCodesVerifyResponse = AuthResult;

/** E-21 POST /v1/admin/bans. Auth: moderator,owner. */
export type PostAdminBansParams = Record<string, never>;
export interface PostAdminBansBody {
  /** string */
  accountId: string;
  /** string */
  reason: string;
  /** string */
  scope: string;
}
export type PostAdminBansHeaders = Record<string, never>;
export type PostAdminBansResponse = Ban;

/** E-242 DELETE /v1/admin/bans/:id. Auth: ops,owner. */
export interface DeleteAdminBansByIdParams {
  id: string;
}
export interface DeleteAdminBansByIdBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type DeleteAdminBansByIdHeaders = Record<string, never>;
export type DeleteAdminBansByIdResponse = Ban;

/** E-22 POST /v1/bank-accounts. Auth: creator. */
export type PostBankAccountsParams = Record<string, never>;
export interface PostBankAccountsBody {
  /** string */
  accountNumber: string;
  /** string */
  bankCode: string;
}
export type PostBankAccountsHeaders = Record<string, never>;
export type PostBankAccountsResponse = BankAccount;

/** E-23 GET /v1/admin/businesses. Auth: finance,ops,owner. */
export type GetAdminBusinessesParams = Record<string, never>;
export interface GetAdminBusinessesQuery {
  /** string (optional; part of the business name, the owner's name or email) */
  q?: string;
  cursor?: string;
  limit?: number;
}
export type GetAdminBusinessesHeaders = Record<string, never>;
export type GetAdminBusinessesResponse = PaginatedList<Business>;

/** E-24 GET /v1/admin/businesses/:id. Auth: finance,ops,owner. */
export interface GetAdminBusinessesByIdParams {
  id: string;
}
export type GetAdminBusinessesByIdQuery = Record<string, never>;
export type GetAdminBusinessesByIdHeaders = Record<string, never>;
export type GetAdminBusinessesByIdResponse = Business;

/** E-25 GET /v1/business. Auth: business. */
export type GetBusinessParams = Record<string, never>;
export type GetBusinessQuery = Record<string, never>;
export type GetBusinessHeaders = Record<string, never>;
export type GetBusinessResponse = Business;

/** E-26 PATCH /v1/business. Auth: business. */
export type PatchBusinessParams = Record<string, never>;
export interface PatchBusinessBody {
  /** object (brand.booking?, brand.business?, brand.colours?, brand.line?, brand.logo?) */
  brand?: Record<string, unknown>;
}
export type PatchBusinessHeaders = Record<string, never>;
export type PatchBusinessResponse = Business["brand"];

/** E-27 GET /v1/business/plan. Auth: business. */
export type GetBusinessPlanParams = Record<string, never>;
export type GetBusinessPlanQuery = Record<string, never>;
export type GetBusinessPlanHeaders = Record<string, never>;
/** HR1: what a payment for one plan would do now, in the server's terms. */
export interface PlanOffer {
  plan: string;
  name: string;
  priceKobo: Kobo;
  wishes: number;
  logins: number;
  vaultGb: number;
  /** starts: none live, a month from now; adds_month: the same plan is live, a month is added to its end; replaces_plan: another plan is live and is replaced from now (the time paid for is kept) */
  effect: "starts" | "adds_month" | "replaces_plan";
  startsAt: Instant;
  runsUntil: Instant;
  addsTo: Instant | null;
  replaces: string | null;
  words: string;
  /** G6: three months ahead, paid by transfer: three times the month's price, and the day the plan then runs to */
  threeMonthsKobo: Kobo;
  threeMonthsRunsUntil: Instant;
  /** the same effect in words for the three-month payment */
  threeMonthsWords: string;
}
/** G6: the saved card (last four digits only), the renewal, the kept price and the Vault bills of the business. */
export interface PlanBilling {
  card: { last4: string; brand: string; exp: string } | null;
  renewsByCard: boolean;
  renewalWords: string;
  /** "Your price is kept until 12 March 2028", or null */
  priceKept: string | null;
  priceKeptUntil: Instant | null;
  bills: { id: string; month: string; blocks: number; amountKobo: Kobo; status: "due" | "paid" | "free"; words: string }[];
}
/** HR1: a plan payment of the business that still waits to be paid. */
export interface PendingPlan {
  reference: string;
  plan: string;
  startedAt: Instant;
  /** HY1 (DEC-254): when the waiting payment lapses */
  lapsesAt: Instant;
}
/** E-27 answers the plan state (the usage fields first), what each plan on offer would do, and the plan payment still waiting (HR1). */
export interface BusinessPlanAnswer extends ProUsage {
  plan: string | null;
  live: boolean;
  month: string | null;
  renews: Instant | null;
  packEnds: Instant | null;
  logins: { used: number; allowed: number };
  vault: { usedGb: number; allowedGb: number; billedKobo: Kobo };
  offers: PlanOffer[];
  pending: PendingPlan | null;
  billing: PlanBilling;
}
export type GetBusinessPlanResponse = BusinessPlanAnswer;

/** E-299 POST /v1/business/plan/billing. Auth: business; the owner only. Stops or starts renewal by card, or removes the saved card. */
export type PostBusinessPlanBillingParams = Record<string, never>;
export interface PostBusinessPlanBillingBody {
  action: "stop-renewal" | "start-renewal" | "remove-card";
}
export type PostBusinessPlanBillingHeaders = Record<string, never>;
export type PostBusinessPlanBillingResponse = BusinessPlanAnswer;

/** E-300 POST /v1/business/plan/bills/:id/pay. Auth: business; the owner only. Pays a Vault bill with the saved card. */
export interface PostBusinessPlanBillsByIdPayParams {
  id: string;
}
export type PostBusinessPlanBillsByIdPayBody = Record<string, never>;
export type PostBusinessPlanBillsByIdPayHeaders = Record<string, never>;
export interface PostBusinessPlanBillsByIdPayResponse {
  payment: { state: "paid" | "failed" | "checkout"; reference: string | null; authorizationUrl: string | null };
  plan: BusinessPlanAnswer;
}

/** E-269 POST /v1/business/plan/pending/:reference/drop. Auth: business; the owner only (DEC-254). */
export interface PostBusinessPlanPendingByReferenceDropParams {
  reference: string;
}
export type PostBusinessPlanPendingByReferenceDropBody = Record<string, never>;
export type PostBusinessPlanPendingByReferenceDropHeaders = Record<string, never>;
export type PostBusinessPlanPendingByReferenceDropResponse = BusinessPlanAnswer;

/** E-28 GET /v1/chapter-specs. Auth: signed in. */
export type GetChapterSpecsParams = Record<string, never>;
export interface GetChapterSpecsQuery {
  cursor?: string;
  limit?: number;
}
export type GetChapterSpecsHeaders = Record<string, never>;
export type GetChapterSpecsResponse = PaginatedList<ChapterSpec>;

/** E-29 GET /v1/business/client-wishes. Auth: business. */
export type GetBusinessClientWishesParams = Record<string, never>;
export interface GetBusinessClientWishesQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessClientWishesHeaders = Record<string, never>;
export type GetBusinessClientWishesResponse = PaginatedList<ClientWish>;

/** E-30 POST /v1/business/client-wishes. Auth: business. */
export type PostBusinessClientWishesParams = Record<string, never>;
export interface PostBusinessClientWishesBody {
  /** string (wish.name trimmed) */
  client: string;
  /** yyyy-mm-dd (ymd of opens moment) */
  day: DateOnly;
  /** string */
  key?: string;
  /** string */
  kind: string;
  /** string */
  occasion: string;
  /** {frames:Frame[] (src is a ~520px jpeg data URL, file name), shoot, city, date, note, credits, fullSet, booking, style, hearts:[]} */
  reveal?: unknown[];
}
export type PostBusinessClientWishesHeaders = Record<string, never>;
export type PostBusinessClientWishesResponse = ClientWish;

/** E-31 GET /v1/business/client-wishes/:id. Auth: business. */
export interface GetBusinessClientWishesByIdParams {
  id: string;
}
export type GetBusinessClientWishesByIdQuery = Record<string, never>;
export type GetBusinessClientWishesByIdHeaders = Record<string, never>;
export type GetBusinessClientWishesByIdResponse = ClientWish;

/** E-32 POST /v1/business/client-wishes/:id/approve-date. Auth: business. */
export interface PostBusinessClientWishesByIdApproveDateParams {
  id: string;
}
export interface PostBusinessClientWishesByIdApproveDateBody {
  /** string (person name) */
  client: string;
  /** string yyyy-mm-dd */
  day: DateOnly;
  /** string */
  key: string;
  /** 'teams' */
  kind: "teams";
  /** 'Staff birthday'|'Work anniversary' */
  occasion: unknown;
}
export type PostBusinessClientWishesByIdApproveDateHeaders = Record<string, never>;
export type PostBusinessClientWishesByIdApproveDateResponse = ClientWish;

/** E-33 POST /v1/business/client-wishes/:id/send-reveal. Auth: business. */
export interface PostBusinessClientWishesByIdSendRevealParams {
  id: string;
}
export interface PostBusinessClientWishesByIdSendRevealBody {
  /** {client,occasion,city,date,note,credits (blank names dropped),booking,style} */
  reveal: Record<string, unknown>;
  /** 'proofs'|'finals' */
  set: "proofs" | "finals";
  /** string id */
  shoot: string;
  /** IB4: the files to show (ids from the set, up to 200, in this order); left out, every ready file of the set */
  files?: string[];
  /** IC3: a shoot's set already sent to this client answers 409 already_sent with sentAt and link; true sends it again on this client wish and takes no second wish */
  again?: boolean;
}
export type PostBusinessClientWishesByIdSendRevealHeaders = Record<string, never>;
export type PostBusinessClientWishesByIdSendRevealResponse = { shoot: Shoot; wish: ClientWish };

/** E-34 POST /v1/admin/concierge-orders/:id/delivery. Auth: maker. */
export interface PostAdminConciergeOrdersByIdDeliveryParams {
  id: string;
}
export interface PostAdminConciergeOrdersByIdDeliveryBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** array<string> (1 to 1000 ids of the wishes made for the order) */
  wishIds: string[];
}
export type PostAdminConciergeOrdersByIdDeliveryHeaders = Record<string, never>;
export type PostAdminConciergeOrdersByIdDeliveryResponse = ConciergeOrder;

/** E-35 POST /v1/admin/concierge-orders/:id/quote. Auth: ops,owner. */
export interface PostAdminConciergeOrdersByIdQuoteParams {
  id: string;
}
export interface PostAdminConciergeOrdersByIdQuoteBody {
  /** integer */
  quoteKobo: number;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminConciergeOrdersByIdQuoteHeaders = Record<string, never>;
export type PostAdminConciergeOrdersByIdQuoteResponse = ConciergeOrder;

/** E-36 GET /v1/admin/concierge/due. Auth: maker,ops,owner. */
export type GetAdminConciergeDueParams = Record<string, never>;
export interface GetAdminConciergeDueQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminConciergeDueHeaders = Record<string, never>;
export type GetAdminConciergeDueResponse = PaginatedList<ConciergeOrder>;

/** E-37 GET /v1/admin/concierge/orders. Auth: maker,ops,owner. */
export type GetAdminConciergeOrdersParams = Record<string, never>;
export interface GetAdminConciergeOrdersQuery {
  cursor?: string;
  limit?: number;
  /** string (optional; 1 to 100 characters: matches the order number, who ordered, the business name or a receiver's name on the order) (DEC-255) */
  q?: string;
}
export type GetAdminConciergeOrdersHeaders = Record<string, never>;
export type GetAdminConciergeOrdersResponse = PaginatedList<ConciergeOrder>;

/** E-38 GET /v1/admin/concierge/orders/:id. Auth: maker,ops,owner. */
export interface GetAdminConciergeOrdersByIdParams {
  id: string;
}
export type GetAdminConciergeOrdersByIdQuery = Record<string, never>;
export type GetAdminConciergeOrdersByIdHeaders = Record<string, never>;
export type GetAdminConciergeOrdersByIdResponse = ConciergeOrder;

/** HY5: a wish the buyer of an order has made, as the maker reads it to deliver it */
export interface ConciergeOrderWish {
  id: string;
  /** the wish number */
  no: string;
  /** the receiver's first name ("" when the wish has none) */
  firstName: string;
}
/** IC7 (DEC-271): a file the buyer gave with a Concierge order; the maker's read adds a signed read (url and expiresAt, null while the file is not ready) */
export interface ConciergeOrderFile {
  id: string;
  kind: "photo" | "voice";
  contentType: string;
  bytes: number;
  /** a voice note's length in seconds (null for a photo or when not given) */
  seconds: number | null;
  status: "pending" | "uploaded" | "screening" | "ready" | "rejected";
  /** true once the maker added it to the wish being made */
  inWish: boolean;
  createdAt: Instant;
  url?: string | null;
  expiresAt?: Instant | null;
  /** IM4 (DEC-330): a photo's sizes (w320, w768, w1600); left out for a voice note */
  variants?: PictureSize[];
}
/** IC7 (DEC-271): the order's own limits: at most this many photos and voice notes per order (not the buyer's Vault, not their wishes' limits) */
export interface ConciergeOrderFiles {
  items: ConciergeOrderFile[];
  nextCursor: null;
  limits: { photos: number; voices: number };
}
/** E-270 GET /v1/admin/concierge/orders/:id/wishes. Auth: maker,ops,owner; a maker reads only an order given to them (DEC-258). */
export interface GetAdminConciergeOrdersByIdWishesParams {
  id: string;
}
export type GetAdminConciergeOrdersByIdWishesQuery = Record<string, never>;
export type GetAdminConciergeOrdersByIdWishesHeaders = Record<string, never>;
export type GetAdminConciergeOrdersByIdWishesResponse = PaginatedList<ConciergeOrderWish>;

/** E-243 POST /v1/admin/concierge/orders/:id/cancel. Auth: ops,owner. */
export interface PostAdminConciergeOrdersByIdCancelParams {
  id: string;
}
export interface PostAdminConciergeOrdersByIdCancelBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminConciergeOrdersByIdCancelHeaders = Record<string, never>;
export type PostAdminConciergeOrdersByIdCancelResponse = ConciergeOrder;

/** E-39 POST /v1/admin/concierge/orders/:id/maker. Auth: ops,owner. */
export interface PostAdminConciergeOrdersByIdMakerParams {
  id: string;
}
export interface PostAdminConciergeOrdersByIdMakerBody {
  /** string Maker.id (the maker the staff member saw on the order; an empty string when it had none; a different maker now answers 409 order_changed and nothing changes) */
  expectedMaker: string;
  /** string Maker.id (required: the button is disabled until one is picked) */
  maker?: string;
  /** string */
  makerId?: string;
  /** string (trimmed, 4 or more characters; the Confirm dialog disables the button below 4, the seam throws 'failed') */
  reason?: string;
}
export type PostAdminConciergeOrdersByIdMakerHeaders = Record<string, never>;
export type PostAdminConciergeOrdersByIdMakerResponse = ConciergeOrder;

/** E-244 GET /v1/concierge-orders. Auth: own records. */
export type GetConciergeOrdersParams = Record<string, never>;
export interface GetConciergeOrdersQuery {
  cursor?: string;
  limit?: number;
}
export type GetConciergeOrdersHeaders = Record<string, never>;
export type GetConciergeOrdersResponse = PaginatedList<ConciergeOrder>;

/** E-40 POST /v1/concierge-orders. Auth: business; signed in. */
export type PostConciergeOrdersParams = Record<string, never>;
export interface PostConciergeOrdersBody {
  /** string */
  brief: string;
  /** integer */
  count: number;
  /** string */
  kind: string;
  /** boolean */
  rush: boolean;
  /** array<string> (optional; the names of a sheet, 2 to 500 for a list, at most 1 for a single wish; each up to 120 characters; judged again on the server) */
  names?: string[];
}
export type PostConciergeOrdersHeaders = Record<string, never>;
export type PostConciergeOrdersResponse = ConciergeOrder;

/** E-245 GET /v1/concierge-orders/:id. Auth: own records. */
export interface GetConciergeOrdersByIdParams {
  id: string;
}
export type GetConciergeOrdersByIdQuery = Record<string, never>;
export type GetConciergeOrdersByIdHeaders = Record<string, never>;
export type GetConciergeOrdersByIdResponse = ConciergeOrder;

/** E-246 POST /v1/concierge-orders/:id/cancel. Auth: own records. */
export interface PostConciergeOrdersByIdCancelParams {
  id: string;
}
export type PostConciergeOrdersByIdCancelBody = Record<string, never>;
export type PostConciergeOrdersByIdCancelHeaders = Record<string, never>;
export type PostConciergeOrdersByIdCancelResponse = ConciergeOrder;

/** E-41 GET /v1/admin/creators. Auth: finance,ops,owner,reviewer. */
export type GetAdminCreatorsParams = Record<string, never>;
export interface GetAdminCreatorsQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminCreatorsHeaders = Record<string, never>;
export type GetAdminCreatorsResponse = PaginatedList<Creator>;

/** E-42 GET /v1/creators. Auth: public; business; creator; signed in. */
export type GetCreatorsParams = Record<string, never>;
export interface GetCreatorsQuery {
  cursor?: string;
  limit?: number;
}
export type GetCreatorsHeaders = Record<string, never>;
export type GetCreatorsResponse = PaginatedList<Creator>;

/** E-236 GET /v1/creators/:handle. Auth: public. */
export interface GetCreatorsByHandleParams {
  handle: string;
}
export type GetCreatorsByHandleQuery = Record<string, never>;
export type GetCreatorsByHandleHeaders = Record<string, never>;
export type GetCreatorsByHandleResponse = Creator;

/** E-285 GET /v1/creators/:handle/styles. Auth: public. */
export interface GetCreatorsByHandleStylesParams {
  handle: string;
}
export interface GetCreatorsByHandleStylesQuery {
  cursor?: string;
  limit?: number;
}
export type GetCreatorsByHandleStylesHeaders = Record<string, never>;
export type GetCreatorsByHandleStylesResponse = PaginatedList<Style>;

/** E-283 GET /v1/creators/:handle/wishes. Auth: public. */
export interface GetCreatorsByHandleWishesParams {
  handle: string;
}
export interface GetCreatorsByHandleWishesQuery {
  cursor?: string;
  limit?: number;
}
export type GetCreatorsByHandleWishesHeaders = Record<string, never>;
export type GetCreatorsByHandleWishesResponse = PaginatedList<PublishedWish>;

/** E-288 GET /v1/sample-wishes/:kind/:occasion. Auth: public. */
export interface GetSampleWishesByKindByOccasionParams {
  kind: string;
  occasion: string;
}
export type GetSampleWishesByKindByOccasionQuery = Record<string, never>;
export type GetSampleWishesByKindByOccasionHeaders = Record<string, never>;
export type GetSampleWishesByKindByOccasionResponse = SampleWish;

/** E-287 GET /v1/sample-wishes. Auth: public. */
export type GetSampleWishesParams = Record<string, never>;
export interface GetSampleWishesQuery {
  /** string (optional: only the samples of this kind; a slug) */
  kind?: string;
}
export type GetSampleWishesHeaders = Record<string, never>;
export type GetSampleWishesResponse = PaginatedList<SampleWish>;

/** E-43 GET /v1/studio/me. Auth: creator. */
export type GetStudioMeParams = Record<string, never>;
export type GetStudioMeQuery = Record<string, never>;
export type GetStudioMeHeaders = Record<string, never>;
export type GetStudioMeResponse = CreatorState;

/** E-44 PATCH /v1/studio/me. Auth: creator. */
export type PatchStudioMeParams = Record<string, never>;
export interface PatchStudioMeBody {
  /** boolean: the Studio on or off */
  on?: boolean;
  /** HW3: false turns Signed off (it runs to its paid day and is not renewed); true turns it back on before that day, at no cost */
  signed?: boolean;
  /** HW3: open moves from the Creator plan to Open (the paid time runs on, nothing is refunded); creator moves back before the paid day, at no cost */
  plan?: "open" | "creator";
}
export type PatchStudioMeHeaders = Record<string, never>;
export type PatchStudioMeResponse = CreatorState;

/** E-45 GET /v1/me/dates. Auth: business; signed in. */
export type GetMeDatesParams = Record<string, never>;
export interface GetMeDatesQuery {
  cursor?: string;
  limit?: number;
}
export type GetMeDatesHeaders = Record<string, never>;
export type GetMeDatesResponse = PaginatedList<DateRow>;

/** E-46 POST /v1/me/dates. Auth: business; creator; signed in. */
export type PostMeDatesParams = Record<string, never>;
export interface PostMeDatesBody {
  /** string yyyy-mm-dd */
  date: DateOnly;
  /** string client uid() */
  id?: string;
  /** string trimmed */
  name: string;
  /** string */
  what: string;
  /** string */
  who: string;
}
export type PostMeDatesHeaders = Record<string, never>;
export type PostMeDatesResponse = DateRow;

/** E-47 DELETE /v1/me/dates/:id. Auth: signed in. */
export interface DeleteMeDatesByIdParams {
  id: string;
}
export type DeleteMeDatesByIdBody = Record<string, never>;
export type DeleteMeDatesByIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteMeDatesByIdResponse = NoContent;

/** E-48 GET /v1/me/dates/:id. Auth: business; creator; signed in. */
export interface GetMeDatesByIdParams {
  id: string;
}
export type GetMeDatesByIdQuery = Record<string, never>;
export type GetMeDatesByIdHeaders = Record<string, never>;
export type GetMeDatesByIdResponse = DateRow;

/** E-49 PUT /v1/admin/showing/day/:date. Auth: moderator,ops,owner. */
export interface PutAdminShowingDayByDateParams {
  date: string;
}
export interface PutAdminShowingDayByDateBody {
  /** string (min 4 chars after trim; written to the audit log) */
  reason: string;
  /** string (Wish.no of a listed wish) */
  wish: string;
}
export type PutAdminShowingDayByDateHeaders = Record<string, never>;
export type PutAdminShowingDayByDateResponse = DayPick;

/** E-255 GET /v1/admin/showing/days. Auth: moderator,ops,owner. */
export type GetAdminShowingDaysParams = Record<string, never>;
export interface GetAdminShowingDaysQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminShowingDaysHeaders = Record<string, never>;
export type GetAdminShowingDaysResponse = PaginatedList<DayPick>;

/** E-50 GET /v1/admin/earnings. Auth: finance,owner. */
export type GetAdminEarningsParams = Record<string, never>;
export interface GetAdminEarningsQuery {
  /** date */
  from: DateOnly;
  /** date */
  to: DateOnly;
  cursor?: string;
  limit?: number;
}
export type GetAdminEarningsHeaders = Record<string, never>;
export type GetAdminEarningsResponse = PaginatedList<EarningsSummary>;

/** E-51 GET /v1/ending-purposes. Auth: signed in. */
export type GetEndingPurposesParams = Record<string, never>;
export interface GetEndingPurposesQuery {
  cursor?: string;
  limit?: number;
}
export type GetEndingPurposesHeaders = Record<string, never>;
export type GetEndingPurposesResponse = PaginatedList<EndingPurpose>;

/** E-52 POST /v1/events. Auth: signed in. */
export type PostEventsParams = Record<string, never>;
export interface PostEventsBody {
  /** string */
  name: string;
  /** object */
  props: Record<string, unknown>;
}
export type PostEventsHeaders = Record<string, never>;
export type PostEventsResponse = Empty;

/** E-53 GET /v1/auth/google/callback. Auth: public. */
export type GetAuthGoogleCallbackParams = Record<string, never>;
export interface GetAuthGoogleCallbackQuery {
  /** string */
  code: string;
  /** string */
  state: string;
}
export type GetAuthGoogleCallbackHeaders = Record<string, never>;
export type GetAuthGoogleCallbackResponse = AuthResult;

/** E-54 POST /v1/auth/google/start. Auth: public. */
export type PostAuthGoogleStartParams = Record<string, never>;
export interface PostAuthGoogleStartBody {
  /** string */
  returnTo?: string;
}
export type PostAuthGoogleStartHeaders = Record<string, never>;
export type PostAuthGoogleStartResponse = GoogleStart;

/** E-55 DELETE /v1/me/google. Auth: signed in. */
export type DeleteMeGoogleParams = Record<string, never>;
export interface DeleteMeGoogleBody {
  /** string */
  id: string;
}
export type DeleteMeGoogleHeaders = Record<string, never>;
export type DeleteMeGoogleResponse = Empty;

/** E-56 POST /v1/me/google. Auth: signed in. */
export type PostMeGoogleParams = Record<string, never>;
export interface PostMeGoogleBody {
  /** string */
  code: string;
  /** string */
  state: string;
}
export type PostMeGoogleHeaders = Record<string, never>;
export type PostMeGoogleResponse = ExternalIdentity;

/** E-57 DELETE /v1/creators/:handle/follow. Auth: business; creator; signed in. */
export interface DeleteCreatorsByHandleFollowParams {
  handle: string;
}
export type DeleteCreatorsByHandleFollowBody = Record<string, never>;
export type DeleteCreatorsByHandleFollowHeaders = Record<string, never>;
export type DeleteCreatorsByHandleFollowResponse = FollowResponse;

/** E-58 PUT /v1/creators/:handle/follow. Auth: business; creator; signed in. */
export interface PutCreatorsByHandleFollowParams {
  handle: string;
}
export type PutCreatorsByHandleFollowBody = Record<string, never>;
export type PutCreatorsByHandleFollowHeaders = Record<string, never>;
export type PutCreatorsByHandleFollowResponse = FollowResponse;

/** E-59 GET /v1/business/invoices. Auth: business. */
export type GetBusinessInvoicesParams = Record<string, never>;
export interface GetBusinessInvoicesQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessInvoicesHeaders = Record<string, never>;
export type GetBusinessInvoicesResponse = PaginatedList<Invoice>;

/** E-60 GET /v1/business/invoices/:id/file. Auth: business. */
export interface GetBusinessInvoicesByIdFileParams {
  id: string;
}
export type GetBusinessInvoicesByIdFileQuery = Record<string, never>;
export type GetBusinessInvoicesByIdFileHeaders = Record<string, never>;
export type GetBusinessInvoicesByIdFileResponse = InvoiceFile;

/** E-61 GET /v1/admin/jobs. Auth: ops,owner. */
export type GetAdminJobsParams = Record<string, never>;
export interface GetAdminJobsQuery {
  /** string? */
  status?: string;
  /** string? */
  type?: string;
  cursor?: string;
  limit?: number;
}
export type GetAdminJobsHeaders = Record<string, never>;
export type GetAdminJobsResponse = PaginatedList<Job>;

/** E-62 POST /v1/admin/jobs/:id/retry. Auth: ops,owner. */
export interface PostAdminJobsByIdRetryParams {
  id: string;
}
export interface PostAdminJobsByIdRetryBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminJobsByIdRetryHeaders = Record<string, never>;
export type PostAdminJobsByIdRetryResponse = Job;

/** E-63 GET /v1/admin/ledger. Auth: finance,ops,owner. */
export type GetAdminLedgerParams = Record<string, never>;
export interface GetAdminLedgerQuery {
  /** string YYYY-MM-DD (optional; the day to show, default the latest day checked) */
  day?: DateOnly;
}
export type GetAdminLedgerHeaders = Record<string, never>;
export type GetAdminLedgerResponse = LedgerDay;

/** E-64 GET /v1/admin/ledger-entries. Auth: finance,owner. */
export type GetAdminLedgerEntriesParams = Record<string, never>;
export interface GetAdminLedgerEntriesQuery {
  /** string? */
  account?: string;
  /** date */
  from: DateOnly;
  /** date */
  to: DateOnly;
  cursor?: string;
  limit?: number;
}
export type GetAdminLedgerEntriesHeaders = Record<string, never>;
export type GetAdminLedgerEntriesResponse = PaginatedList<LedgerEntry>;

/** E-65 INTERNAL port:ledger#daily-settlement. Auth: internal. */
export interface InternalLedgerDailySettlementParams {
  ledger: string;
}
export type InternalLedgerDailySettlementBody = Record<string, never>;
export type InternalLedgerDailySettlementHeaders = Record<string, never>;
export type InternalLedgerDailySettlementResponse = void;

/** E-66 GET /v1/business/logins. Auth: business. */
export type GetBusinessLoginsParams = Record<string, never>;
export interface GetBusinessLoginsQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessLoginsHeaders = Record<string, never>;
export type GetBusinessLoginsResponse = PaginatedList<Login>;

/** E-67 POST /v1/business/logins. Auth: business. */
export type PostBusinessLoginsParams = Record<string, never>;
export interface PostBusinessLoginsBody {
  /** string: email regex or >=7 digits, validated client-side */
  contact: string;
}
export type PostBusinessLoginsHeaders = Record<string, never>;
export type PostBusinessLoginsResponse = Login;

/** E-68 DELETE /v1/business/logins/:id. Auth: business. */
export interface DeleteBusinessLoginsByIdParams {
  id: string;
}
export type DeleteBusinessLoginsByIdBody = Record<string, never>;
export type DeleteBusinessLoginsByIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteBusinessLoginsByIdResponse = NoContent;

/** E-69 GET /v1/admin/concierge/makers. Auth: maker,ops,owner. */
export type GetAdminConciergeMakersParams = Record<string, never>;
export interface GetAdminConciergeMakersQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminConciergeMakersHeaders = Record<string, never>;
export type GetAdminConciergeMakersResponse = PaginatedList<Maker>;

/** E-70 POST /v1/admin/messages/:id/resend. Auth: ops,owner,support. */
export interface PostAdminMessagesByIdResendParams {
  id: string;
}
export interface PostAdminMessagesByIdResendBody {
  /** string, at least 4 chars */
  reason: string;
}
export type PostAdminMessagesByIdResendHeaders = Record<string, never>;
export type PostAdminMessagesByIdResendResponse = MessageDelivery;

/** E-71 GET /v1/admin/messages/log. Auth: ops,owner,support. */
export type GetAdminMessagesLogParams = Record<string, never>;
export interface GetAdminMessagesLogQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminMessagesLogHeaders = Record<string, never>;
export type GetAdminMessagesLogResponse = PaginatedList<MessageDelivery>;

/** E-72 POST /v1/webhooks/email. Auth: webhook signature. */
export type PostWebhooksEmailParams = Record<string, never>;
export type PostWebhooksEmailBody = Record<string, never>;
export interface PostWebhooksEmailHeaders {
  "signature": string;
}
export type PostWebhooksEmailResponse = Empty;

/** E-73 INTERNAL port:message-deliveries#send. Auth: internal. */
export interface InternalMessageDeliveriesSendParams {
  message: string;
}
export interface InternalMessageDeliveriesSendBody {
  /** string */
  idempotencyKey: string;
  /** string */
  templateKey: string;
  /** string */
  to: string;
  /** object */
  vars: Record<string, unknown>;
}
export type InternalMessageDeliveriesSendHeaders = Record<string, never>;
export type InternalMessageDeliveriesSendResponse = MessageDelivery;

/** E-74 GET /v1/moments. Auth: business; creator; signed in. */
export type GetMomentsParams = Record<string, never>;
export interface GetMomentsQuery {
  cursor?: string;
  limit?: number;
}
export type GetMomentsHeaders = Record<string, never>;
export type GetMomentsResponse = PaginatedList<Moment>;

/** E-75 GET /v1/admin/messages/templates. Auth: ops,owner,support. */
export type GetAdminMessagesTemplatesParams = Record<string, never>;
export interface GetAdminMessagesTemplatesQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminMessagesTemplatesHeaders = Record<string, never>;
export type GetAdminMessagesTemplatesResponse = PaginatedList<MessageTemplate>;

/** E-76 PUT /v1/admin/messages/templates/:key. Auth: ops,owner,support. */
export interface PutAdminMessagesTemplatesByKeyParams {
  key: string;
}
export interface PutAdminMessagesTemplatesByKeyBody {
  /** string non-empty */
  body: string;
  /** string, at least 4 chars */
  reason: string;
  /** string non-empty */
  subject: string;
}
export type PutAdminMessagesTemplatesByKeyHeaders = Record<string, never>;
export type PutAdminMessagesTemplatesByKeyResponse = MessageTemplate;

/** E-77 GET /v1/me/notices. Auth: signed in. */
export type GetMeNoticesParams = Record<string, never>;
export interface GetMeNoticesQuery {
  cursor?: string;
  limit?: number;
}
export type GetMeNoticesHeaders = Record<string, never>;
export type GetMeNoticesResponse = PaginatedList<Notice>;

/** E-309 GET /v1/me/notice-prefs. Auth: signed in. */
export type GetMeNoticePrefsParams = Record<string, never>;
export type GetMeNoticePrefsQuery = Record<string, never>;
export type GetMeNoticePrefsHeaders = Record<string, never>;
export type GetMeNoticePrefsResponse = NoticePrefs;

/** E-78 PATCH /v1/me/notice-prefs. Auth: signed in. */
export type PatchMeNoticePrefsParams = Record<string, never>;
export interface PatchMeNoticePrefsBody {
  /** array<string> (optional; left out, nothing changes and the answer is the current choices) */
  muted?: string[];
}
export type PatchMeNoticePrefsHeaders = Record<string, never>;
export type PatchMeNoticePrefsResponse = NoticePrefs;

/** E-79 GET /v1/admin/numbers. Auth: finance,ops,owner. */
export type GetAdminNumbersParams = Record<string, never>;
export type GetAdminNumbersQuery = Record<string, never>;
export type GetAdminNumbersHeaders = Record<string, never>;
export type GetAdminNumbersResponse = Numbers;

/** E-80 PUT /v1/admin/numbers/targets. Auth: finance,owner. */
export type PutAdminNumbersTargetsParams = Record<string, never>;
export interface PutAdminNumbersTargetsBody {
  /** 'tickets'|'extras'|'keeps'|'pass'|'pro_plans'|'vault_space'|'concierge'|'creator_plans' (enum, DEC-132) */
  line: "tickets" | "extras" | "keeps" | "pass" | "pro_plans" | "vault_space" | "concierge" | "creator_plans";
  /** 'month' (DEC-132) */
  period: "month";
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** integer (kobo) */
  targetKobo: Kobo;
}
export type PutAdminNumbersTargetsHeaders = Record<string, never>;
export type PutAdminNumbersTargetsResponse = NumbersTarget;

/** E-81 GET /v1/opening-defs. Auth: signed in. */
export type GetOpeningDefsParams = Record<string, never>;
export interface GetOpeningDefsQuery {
  cursor?: string;
  limit?: number;
}
export type GetOpeningDefsHeaders = Record<string, never>;
export type GetOpeningDefsResponse = PaginatedList<OpeningDef>;

/** E-82 GET /v1/admin/overview. Auth: finance,maker,moderator,ops,owner,reviewer,support. */
export type GetAdminOverviewParams = Record<string, never>;
export type GetAdminOverviewQuery = Record<string, never>;
export type GetAdminOverviewHeaders = Record<string, never>;
export type GetAdminOverviewResponse = Overview;

/** E-83 GET /v1/me/pass. Auth: signed in. */
export type GetMePassParams = Record<string, never>;
export type GetMePassQuery = Record<string, never>;
export type GetMePassHeaders = Record<string, never>;
export type GetMePassResponse = PassMembership;

/** E-84 GET /v1/admin/payments. Auth: finance,ops,owner. */
export type GetAdminPaymentsParams = Record<string, never>;
export interface GetAdminPaymentsQuery {
  /** string (optional; such as refund_due) */
  flag?: string;
  /** string (optional; a reference, a wish number or the payer's email) */
  q?: string;
  /** string (optional; a payment's state, refund-started or refund-waiting) */
  state?: string;
  /** string (optional; one of the four State chips: paid, failed, refund-started, refunded) */
  group?: string;
  cursor?: string;
  limit?: number;
}
export type GetAdminPaymentsHeaders = Record<string, never>;
export type GetAdminPaymentsResponse = PaginatedList<Payment>;

/** E-313 GET /v1/admin/payments/counts. Auth: finance,ops,owner. */
export type GetAdminPaymentsCountsParams = Record<string, never>;
export interface GetAdminPaymentsCountsQuery {
  /** string (optional; a reference, a wish number or the payer's email) */
  q?: string;
  /** string (optional; such as refund_due) */
  flag?: string;
}
export type GetAdminPaymentsCountsHeaders = Record<string, never>;
export type GetAdminPaymentsCountsResponse = PaymentCounts;

/** E-85 GET /v1/admin/payments/:reference. Auth: finance,ops,owner. */
export interface GetAdminPaymentsByReferenceParams {
  reference: string;
}
export type GetAdminPaymentsByReferenceQuery = Record<string, never>;
export type GetAdminPaymentsByReferenceHeaders = Record<string, never>;
export type GetAdminPaymentsByReferenceResponse = Payment;

/** E-314 GET /v1/admin/team/access. Auth: owner. */
export type GetAdminTeamAccessParams = Record<string, never>;
export type GetAdminTeamAccessQuery = Record<string, never>;
export type GetAdminTeamAccessHeaders = Record<string, never>;
export type GetAdminTeamAccessResponse = PaginatedList<RoleAccess>;

/** E-86 POST /v1/admin/payments/:reference/refund. Auth: finance,ops,owner. */
export interface PostAdminPaymentsByReferenceRefundParams {
  reference: string;
}
export interface PostAdminPaymentsByReferenceRefundBody {
  /** string (trimmed, 4 or more characters; the Confirm dialog disables the button below 4, the seam throws 'failed') */
  reason: string;
}
export type PostAdminPaymentsByReferenceRefundHeaders = Record<string, never>;
export type PostAdminPaymentsByReferenceRefundResponse = Payment;

/** E-240 GET /v1/payments. Auth: own records. */
export type GetPaymentsParams = Record<string, never>;
export interface GetPaymentsQuery {
  cursor?: string;
  limit?: number;
}
export type GetPaymentsHeaders = Record<string, never>;
export type GetPaymentsResponse = PaginatedList<Payment>;

/** E-87 POST /v1/payments. Auth: public; business; creator; signed in. */
export type PostPaymentsParams = Record<string, never>;
export interface PostPaymentsBody {
  /** 7 if openedAt (TERM_DAYS.keepsake - TERM_DAYS.moment) */
  extraDays?: unknown;
  /** string */
  id?: string;
  /** 'starter'|'studio'|'pack' */
  key?: "starter" | "studio" | "pack";
  /** object */
  options?: Record<string, unknown>;
  /** number (1 from the UI) */
  packs?: number;
  /** open|creator */
  plan?: "open" | "creator";
  /** string */
  purpose?: string;
  /** string (optional: where the payer comes back to, a path on our own site that starts with one '/', no query or #; the server adds ?reference=; DEC-275) */
  returnPath?: string;
  /** string */
  subjectId?: string;
  /** 'moment'|'keepsake'|'signature'|'premiere' */
  ticket?: "moment" | "keepsake" | "signature" | "premiere";
  /** string */
  title?: string;
  /** 'card'|'transfer'|'ussd' (PaySheet) */
  way?: "card" | "transfer" | "ussd";
}
export interface PostPaymentsHeaders {
  "idempotency-key": string;
}
export type PostPaymentsResponse = PaymentStarted<PassMembership>;

/** E-88 GET /v1/payments/:reference. Auth: own records. */
export interface GetPaymentsByReferenceParams {
  reference: string;
}
export type GetPaymentsByReferenceQuery = Record<string, never>;
export type GetPaymentsByReferenceHeaders = Record<string, never>;
export type GetPaymentsByReferenceResponse = Payment;

/** E-90 INTERNAL port:fulfilment#concierge.single. Auth: internal. */
export interface InternalFulfilmentConciergeSingleParams {
  fulfilment: string;
}
export type InternalFulfilmentConciergeSingleBody = Record<string, never>;
export type InternalFulfilmentConciergeSingleHeaders = Record<string, never>;
export type InternalFulfilmentConciergeSingleResponse = void;

/** E-91 INTERNAL port:fulfilment#creator.credit-pack. Auth: internal. */
export interface InternalFulfilmentCreatorCreditPackParams {
  fulfilment: string;
}
export type InternalFulfilmentCreatorCreditPackBody = Record<string, never>;
export type InternalFulfilmentCreatorCreditPackHeaders = Record<string, never>;
export type InternalFulfilmentCreatorCreditPackResponse = void;

/** E-92 INTERNAL port:fulfilment#creator.extra-review. Auth: internal. */
export interface InternalFulfilmentCreatorExtraReviewParams {
  fulfilment: string;
}
export type InternalFulfilmentCreatorExtraReviewBody = Record<string, never>;
export type InternalFulfilmentCreatorExtraReviewHeaders = Record<string, never>;
export type InternalFulfilmentCreatorExtraReviewResponse = void;

/** E-93 INTERNAL port:fulfilment#creator.plan. Auth: internal. */
export interface InternalFulfilmentCreatorPlanParams {
  fulfilment: string;
}
export type InternalFulfilmentCreatorPlanBody = Record<string, never>;
export type InternalFulfilmentCreatorPlanHeaders = Record<string, never>;
export type InternalFulfilmentCreatorPlanResponse = void;

/** E-94 INTERNAL port:fulfilment#creator.signed. Auth: internal. */
export interface InternalFulfilmentCreatorSignedParams {
  fulfilment: string;
}
export type InternalFulfilmentCreatorSignedBody = Record<string, never>;
export type InternalFulfilmentCreatorSignedHeaders = Record<string, never>;
export type InternalFulfilmentCreatorSignedResponse = void;

/** E-95 INTERNAL port:fulfilment#extra.clip-15s. Auth: internal. */
export interface InternalFulfilmentExtraClip15sParams {
  fulfilment: string;
}
export type InternalFulfilmentExtraClip15sBody = Record<string, never>;
export type InternalFulfilmentExtraClip15sHeaders = Record<string, never>;
export type InternalFulfilmentExtraClip15sResponse = void;

/** E-96 INTERNAL port:fulfilment#extra.clip-60s. Auth: internal. */
export interface InternalFulfilmentExtraClip60sParams {
  fulfilment: string;
}
export type InternalFulfilmentExtraClip60sBody = Record<string, never>;
export type InternalFulfilmentExtraClip60sHeaders = Record<string, never>;
export type InternalFulfilmentExtraClip60sResponse = void;

/** E-97 INTERNAL port:fulfilment#extra.five-photos. Auth: internal. */
export interface InternalFulfilmentExtraFivePhotosParams {
  fulfilment: string;
}
export type InternalFulfilmentExtraFivePhotosBody = Record<string, never>;
export type InternalFulfilmentExtraFivePhotosHeaders = Record<string, never>;
export type InternalFulfilmentExtraFivePhotosResponse = void;

/** E-98 INTERNAL port:fulfilment#extra.portrait-video. Auth: internal. */
export interface InternalFulfilmentExtraPortraitVideoParams {
  fulfilment: string;
}
export type InternalFulfilmentExtraPortraitVideoBody = Record<string, never>;
export type InternalFulfilmentExtraPortraitVideoHeaders = Record<string, never>;
export type InternalFulfilmentExtraPortraitVideoResponse = void;

/** E-99 INTERNAL port:fulfilment#extra.premium-style. Auth: internal. */
export interface InternalFulfilmentExtraPremiumStyleParams {
  fulfilment: string;
}
export type InternalFulfilmentExtraPremiumStyleBody = Record<string, never>;
export type InternalFulfilmentExtraPremiumStyleHeaders = Record<string, never>;
export type InternalFulfilmentExtraPremiumStyleResponse = void;

/** E-100 INTERNAL port:fulfilment#extra.qr-card. Auth: internal. */
export interface InternalFulfilmentExtraQrCardParams {
  fulfilment: string;
}
export type InternalFulfilmentExtraQrCardBody = Record<string, never>;
export type InternalFulfilmentExtraQrCardHeaders = Record<string, never>;
export type InternalFulfilmentExtraQrCardResponse = void;

/** E-101 INTERNAL port:fulfilment#keep.half. Auth: internal. */
export interface InternalFulfilmentKeepHalfParams {
  fulfilment: string;
}
export type InternalFulfilmentKeepHalfBody = Record<string, never>;
export type InternalFulfilmentKeepHalfHeaders = Record<string, never>;
export type InternalFulfilmentKeepHalfResponse = void;

/** E-102 INTERNAL port:fulfilment#keep.month. Auth: internal. */
export interface InternalFulfilmentKeepMonthParams {
  fulfilment: string;
}
export type InternalFulfilmentKeepMonthBody = Record<string, never>;
export type InternalFulfilmentKeepMonthHeaders = Record<string, never>;
export type InternalFulfilmentKeepMonthResponse = void;

/** E-103 INTERNAL port:fulfilment#keep.year. Auth: internal. */
export interface InternalFulfilmentKeepYearParams {
  fulfilment: string;
}
export type InternalFulfilmentKeepYearBody = Record<string, never>;
export type InternalFulfilmentKeepYearHeaders = Record<string, never>;
export type InternalFulfilmentKeepYearResponse = void;

/** E-104 INTERNAL port:fulfilment#pass.year. Auth: internal. */
export interface InternalFulfilmentPassYearParams {
  fulfilment: string;
}
export type InternalFulfilmentPassYearBody = Record<string, never>;
export type InternalFulfilmentPassYearHeaders = Record<string, never>;
export type InternalFulfilmentPassYearResponse = void;

/** E-105 INTERNAL port:fulfilment#pro.pack. Auth: internal. */
export interface InternalFulfilmentProPackParams {
  fulfilment: string;
}
export type InternalFulfilmentProPackBody = Record<string, never>;
export type InternalFulfilmentProPackHeaders = Record<string, never>;
export type InternalFulfilmentProPackResponse = void;

/** E-106 INTERNAL port:fulfilment#pro.starter. Auth: internal. */
export interface InternalFulfilmentProStarterParams {
  fulfilment: string;
}
export type InternalFulfilmentProStarterBody = Record<string, never>;
export type InternalFulfilmentProStarterHeaders = Record<string, never>;
export type InternalFulfilmentProStarterResponse = void;

/** E-107 INTERNAL port:fulfilment#pro.studio. Auth: internal. */
export interface InternalFulfilmentProStudioParams {
  fulfilment: string;
}
export type InternalFulfilmentProStudioBody = Record<string, never>;
export type InternalFulfilmentProStudioHeaders = Record<string, never>;
export type InternalFulfilmentProStudioResponse = void;

/** E-108 INTERNAL port:fulfilment#ticket.keepsake. Auth: internal. */
export interface InternalFulfilmentTicketKeepsakeParams {
  fulfilment: string;
}
export type InternalFulfilmentTicketKeepsakeBody = Record<string, never>;
export type InternalFulfilmentTicketKeepsakeHeaders = Record<string, never>;
export type InternalFulfilmentTicketKeepsakeResponse = void;

/** E-109 INTERNAL port:fulfilment#ticket.moment. Auth: internal. */
export interface InternalFulfilmentTicketMomentParams {
  fulfilment: string;
}
export type InternalFulfilmentTicketMomentBody = Record<string, never>;
export type InternalFulfilmentTicketMomentHeaders = Record<string, never>;
export type InternalFulfilmentTicketMomentResponse = void;

/** E-110 INTERNAL port:fulfilment#ticket.premiere. Auth: internal. */
export interface InternalFulfilmentTicketPremiereParams {
  fulfilment: string;
}
export type InternalFulfilmentTicketPremiereBody = Record<string, never>;
export type InternalFulfilmentTicketPremiereHeaders = Record<string, never>;
export type InternalFulfilmentTicketPremiereResponse = void;

/** E-111 INTERNAL port:fulfilment#ticket.signature. Auth: internal. */
export interface InternalFulfilmentTicketSignatureParams {
  fulfilment: string;
}
export type InternalFulfilmentTicketSignatureBody = Record<string, never>;
export type InternalFulfilmentTicketSignatureHeaders = Record<string, never>;
export type InternalFulfilmentTicketSignatureResponse = void;

/** E-112 INTERNAL port:fulfilment#vault.block. Auth: internal. */
export interface InternalFulfilmentVaultBlockParams {
  fulfilment: string;
}
export type InternalFulfilmentVaultBlockBody = Record<string, never>;
export type InternalFulfilmentVaultBlockHeaders = Record<string, never>;
export type InternalFulfilmentVaultBlockResponse = void;

/** E-113 INTERNAL port:fulfilment#vault.block-bulk. Auth: internal. */
export interface InternalFulfilmentVaultBlockBulkParams {
  fulfilment: string;
}
export type InternalFulfilmentVaultBlockBulkBody = Record<string, never>;
export type InternalFulfilmentVaultBlockBulkHeaders = Record<string, never>;
export type InternalFulfilmentVaultBlockBulkResponse = void;

/** E-114 POST /v1/admin/creators/payouts/:creator/paid. Auth: finance,owner. */
export interface PostAdminCreatorsPayoutsByCreatorPaidParams {
  creator: string;
}
export interface PostAdminCreatorsPayoutsByCreatorPaidBody {
  /** string (named in the header; the seam call does not pass it, the run is last month's) */
  month: string;
  /** string (min 4 chars after trim; written to the audit log) */
  reason: string;
}
export type PostAdminCreatorsPayoutsByCreatorPaidHeaders = Record<string, never>;
export type PostAdminCreatorsPayoutsByCreatorPaidResponse = Payout;

/** E-115 POST /v1/admin/payout-runs/:id/approve. Auth: finance,owner. */
export interface PostAdminPayoutRunsByIdApproveParams {
  id: string;
}
export interface PostAdminPayoutRunsByIdApproveBody {
  /** string */
  month: string;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminPayoutRunsByIdApproveHeaders = Record<string, never>;
export type PostAdminPayoutRunsByIdApproveResponse = PaginatedList<Payout>;

/** E-116 GET /v1/creator/payouts. Auth: creator. */
export type GetCreatorPayoutsParams = Record<string, never>;
export interface GetCreatorPayoutsQuery {
  cursor?: string;
  limit?: number;
}
export type GetCreatorPayoutsHeaders = Record<string, never>;
export type GetCreatorPayoutsResponse = PaginatedList<Payout>;

/** E-117 GET /v1/business/people. Auth: business. */
export type GetBusinessPeopleParams = Record<string, never>;
export interface GetBusinessPeopleQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessPeopleHeaders = Record<string, never>;
export type GetBusinessPeopleResponse = PaginatedList<Person>;

/** E-118 POST /v1/business/people. Auth: business. */
export type PostBusinessPeopleParams = Record<string, never>;
export interface PostBusinessPeopleBody {
  /** string yyyy-mm-dd|'' */
  birthday?: DateOnly;
  /** string */
  name: string;
  /** string */
  phone: string;
  /** string yyyy-mm-dd|'' */
  start?: DateOnly;
  /** string */
  team: string;
}
export type PostBusinessPeopleHeaders = Record<string, never>;
export type PostBusinessPeopleResponse = Person;

/** E-119 DELETE /v1/business/people/:id. Auth: business. */
export interface DeleteBusinessPeopleByIdParams {
  id: string;
}
export type DeleteBusinessPeopleByIdBody = Record<string, never>;
export type DeleteBusinessPeopleByIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteBusinessPeopleByIdResponse = NoContent;

/** E-120 PATCH /v1/business/people/:id. Auth: business. */
export interface PatchBusinessPeopleByIdParams {
  id: string;
}
export interface PatchBusinessPeopleByIdBody {
  /** string yyyy-mm-dd or '' */
  birthday?: DateOnly;
  /** string */
  name: string;
  /** string */
  phone: string;
  /** string yyyy-mm-dd or '' */
  start?: DateOnly;
  /** string */
  team: string;
}
export type PatchBusinessPeopleByIdHeaders = Record<string, never>;
export type PatchBusinessPeopleByIdResponse = Person;

/** E-121 POST /v1/business/people/import. Auth: business. */
export type PostBusinessPeopleImportParams = Record<string, never>;
export interface PostBusinessPeopleImportBody {
  /** Person[] {id,name,phone,team,birthday,start}, parsed client-side from pasted text (name,phone,team,birthday,start per line; tab or comma; header row 'name' skipped; lines without name and a readable date skipped) */
  rows: unknown;
}
export type PostBusinessPeopleImportHeaders = Record<string, never>;
export type PostBusinessPeopleImportResponse = PeopleImportResult;

/** E-122 GET /v1/play-wishes/:id. Auth: business; creator; signed in. */
export interface GetPlayWishesByIdParams {
  id: string;
}
export type GetPlayWishesByIdQuery = Record<string, never>;
export type GetPlayWishesByIdHeaders = Record<string, never>;
export type GetPlayWishesByIdResponse = PlayWish;

/** E-123 GET /v1/admin/prices. Auth: finance,ops,owner. */
export type GetAdminPricesParams = Record<string, never>;
export interface GetAdminPricesQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminPricesHeaders = Record<string, never>;
export type GetAdminPricesResponse = PaginatedList<Price>;

/** E-124 PUT /v1/admin/prices/:key. Auth: finance,owner. */
export interface PutAdminPricesByKeyParams {
  key: string;
}
export interface PutAdminPricesByKeyBody {
  /** integer (kobo, optional; at least one of priceKobo, listKobo, promotionEndsAt, payoutDay) */
  listKobo?: Kobo;
  /** integer (optional; a whole day 1 to 28, the payout run's day; at least one of priceKobo, listKobo, promotionEndsAt, payoutDay) (DEC-233) */
  payoutDay?: number;
  /** integer (kobo, optional; at least one of priceKobo, listKobo, promotionEndsAt, payoutDay) */
  priceKobo?: Kobo;
  /** time (ISO-8601, optional; at least one of priceKobo, listKobo, promotionEndsAt, payoutDay) */
  promotionEndsAt?: Instant;
  /** string (trimmed, 4 or more characters; the Confirm dialog disables the button below 4, the seam throws 'failed') */
  reason: string;
  /** string (the price-book line, DEC-138) */
  sku: string;
  /** integer (optional; the new value of a limit line limits.photoMaxBytes, limits.soundMaxBytes, limits.modelMaxBytes, limits.conciergeDeliveryHours, limits.unopenedDays or limits.conciergeFilesDays, in the line's kind: bytes, hours or days; a limit line takes it alone) (DEC-252) */
  value?: number;
}
export type PutAdminPricesByKeyHeaders = Record<string, never>;
export type PutAdminPricesByKeyResponse = Price;

/** E-125 GET /v1/price-book. Auth: public. */
export type GetPriceBookParams = Record<string, never>;
export interface GetPriceBookQuery {
  cursor?: string;
  limit?: number;
}
export type GetPriceBookHeaders = Record<string, never>;
export type GetPriceBookResponse = PriceBook;

/** E-256 GET /v1/admin/price-book-versions. Auth: finance,ops,owner. */
export type GetAdminPriceBookVersionsParams = Record<string, never>;
export interface GetAdminPriceBookVersionsQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminPriceBookVersionsHeaders = Record<string, never>;
export type GetAdminPriceBookVersionsResponse = PaginatedList<PriceBookVersion>;

/** E-126 POST /v1/admin/price-book-versions. Auth: finance,owner. */
export type PostAdminPriceBookVersionsParams = Record<string, never>;
export interface PostAdminPriceBookVersionsBody {
  /** datetime */
  effectiveFrom: Instant;
  /** string */
  note: string;
  /** array<Price> */
  prices: unknown[];
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminPriceBookVersionsHeaders = Record<string, never>;
export type PostAdminPriceBookVersionsResponse = PriceBookVersion;

/** E-127 POST /v1/admin/price-book-versions/:id/publish. Auth: owner. */
export interface PostAdminPriceBookVersionsByIdPublishParams {
  id: string;
}
export interface PostAdminPriceBookVersionsByIdPublishBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** integer */
  version: number;
}
export type PostAdminPriceBookVersionsByIdPublishHeaders = Record<string, never>;
export type PostAdminPriceBookVersionsByIdPublishResponse = PriceBookVersion;

/** E-128 GET /v1/business/usage. Auth: business. */
export type GetBusinessUsageParams = Record<string, never>;
export type GetBusinessUsageQuery = Record<string, never>;
export type GetBusinessUsageHeaders = Record<string, never>;
export type GetBusinessUsageResponse = ProUsage;

/** E-289 GET /v1/render/:token/wish. Auth: public (the render's one-use token in the address). */
export interface GetRenderByTokenWishParams {
  token: string;
}
export type GetRenderByTokenWishQuery = Record<string, never>;
export type GetRenderByTokenWishHeaders = Record<string, never>;
export type GetRenderByTokenWishResponse = RenderWish;

/** E-129 GET /v1/w/:slug. Auth: public. */
export interface GetWBySlugParams {
  slug: string;
}
export type GetWBySlugQuery = Record<string, never>;
export type GetWBySlugHeaders = Record<string, never>;
export type GetWBySlugResponse = PublicWishView;

/** E-130 POST /v1/w/:slug/favourites. Auth: public. */
export interface PostWBySlugFavouritesParams {
  slug: string;
}
export interface PostWBySlugFavouritesBody {
  /** number[] (positions in the reveal's frames, mapped via RevealPlay.index; WishPlayer/styles call act({type:'favourites',hearts}) with photo positions) */
  hearts: number[];
  /** string (reveal/wish number) */
  no: string;
}
export type PostWBySlugFavouritesHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostWBySlugFavouritesResponse = NoContent;

/** E-131 POST /v1/w/:slug/opens. Auth: public. */
export interface PostWBySlugOpensParams {
  slug: string;
}
export type PostWBySlugOpensBody = Record<string, never>;
export type PostWBySlugOpensHeaders = Record<string, never>;
export type PostWBySlugOpensResponse = PublicWishView;

/** E-257 POST /v1/w/:slug/keep. Auth: public, the link's holder (HS2). */
export interface PostWBySlugKeepParams {
  slug: string;
}
export interface PostWBySlugKeepBody {
  /** number 30|182|365 */
  days?: number;
  /** string (the payer's email: the receipt goes there; no account is made a person) */
  email: string;
  /** enum(month|half|year) */
  keep?: unknown;
  /** 'month'|'half'|'year' */
  keepKey?: "month" | "half" | "year";
  /** 'card'|'transfer'|'ussd' (PaySheet, not passed on) */
  paymentWay?: "card" | "transfer" | "ussd";
  /** string (optional: where the payer comes back to, a path on our own site that starts with one '/', no query or #; the server adds ?reference=; DEC-275) */
  returnPath?: string;
}
export interface PostWBySlugKeepHeaders {
  "idempotency-key": string;
  "x-unlock-token"?: string;
  /** the signed proof PublicWishView.keepOffer.proof gave (HS2) */
  "x-wish-proof": string;
}
export type PostWBySlugKeepResponse = PaymentStarted<PublicWishView>;

/** E-259 POST /v1/w/:slug/wake. Auth: public, the link's holder (HS2). */
export interface PostWBySlugWakeParams {
  slug: string;
}
export type PostWBySlugWakeBody = Record<string, never>;
export interface PostWBySlugWakeHeaders {
  "x-unlock-token"?: string;
  "x-wish-proof": string;
}
/** 204 No Content: the response has no body (Q12). */
export type PostWBySlugWakeResponse = void;

/** E-258 GET /v1/w/:slug/keep/:reference. Auth: public, the link's holder (HS2). */
export interface GetWBySlugKeepByReferenceParams {
  slug: string;
  reference: string;
}
export type GetWBySlugKeepByReferenceQuery = Record<string, never>;
export interface GetWBySlugKeepByReferenceHeaders {
  "x-unlock-token"?: string;
  "x-wish-proof": string;
}
export interface GetWBySlugKeepByReferenceResponse {
  payment: GetPaymentsByReferenceResponse;
  item: PublicWishView;
}

/** E-132 POST /v1/w/:slug/reaction. Auth: public. */
export interface PostWBySlugReactionParams {
  slug: string;
}
export interface PostWBySlugReactionBody {
  /** string ('Yes.' when value=='yes'; else the raw value e.g. 'no') */
  reaction: string;
  /** string */
  wishId: string;
}
export type PostWBySlugReactionHeaders = Record<string, never>;
export type PostWBySlugReactionResponse = ReactionResult;

/** E-133 POST /v1/w/:slug/take-down. Auth: public. */
export interface PostWBySlugTakeDownParams {
  slug: string;
}
export interface PostWBySlugTakeDownBody {
  /** string (optional; the code mailed to the contact address) */
  code?: string;
  /** string */
  contact: string;
}
export type PostWBySlugTakeDownHeaders = Record<string, never>;
export type PostWBySlugTakeDownResponse = TakeDownResult;

/** E-134 POST /v1/w/:slug/unlock. Auth: public. */
export interface PostWBySlugUnlockParams {
  slug: string;
}
export interface PostWBySlugUnlockBody {
  /** string? */
  answer?: string;
  /** object (opening.answer) */
  opening?: Record<string, unknown>;
  /** string? */
  passcode?: string;
}
export type PostWBySlugUnlockHeaders = Record<string, never>;
export type PostWBySlugUnlockResponse = UnlockResult;

/** E-135 POST /v1/admin/showing/requests/:id/decide. Auth: moderator,ops,owner. */
export interface PostAdminShowingRequestsByIdDecideParams {
  id: string;
}
export interface PostAdminShowingRequestsByIdDecideBody {
  /** 'approve'|'decline' */
  decision: "approve" | "decline";
  /** string (min 4 chars after trim; written to the audit log) */
  reason: string;
}
export type PostAdminShowingRequestsByIdDecideHeaders = Record<string, never>;
export type PostAdminShowingRequestsByIdDecideResponse = PublishedWish;

/** E-136 DELETE /v1/wishes/:id/publish-requests. Auth: creator; own records. */
export interface DeleteWishesByIdPublishRequestsParams {
  id: string;
}
export interface DeleteWishesByIdPublishRequestsBody {
  /** false */
  isPublic?: unknown;
  /** string */
  wishId?: string;
}
export type DeleteWishesByIdPublishRequestsHeaders = Record<string, never>;
export type DeleteWishesByIdPublishRequestsResponse = Wish;

/** E-137 POST /v1/wishes/:id/publish-requests. Auth: creator; own records. */
export interface PostWishesByIdPublishRequestsParams {
  id: string;
}
export interface PostWishesByIdPublishRequestsBody {
  /** boolean */
  consent?: boolean;
  /** boolean (checkbox gate, local only, not in payload today) */
  everyoneAgrees?: boolean;
  /** true */
  isPublic?: true;
  /** string */
  level?: string;
  /** array<string> */
  publicChapters?: string[];
  /** string */
  wishId?: string;
  /** string (G1: the receiver's email, told when the wish is shown) */
  receiverEmail?: string;
}
export type PostWishesByIdPublishRequestsHeaders = Record<string, never>;
export type PostWishesByIdPublishRequestsResponse = Wish;

/** E-138 GET /v1/admin/showing. Auth: moderator,ops,owner. */
export type GetAdminShowingParams = Record<string, never>;
export interface GetAdminShowingQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminShowingHeaders = Record<string, never>;
export type GetAdminShowingResponse = PaginatedList<PublishedWish>;

/** E-139 POST /v1/admin/showing/listed/:no/unlist. Auth: moderator,ops,owner. */
export interface PostAdminShowingListedByNoUnlistParams {
  no: string;
}
export interface PostAdminShowingListedByNoUnlistBody {
  /** string (min 4 chars after trim; written to the audit log) */
  reason: string;
}
export type PostAdminShowingListedByNoUnlistHeaders = Record<string, never>;
export type PostAdminShowingListedByNoUnlistResponse = PaginatedList<PublishedWish>;

/** E-310 GET /v1/admin/moderation/decided. Auth: moderator,ops,owner. */
export type GetAdminModerationDecidedParams = Record<string, never>;
export interface GetAdminModerationDecidedQuery {
  cursor?: string;
}
export type GetAdminModerationDecidedHeaders = Record<string, never>;
export type GetAdminModerationDecidedResponse = PaginatedList<Report>;

/** E-311 GET /v1/admin/showing/decided. Auth: moderator,ops,owner. */
export type GetAdminShowingDecidedParams = Record<string, never>;
export interface GetAdminShowingDecidedQuery {
  cursor?: string;
}
export type GetAdminShowingDecidedHeaders = Record<string, never>;
export type GetAdminShowingDecidedResponse = PaginatedList<Report>;

/** E-312 GET /v1/admin/styles/review/decided. Auth: ops,owner,reviewer. */
export type GetAdminStylesReviewDecidedParams = Record<string, never>;
export interface GetAdminStylesReviewDecidedQuery {
  cursor?: string;
}
export type GetAdminStylesReviewDecidedHeaders = Record<string, never>;
export type GetAdminStylesReviewDecidedResponse = PaginatedList<Report>;

/** E-308 GET /v1/me/saved. Auth: signed in. */
export type GetMeSavedParams = Record<string, never>;
export interface GetMeSavedQuery {
  /** string (optional; the nextCursor of the page before) */
  cursor?: string;
  /** integer (optional; 1 to 50) */
  limit?: number;
}
export type GetMeSavedHeaders = Record<string, never>;
export type GetMeSavedResponse = PaginatedList<PublishedWish>;

/** E-140 GET /v1/showing. Auth: public. */
export type GetShowingParams = Record<string, never>;
export interface GetShowingQuery {
  /** string (optional: only wishes shown in this style; a slug) */
  style?: string;
  /** boolean (optional: true answers only the wishes of the creators the signed-in account follows; an empty page when signed out) */
  following?: boolean;
  cursor?: string;
  limit?: number;
}
export type GetShowingHeaders = Record<string, never>;
export type GetShowingResponse = PaginatedList<PublishedWish>;

/** E-141 POST /v1/qr-cards. Auth: business; maker; signed in. */
export type PostQrCardsParams = Record<string, never>;
export interface PostQrCardsBody {
  /** array<string> (optional; up to 100, each up to 200 characters) */
  names?: string[];
  /** string (optional; a wish of the caller's own) */
  wishId?: string;
  /** array<string> (optional; up to 100: the wishes of an order given to the maker) */
  wishIds?: string[];
}
export type PostQrCardsHeaders = Record<string, never>;
export type PostQrCardsResponse = QrCard;

/** E-142 DELETE /v1/feed/wishes/:id/reaction. Auth: business; creator; signed in. */
export interface DeleteFeedWishesByIdReactionParams {
  id: string;
}
export interface DeleteFeedWishesByIdReactionBody {
  /** string */
  wish: string;
}
export type DeleteFeedWishesByIdReactionHeaders = Record<string, never>;
export type DeleteFeedWishesByIdReactionResponse = ReactResponse;

/** E-143 PUT /v1/feed/wishes/:id/reaction. Auth: business; creator; signed in. */
export interface PutFeedWishesByIdReactionParams {
  id: string;
}
export interface PutFeedWishesByIdReactionBody {
  /** 'love'|'joy'|'clap'|'wow' */
  reaction: "love" | "joy" | "clap" | "wow";
  /** string */
  wish: string;
}
export type PutFeedWishesByIdReactionHeaders = Record<string, never>;
export type PutFeedWishesByIdReactionResponse = ReactResponse;

/** E-144 POST /v1/admin/reconciliations. Auth: finance,owner. */
export type PostAdminReconciliationsParams = Record<string, never>;
export interface PostAdminReconciliationsBody {
  /** date */
  day: DateOnly;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminReconciliationsHeaders = Record<string, never>;
export type PostAdminReconciliationsResponse = Reconciliation;

/** E-145 POST /v1/admin/refunds. Auth: finance,owner,support. */
export type PostAdminRefundsParams = Record<string, never>;
export interface PostAdminRefundsBody {
  /** integer (kobo, positive; at most the payment's amount, checked in the service) */
  amountKobo: Kobo;
  /** string */
  paymentId: string;
  /** string (4 or more characters; DEC-125) */
  reason: string;
}
export type PostAdminRefundsHeaders = Record<string, never>;
export type PostAdminRefundsResponse = Refund;

/** E-146 POST /v1/admin/refunds/:id/approve-refund. Auth: finance,owner. */
export interface PostAdminRefundsByIdApproveRefundParams {
  id: string;
}
export interface PostAdminRefundsByIdApproveRefundBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminRefundsByIdApproveRefundHeaders = Record<string, never>;
export type PostAdminRefundsByIdApproveRefundResponse = Refund;

/** E-147 GET /v1/wishes/:id/video. Auth: signed in. */
export interface GetWishesByIdVideoParams {
  id: string;
}
export type GetWishesByIdVideoQuery = Record<string, never>;
export type GetWishesByIdVideoHeaders = Record<string, never>;
export type GetWishesByIdVideoResponse = RenderJob;

/** E-148 POST /v1/wishes/:id/video. Auth: signed in; own records. */
export interface PostWishesByIdVideoParams {
  id: string;
}
export interface PostWishesByIdVideoBody {
  /** string */
  wishId?: string;
}
export type PostWishesByIdVideoHeaders = Record<string, never>;
export type PostWishesByIdVideoResponse = PaymentStartedOrCovered<RenderJob>;

/** E-149 GET /v1/admin/moderation. Auth: moderator,ops,owner. */
export type GetAdminModerationParams = Record<string, never>;
export interface GetAdminModerationQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminModerationHeaders = Record<string, never>;
export type GetAdminModerationResponse = PaginatedList<Report>;

/** E-150 POST /v1/admin/moderation/:id/decide. Auth: moderator,ops,owner. */
export interface PostAdminModerationByIdDecideParams {
  id: string;
}
export interface PostAdminModerationByIdDecideBody {
  /** 'take_down'|'keep'|'ban'|'reject_appeal' (reject_appeal: only for an appeal against a hide; the wish stays hidden and the sender is told in neutral words) */
  decision: "take_down" | "keep" | "ban" | "reject_appeal";
  /** string (min 4 chars after trim; written to the audit log) */
  reason?: string;
}
export type PostAdminModerationByIdDecideHeaders = Record<string, never>;
export type PostAdminModerationByIdDecideResponse = Report;

/** E-151 POST /v1/reports. Auth: public. */
export type PostReportsParams = Record<string, never>;
export interface PostReportsBody {
  /** string? */
  note?: string;
  /** string */
  reason: string;
  /** string */
  slug: string;
}
export type PostReportsHeaders = Record<string, never>;
export type PostReportsResponse = Report;

/** E-152 GET /v1/business/reveal-links/:id. Auth: business. */
export interface GetBusinessRevealLinksByIdParams {
  id: string;
}
export type GetBusinessRevealLinksByIdQuery = Record<string, never>;
export type GetBusinessRevealLinksByIdHeaders = Record<string, never>;
export type GetBusinessRevealLinksByIdResponse = RevealLink;

/** E-153 POST /v1/business/reveal-links/:id/copy-link. Auth: business. */
export interface PostBusinessRevealLinksByIdCopyLinkParams {
  id: string;
}
export interface PostBusinessRevealLinksByIdCopyLinkBody {
  /** 'proofs'|'finals' */
  set: "proofs" | "finals";
}
export type PostBusinessRevealLinksByIdCopyLinkHeaders = Record<string, never>;
export type PostBusinessRevealLinksByIdCopyLinkResponse = string;

/** E-247 POST /v1/business/reveal-links/:id/off. Auth: business. */
export interface PostBusinessRevealLinksByIdOffParams {
  id: string;
}
export type PostBusinessRevealLinksByIdOffBody = Record<string, never>;
export type PostBusinessRevealLinksByIdOffHeaders = Record<string, never>;
export type PostBusinessRevealLinksByIdOffResponse = RevealLink;

/** E-248 GET /v1/r/:code. Auth: public. */
export interface GetRByCodeParams {
  code: string;
}
export type GetRByCodeQuery = Record<string, never>;
export type GetRByCodeHeaders = Record<string, never>;
export type GetRByCodeResponse = RevealPlay;

/** E-249 POST /v1/r/:code/unlock. Auth: public. */
export interface PostRByCodeUnlockParams {
  code: string;
}
export interface PostRByCodeUnlockBody {
  /** string */
  passcode: string;
}
export type PostRByCodeUnlockHeaders = Record<string, never>;
export type PostRByCodeUnlockResponse = UnlockResult;

/** E-154 GET /v1/creator/earnings. Auth: creator. */
export type GetCreatorEarningsParams = Record<string, never>;
export interface GetCreatorEarningsQuery {
  cursor?: string;
  limit?: number;
}
export type GetCreatorEarningsHeaders = Record<string, never>;
export type GetCreatorEarningsResponse = RoyaltyEarnings;

/** E-250 GET /v1/admin/support/saved-replies. Auth: ops,owner,support. */
export type GetAdminSupportSavedRepliesParams = Record<string, never>;
export interface GetAdminSupportSavedRepliesQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminSupportSavedRepliesHeaders = Record<string, never>;
export type GetAdminSupportSavedRepliesResponse = PaginatedList<SavedReply>;

/** E-251 POST /v1/admin/support/saved-replies. Auth: ops,owner,support. */
export type PostAdminSupportSavedRepliesParams = Record<string, never>;
export interface PostAdminSupportSavedRepliesBody {
  /** string (1 to 80 characters) */
  name: string;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** string (non-empty, at most 4000 characters) */
  text: string;
}
export type PostAdminSupportSavedRepliesHeaders = Record<string, never>;
export type PostAdminSupportSavedRepliesResponse = SavedReply;

/** E-252 DELETE /v1/admin/support/saved-replies/:id. Auth: ops,owner,support. */
export interface DeleteAdminSupportSavedRepliesByIdParams {
  id: string;
}
export interface DeleteAdminSupportSavedRepliesByIdBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type DeleteAdminSupportSavedRepliesByIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteAdminSupportSavedRepliesByIdResponse = NoContent;

/** E-253 PATCH /v1/admin/support/saved-replies/:id. Auth: ops,owner,support. */
export interface PatchAdminSupportSavedRepliesByIdParams {
  id: string;
}
export interface PatchAdminSupportSavedRepliesByIdBody {
  /** string (optional; 1 to 80 characters) */
  name?: string;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** string (optional; at most 4000 characters) */
  text?: string;
}
export type PatchAdminSupportSavedRepliesByIdHeaders = Record<string, never>;
export type PatchAdminSupportSavedRepliesByIdResponse = SavedReply;

/** E-155 DELETE /v1/feed/wishes/:id/save. Auth: business; creator; signed in. */
export interface DeleteFeedWishesByIdSaveParams {
  id: string;
}
export interface DeleteFeedWishesByIdSaveBody {
  /** string */
  wish: string;
}
export type DeleteFeedWishesByIdSaveHeaders = Record<string, never>;
export type DeleteFeedWishesByIdSaveResponse = SaveResponse;

/** E-156 PUT /v1/feed/wishes/:id/save. Auth: business; creator; signed in. */
export interface PutFeedWishesByIdSaveParams {
  id: string;
}
export interface PutFeedWishesByIdSaveBody {
  /** string */
  wish: string;
}
export type PutFeedWishesByIdSaveHeaders = Record<string, never>;
export type PutFeedWishesByIdSaveResponse = SaveResponse;

/** E-237 GET /v1/admin/screening-results. Auth: moderator,ops,owner. */
export type GetAdminScreeningResultsParams = Record<string, never>;
export interface GetAdminScreeningResultsQuery {
  /** pass|review|reject (optional; only results with this verdict) */
  verdict?: "pass" | "review" | "reject";
  cursor?: string;
  limit?: number;
}
export type GetAdminScreeningResultsHeaders = Record<string, never>;
export type GetAdminScreeningResultsResponse = PaginatedList<ScreeningResult>;

/** E-157 POST /v1/admin/screening-results/:id/decision. Auth: moderator. */
export interface PostAdminScreeningResultsByIdDecisionParams {
  id: string;
}
export interface PostAdminScreeningResultsByIdDecisionBody {
  /** enum(pass|reject) */
  finalVerdict: unknown;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminScreeningResultsByIdDecisionHeaders = Record<string, never>;
export type PostAdminScreeningResultsByIdDecisionResponse = ScreeningResult;

/** E-158 INTERNAL port:screening-results#screenFile. Auth: internal. */
export interface InternalScreeningResultsScreenFileParams {
  screening: string;
}
export interface InternalScreeningResultsScreenFileBody {
  /** string */
  fileId: string;
}
export type InternalScreeningResultsScreenFileHeaders = Record<string, never>;
export type InternalScreeningResultsScreenFileResponse = ScreeningResult;

/** E-159 POST /v1/auth/refresh. Auth: cookie. */
export type PostAuthRefreshParams = Record<string, never>;
export type PostAuthRefreshBody = Record<string, never>;
export type PostAuthRefreshHeaders = Record<string, never>;
export type PostAuthRefreshResponse = AuthResult;

/** E-160 POST /v1/auth/sign-out. Auth: signed in. */
export type PostAuthSignOutParams = Record<string, never>;
export type PostAuthSignOutBody = Record<string, never>;
export type PostAuthSignOutHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostAuthSignOutResponse = NoContent;

/** E-161 POST /v1/auth/sign-out-everywhere. Auth: signed in. */
export type PostAuthSignOutEverywhereParams = Record<string, never>;
export type PostAuthSignOutEverywhereBody = Record<string, never>;
export type PostAuthSignOutEverywhereHeaders = Record<string, never>;
export type PostAuthSignOutEverywhereResponse = Empty;

/** E-162 GET /v1/sessions. Auth: signed in. */
export type GetSessionsParams = Record<string, never>;
export interface GetSessionsQuery {
  cursor?: string;
  limit?: number;
}
export type GetSessionsHeaders = Record<string, never>;
export type GetSessionsResponse = PaginatedList<Session>;

/** E-163 GET /v1/admin/settings. Auth: owner. */
export type GetAdminSettingsParams = Record<string, never>;
export type GetAdminSettingsQuery = Record<string, never>;
export type GetAdminSettingsHeaders = Record<string, never>;
export type GetAdminSettingsResponse = Settings;

/** E-164 PUT /v1/admin/settings/storage. Auth: owner. */
export type PutAdminSettingsStorageParams = Record<string, never>;
export interface PutAdminSettingsStorageBody {
  /** r2|spaces */
  choice: "r2" | "spaces";
  /** string */
  reason: string;
}
export type PutAdminSettingsStorageHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PutAdminSettingsStorageResponse = NoContent;

/** E-165 PUT /v1/admin/settings/switches/:key. Auth: owner. */
export interface PutAdminSettingsSwitchesByKeyParams {
  key: string;
}
export interface PutAdminSettingsSwitchesByKeyBody {
  /** boolean */
  on: boolean;
  /** string */
  reason: string;
}
export type PutAdminSettingsSwitchesByKeyHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PutAdminSettingsSwitchesByKeyResponse = NoContent;

/** E-166 POST /v1/feed/wishes/:id/shares. Auth: business; creator; signed in. */
export interface PostFeedWishesByIdSharesParams {
  id: string;
}
export interface PostFeedWishesByIdSharesBody {
  /** string */
  style: string;
  /** string */
  wish: string;
}
export type PostFeedWishesByIdSharesHeaders = Record<string, never>;
export type PostFeedWishesByIdSharesResponse = ShareResponse;

/** E-167 GET /v1/business/shoots. Auth: business. */
export type GetBusinessShootsParams = Record<string, never>;
export interface GetBusinessShootsQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessShootsHeaders = Record<string, never>;
export type GetBusinessShootsResponse = PaginatedList<Shoot>;

/** E-168 POST /v1/business/shoots. Auth: business. */
export type PostBusinessShootsParams = Record<string, never>;
export interface PostBusinessShootsBody {
  /** string trimmed max 60 */
  client: string;
  /** date yyyy-mm-dd */
  date: DateOnly;
  /** string max 40, default 'Shoot' */
  title: string;
}
export type PostBusinessShootsHeaders = Record<string, never>;
export type PostBusinessShootsResponse = Shoot;

/** E-169 DELETE /v1/business/shoots/:id. Auth: business. */
export interface DeleteBusinessShootsByIdParams {
  id: string;
}
export type DeleteBusinessShootsByIdBody = Record<string, never>;
export type DeleteBusinessShootsByIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteBusinessShootsByIdResponse = NoContent;

/** E-170 GET /v1/business/shoots/:id. Auth: business. */
export interface GetBusinessShootsByIdParams {
  id: string;
}
export type GetBusinessShootsByIdQuery = Record<string, never>;
export type GetBusinessShootsByIdHeaders = Record<string, never>;
export type GetBusinessShootsByIdResponse = Shoot;

/** E-171 POST /v1/business/shoots/:id/files. Auth: business. */
export interface PostBusinessShootsByIdFilesParams {
  id: string;
}
export interface PostBusinessShootsByIdFilesBody {
  /** File[] image/* only, many, with progress {done,total,bytes,totalBytes} */
  files: unknown;
  /** 'proofs' (here) */
  set: "proofs";
  /** string id */
  shoot: string;
}
export type PostBusinessShootsByIdFilesHeaders = Record<string, never>;
export type PostBusinessShootsByIdFilesResponse = ShootFilesAdded;

/** E-172 POST /v1/business/shoots/:id/finals. Auth: business. */
export interface PostBusinessShootsByIdFinalsParams {
  id: string;
}
export interface PostBusinessShootsByIdFinalsBody {
  /** File[] image/*, many, with progress */
  files: unknown;
  /** 'finals' */
  set: "finals";
  /** string id */
  shoot: string;
}
export type PostBusinessShootsByIdFinalsHeaders = Record<string, never>;
export type PostBusinessShootsByIdFinalsResponse = ShootFilesAdded;

/** E-173 INTERNAL port:signed-urls#signedRead. Auth: internal. */
export interface InternalSignedUrlsSignedReadParams {
  signed: string;
}
export interface InternalSignedUrlsSignedReadBody {
  /** string */
  fileId: string;
  /** string? */
  variant?: string;
}
export type InternalSignedUrlsSignedReadHeaders = Record<string, never>;
export type InternalSignedUrlsSignedReadResponse = SignedUrl;

/** E-174 POST /v1/admin/auth/code. Auth: public. */
export type PostAdminAuthCodeParams = Record<string, never>;
export interface PostAdminAuthCodeBody {
  /** string */
  email: string;
}
export type PostAdminAuthCodeHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostAdminAuthCodeResponse = NoContent;

/** E-234 POST /v1/admin/auth/refresh. Auth: cookie. */
export type PostAdminAuthRefreshParams = Record<string, never>;
export type PostAdminAuthRefreshBody = Record<string, never>;
export type PostAdminAuthRefreshHeaders = Record<string, never>;
export type PostAdminAuthRefreshResponse = StaffAuthResult;

/** E-175 POST /v1/admin/auth/sign-out. Auth: finance,maker,moderator,ops,owner,reviewer,support. */
export type PostAdminAuthSignOutParams = Record<string, never>;
export type PostAdminAuthSignOutBody = Record<string, never>;
export type PostAdminAuthSignOutHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostAdminAuthSignOutResponse = NoContent;

/** E-176 POST /v1/admin/auth/verify. Auth: public. */
export type PostAdminAuthVerifyParams = Record<string, never>;
export interface PostAdminAuthVerifyBody {
  /** string(6 digits) */
  code: string;
  /** string */
  email: string;
}
export type PostAdminAuthVerifyHeaders = Record<string, never>;
export type PostAdminAuthVerifyResponse = StaffAuthResult;

/** E-177 PATCH /v1/admin/staff-accounts/:id. Auth: owner. */
export interface PatchAdminStaffAccountsByIdParams {
  id: string;
}
export interface PatchAdminStaffAccountsByIdBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** array<string> */
  roles: string[];
  /** integer (the version the member had when read; another change since is 409 stale_version) */
  version: number;
}
export type PatchAdminStaffAccountsByIdHeaders = Record<string, never>;
export type PatchAdminStaffAccountsByIdResponse = StaffAccount;

/** E-178 POST /v1/admin/staff-accounts/:id/suspend. Auth: owner. */
export interface PostAdminStaffAccountsByIdSuspendParams {
  id: string;
}
export interface PostAdminStaffAccountsByIdSuspendBody {
  /** string (4 or more characters; written to the audit row) */
  reason: string;
  /** integer (the version the member had when read; another change since is 409 stale_version) */
  version: number;
}
export type PostAdminStaffAccountsByIdSuspendHeaders = Record<string, never>;
export type PostAdminStaffAccountsByIdSuspendResponse = StaffAccount;

/** E-179 GET /v1/admin/team. Auth: owner. */
export type GetAdminTeamParams = Record<string, never>;
export interface GetAdminTeamQuery {
  /** 'true'|'false' (optional; removed members are left out unless 'true') */
  includeRemoved?: "true" | "false";
  cursor?: string;
  limit?: number;
}
export type GetAdminTeamHeaders = Record<string, never>;
export type GetAdminTeamResponse = PaginatedList<StaffAccount>;

/** E-180 POST /v1/admin/team/:id/remove. Auth: owner. */
export interface PostAdminTeamByIdRemoveParams {
  id: string;
}
export interface PostAdminTeamByIdRemoveBody {
  /** string */
  reason: string;
  /** integer (the version the member had when read; another change since is 409 stale_version) */
  version: number;
}
export type PostAdminTeamByIdRemoveHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostAdminTeamByIdRemoveResponse = NoContent;

/** E-181 POST /v1/admin/team/invite. Auth: owner. */
export type PostAdminTeamInviteParams = Record<string, never>;
export interface PostAdminTeamInviteBody {
  /** string (trimmed lowercased; /^\S+@\S+\.\S+$/) */
  email: string;
  /** string */
  reason?: string;
  /** Role excluding owner */
  role?: unknown;
  /** array<string> */
  roles?: string[];
}
export type PostAdminTeamInviteHeaders = Record<string, never>;
export type PostAdminTeamInviteResponse = StaffAccount;

/** E-182 POST /v1/uploads. Auth: business; creator; signed in. */
export type PostUploadsParams = Record<string, never>;
export interface PostUploadsBody {
  /** MediaRecorder blob (webm) up to 180 s, kept as data URL */
  audio?: unknown;
  /** integer */
  bytes?: number;
  /** string (the picture kinds taken are image/jpeg, image/png, image/webp and image/gif; image/heic and image/heif are refused with 422 and the words "HEIC pictures are not taken. Send a JPEG or PNG." (IM2, DEC-328)) */
  contentType?: string;
  /** File (image png/jpeg/webp/svg, sound mp3/mp4/aac/ogg/wav, model .glb/.riv) */
  file?: unknown;
  /** string (optional; the file's name, at most 200 characters; read only by the stand-in screening when STANDIN_SCREENING is set, kept nowhere else) */
  fileName?: string;
  /** image|sound|model|video (optional; the media kind, DEC-165) */
  kind?: "image" | "sound" | "model" | "video";
  /** string (photo|voice|clip|vault|studio|brand|order-photo|order-voice; what the file is for, DEC-165; order-photo and order-voice are the buyer's files for a Concierge order, subjectId is the order's id, DEC-271) */
  purpose?: string;
  /** number */
  seconds?: number;
  /** Wish.sound voice|none */
  sound?: unknown;
  /** string */
  styleId?: string;
  /** string? */
  subjectId?: string;
}
export type PostUploadsHeaders = Record<string, never>;
export type PostUploadsResponse = UploadTicket;

/** E-183 DELETE /v1/uploads/:id. Auth: business; creator; signed in. */
export interface DeleteUploadsByIdParams {
  id: string;
}
export interface DeleteUploadsByIdBody {
  /** string */
  fileId?: string;
  /** string */
  wishId?: string;
}
export type DeleteUploadsByIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteUploadsByIdResponse = NoContent;

/** E-184 POST /v1/uploads/:id/confirm. Auth: business; creator; signed in. */
export interface PostUploadsByIdConfirmParams {
  id: string;
}
export interface PostUploadsByIdConfirmBody {
  /** string */
  fileId: string;
}
export type PostUploadsByIdConfirmHeaders = Record<string, never>;
export type PostUploadsByIdConfirmResponse = StoredFile;

/** E-185 GET /v1/studio/prefs. Auth: creator. */
export type GetStudioPrefsParams = Record<string, never>;
export type GetStudioPrefsQuery = Record<string, never>;
export type GetStudioPrefsHeaders = Record<string, never>;
export type GetStudioPrefsResponse = StudioPrefs;

/** E-186 PATCH /v1/studio/prefs. Auth: creator. */
export type PatchStudioPrefsParams = Record<string, never>;
export interface PatchStudioPrefsBody {
  /** string (optional) */
  addTab?: string;
  /** string (optional) */
  bottom?: string;
  /** boolean (optional) */
  coached?: boolean;
  /** array (optional) */
  fav?: unknown[];
  /** array (optional) */
  looks?: unknown[];
  /** array (optional) */
  recent?: unknown[];
  /** string (optional) */
  span?: string;
}
export type PatchStudioPrefsHeaders = Record<string, never>;
export type PatchStudioPrefsResponse = StudioPrefs;

/** E-187 GET /v1/studio/styles. Auth: business; creator. */
export type GetStudioStylesParams = Record<string, never>;
export interface GetStudioStylesQuery {
  cursor?: string;
  limit?: number;
}
export type GetStudioStylesHeaders = Record<string, never>;
export type GetStudioStylesResponse = PaginatedList<StudioStyle>;

/** E-188 POST /v1/studio/styles. Auth: creator. */
export type PostStudioStylesParams = Record<string, never>;
export interface PostStudioStylesBody {
  /** StudioStyle built by newStyle(template, brief): id (client uid), name '<template> remix', status 'draft', base, theme, scenes {}, art [], made, tags, still 'fade', fallback, poster {frame:'cover'}, from {id,name,handle,house}, brief?, at */
  style: unknown;
}
export type PostStudioStylesHeaders = Record<string, never>;
export type PostStudioStylesResponse = StudioStyle;

/** E-189 DELETE /v1/studio/styles/:id. Auth: creator. */
export interface DeleteStudioStylesByIdParams {
  id: string;
}
export type DeleteStudioStylesByIdBody = Record<string, never>;
export type DeleteStudioStylesByIdHeaders = Record<string, never>;
export type DeleteStudioStylesByIdResponse = true;

/** E-190 GET /v1/studio/styles/:id. Auth: creator. */
export interface GetStudioStylesByIdParams {
  id: string;
}
export type GetStudioStylesByIdQuery = Record<string, never>;
export type GetStudioStylesByIdHeaders = Record<string, never>;
export type GetStudioStylesByIdResponse = StudioStyle;
/** E-267 GET /v1/studio/styles/:id/files. Auth: creator; own style (HW2). */
export interface GetStudioStylesByIdFilesParams {
  id: string;
}
export interface GetStudioStylesByIdFilesQuery {
  cursor?: string;
  limit?: number;
}
export type GetStudioStylesByIdFilesHeaders = Record<string, never>;
export type GetStudioStylesByIdFilesResponse = PaginatedList<StyleFile>;
/** E-268 GET /v1/studio/styles/:id/files/:fileId. Auth: creator; own style (HW2). */
export interface GetStudioStylesByIdFilesByFileIdParams {
  id: string;
  fileId: string;
}
export type GetStudioStylesByIdFilesByFileIdQuery = Record<string, never>;
export type GetStudioStylesByIdFilesByFileIdHeaders = Record<string, never>;
export type GetStudioStylesByIdFilesByFileIdResponse = StyleFile;
/** E-266 GET /v1/w/:slug/style-files. Auth: public, by the wish's link (HW2). */
export interface GetWBySlugStyleFilesParams {
  slug: string;
}
export type GetWBySlugStyleFilesQuery = Record<string, never>;
export type GetWBySlugStyleFilesHeaders = Record<string, never>;
export type GetWBySlugStyleFilesResponse = StyleFiles;

/** E-191 PATCH /v1/studio/styles/:id. Auth: creator. */
export interface PatchStudioStylesByIdParams {
  id: string;
}
export interface PatchStudioStylesByIdBody {
  /** boolean */
  on?: boolean;
  /** StudioStyle (the whole document; id included, so create-or-replace by id) */
  style?: unknown;
}
export type PatchStudioStylesByIdHeaders = Record<string, never>;
export type PatchStudioStylesByIdResponse = StudioStyle;

/** E-192 POST /v1/studio/styles/:id/withdraw. Auth: creator. */
export interface PostStudioStylesByIdWithdrawParams {
  id: string;
}
export interface PostStudioStylesByIdWithdrawBody {
  /** boolean (optional; the setTemplate form) */
  on?: boolean;
}
export type PostStudioStylesByIdWithdrawHeaders = Record<string, never>;
export type PostStudioStylesByIdWithdrawResponse = StudioStyle | SubmittedStyle;

/** E-193 GET /v1/admin/styles. Auth: ops,owner,reviewer. */
export type GetAdminStylesParams = Record<string, never>;
export interface GetAdminStylesQuery {
  /** starter|standard|premium (optional; only styles at this level) */
  level?: "starter" | "standard" | "premium";
  cursor?: string;
  limit?: number;
}
export type GetAdminStylesHeaders = Record<string, never>;
export type GetAdminStylesResponse = PaginatedList<Style>;

/** E-194 POST /v1/admin/styles/:slug/switch. Auth: ops,owner,reviewer. */
export interface PostAdminStylesBySlugSwitchParams {
  slug: string;
}
export interface PostAdminStylesBySlugSwitchBody {
  /** boolean */
  on: boolean;
  /** string (min 4 chars after trim; written to the audit log) */
  reason: string;
}
export type PostAdminStylesBySlugSwitchHeaders = Record<string, never>;
export type PostAdminStylesBySlugSwitchResponse = Style;

/** E-195 GET /v1/styles. Auth: public; business; creator; signed in. */
export type GetStylesParams = Record<string, never>;
export interface GetStylesQuery {
  cursor?: string;
  limit?: number;
}
export type GetStylesHeaders = Record<string, never>;
export type GetStylesResponse = PaginatedList<Style>;

/** E-196 GET /v1/styles/:id. Auth: public; business; creator; signed in. */
export interface GetStylesByIdParams {
  id: string;
}
export type GetStylesByIdQuery = Record<string, never>;
export type GetStylesByIdHeaders = Record<string, never>;
export type GetStylesByIdResponse = Style;

/** E-284 GET /v1/styles/:id/wishes. Auth: public. */
export interface GetStylesByIdWishesParams {
  id: string;
}
export interface GetStylesByIdWishesQuery {
  cursor?: string;
  limit?: number;
}
export type GetStylesByIdWishesHeaders = Record<string, never>;
export type GetStylesByIdWishesResponse = PaginatedList<PublishedWish>;

/** E-197 PUT /v1/admin/styles/:slug/level. Auth: ops,owner,reviewer. */
export interface PutAdminStylesBySlugLevelParams {
  slug: string;
}
export interface PutAdminStylesBySlugLevelBody {
  /** 'starter'|'standard'|'premium' (creator styles: standard or premium only; must differ from the current level) */
  level: "starter" | "standard" | "premium";
  /** string (min 4 chars after trim; written to the audit log) */
  reason: string;
  /** string */
  styleSlug?: string;
}
export type PutAdminStylesBySlugLevelHeaders = Record<string, never>;
export type PutAdminStylesBySlugLevelResponse = Style;

/** E-198 GET /v1/styles/levels. Auth: public; business; creator; signed in. */
export type GetStylesLevelsParams = Record<string, never>;
export type GetStylesLevelsQuery = Record<string, never>;
export type GetStylesLevelsHeaders = Record<string, never>;
export type GetStylesLevelsResponse = AllList<StyleLevel>;

/** E-199 GET /v1/admin/styles/preview-to-paid. Auth: owner,reviewer. */
export type GetAdminStylesPreviewToPaidParams = Record<string, never>;
export interface GetAdminStylesPreviewToPaidQuery {
  /** string */
  quarter: string;
  cursor?: string;
  limit?: number;
}
export type GetAdminStylesPreviewToPaidHeaders = Record<string, never>;
export type GetAdminStylesPreviewToPaidResponse = PaginatedList<StyleRate>;

/** E-200 GET /v1/admin/styles/review. Auth: ops,owner,reviewer. */
export type GetAdminStylesReviewParams = Record<string, never>;
export interface GetAdminStylesReviewQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminStylesReviewHeaders = Record<string, never>;
export type GetAdminStylesReviewResponse = PaginatedList<SubmissionView>;

/** E-201 POST /v1/admin/styles/review/:id/decide. Auth: ops,owner,reviewer. */
export interface PostAdminStylesReviewByIdDecideParams {
  id: string;
}
export interface PostAdminStylesReviewByIdDecideBody {
  /** 'approve'|'return'|'refuse' (refuse: outright, no second try; the reason is shown to the creator on the style) */
  decision: "approve" | "return" | "refuse";
  /** 'standard'|'premium' (approve only; default standard) */
  level?: "standard" | "premium";
  /** string */
  note?: string;
  /** string (min 4 chars after trim; written to the audit log) */
  reason?: string;
}
export type PostAdminStylesReviewByIdDecideHeaders = Record<string, never>;
export type PostAdminStylesReviewByIdDecideResponse = StyleSubmission;

/** E-202 POST /v1/studio/styles/:id/submissions. Auth: creator. */
export interface PostStudioStylesByIdSubmissionsParams {
  id: string;
}
export interface PostStudioStylesByIdSubmissionsBody {
  /** StyleSpec */
  style?: unknown;
  /** string */
  styleId?: string;
  /** boolean (true when reviewsLeft<1 and extraReviews>0, decided by the client) */
  useExtra?: boolean;
}
export type PostStudioStylesByIdSubmissionsHeaders = Record<string, never>;
export type PostStudioStylesByIdSubmissionsResponse = SubmittedStyle;

/** E-203 POST /v1/support-messages. Auth: signed in. */
export type PostSupportMessagesParams = Record<string, never>;
export interface PostSupportMessagesBody {
  /** string */
  body: string;
  /** string */
  threadId: string;
}
export type PostSupportMessagesHeaders = Record<string, never>;
export type PostSupportMessagesResponse = SupportMessage;

/** E-204 POST /v1/admin/support-threads/:id/assignee. Auth: owner,support. */
export interface PostAdminSupportThreadsByIdAssigneeParams {
  id: string;
}
export interface PostAdminSupportThreadsByIdAssigneeBody {
  /** string */
  assigneeId: string;
  /** string (optional; the staff member the caller saw holding the thread, "" when none; another holder answers 409) */
  expectedAssignee?: string;
  /** string (4 or more characters; written to the audit row) */
  reason: string;
}
export type PostAdminSupportThreadsByIdAssigneeHeaders = Record<string, never>;
export type PostAdminSupportThreadsByIdAssigneeResponse = SupportThread;

/** E-205 GET /v1/admin/support/counts. Auth: ops,owner,support. */
export type GetAdminSupportCountsParams = Record<string, never>;
export type GetAdminSupportCountsQuery = Record<string, never>;
export type GetAdminSupportCountsHeaders = Record<string, never>;
export type GetAdminSupportCountsResponse = ThreadCounts;

/** E-206 GET /v1/admin/support/threads. Auth: ops,owner,support. */
export type GetAdminSupportThreadsParams = Record<string, never>;
export interface GetAdminSupportThreadsQuery {
  cursor?: string;
  limit?: number;
  /** string (optional; 1 to 100 characters: matches a thread's subject, the person's name, the thread's email address or a wish number of the person's account; the email in the answer stays masked) (DEC-255) */
  q?: string;
}
export type GetAdminSupportThreadsHeaders = Record<string, never>;
export type GetAdminSupportThreadsResponse = PaginatedList<SupportThread>;

/** HY3: a staff member a thread can be handed to: no email, no sign-in detail */
export interface StaffHandOver {
  id: string;
  name: string;
  role: string;
}
/** E-271 GET /v1/admin/support/staff. Auth: owner,support (DEC-256). */
export type GetAdminSupportStaffParams = Record<string, never>;
export type GetAdminSupportStaffQuery = Record<string, never>;
export type GetAdminSupportStaffHeaders = Record<string, never>;
export type GetAdminSupportStaffResponse = PaginatedList<StaffHandOver>;

/** E-207 GET /v1/admin/support/threads/:id. Auth: ops,owner,support. */
export interface GetAdminSupportThreadsByIdParams {
  id: string;
}
export type GetAdminSupportThreadsByIdQuery = Record<string, never>;
export type GetAdminSupportThreadsByIdHeaders = Record<string, never>;
export type GetAdminSupportThreadsByIdResponse = SupportThread;

/** E-208 POST /v1/admin/support/threads/:id/reply. Auth: ops,owner,support. */
export interface PostAdminSupportThreadsByIdReplyParams {
  id: string;
}
export interface PostAdminSupportThreadsByIdReplyBody {
  /** string, at least 4 chars after trim */
  reason: string;
  /** string, non-empty after trim */
  text: string;
}
export type PostAdminSupportThreadsByIdReplyHeaders = Record<string, never>;
export type PostAdminSupportThreadsByIdReplyResponse = ThreadDetail;

/** E-209 POST /v1/admin/support/threads/:id/state. Auth: ops,owner,support. */
export interface PostAdminSupportThreadsByIdStateParams {
  id: string;
}
export interface PostAdminSupportThreadsByIdStateBody {
  /** string, at least 4 chars */
  reason: string;
  /** 'closed'|'open' */
  state: "closed" | "open";
}
export type PostAdminSupportThreadsByIdStateHeaders = Record<string, never>;
export type PostAdminSupportThreadsByIdStateResponse = ThreadDetail;

/** E-210 POST /v1/support-threads. Auth: signed in. */
export type PostSupportThreadsParams = Record<string, never>;
export interface PostSupportThreadsBody {
  /** string */
  body: string;
  /** string */
  subject: string;
}
export type PostSupportThreadsHeaders = Record<string, never>;
export type PostSupportThreadsResponse = SupportThread;

/** E-254 POST /v1/support-threads/contact. Auth: public. */
export type PostSupportThreadsContactParams = Record<string, never>;
export interface PostSupportThreadsContactBody {
  /** string */
  body: string;
  /** string (an email address) */
  email: string;
  /** string */
  subject: string;
}
export interface PostSupportThreadsContactHeaders {
  "idempotency-key"?: string;
}
export type PostSupportThreadsContactResponse = ThreadDetail;

/** E-211 POST /v1/webhooks/email/inbound. Auth: webhook signature. */
export type PostWebhooksEmailInboundParams = Record<string, never>;
export type PostWebhooksEmailInboundBody = Record<string, never>;
export type PostWebhooksEmailInboundHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostWebhooksEmailInboundResponse = NoContent;

/** E-212 GET /v1/studio/templates. Auth: creator. */
export type GetStudioTemplatesParams = Record<string, never>;
export interface GetStudioTemplatesQuery {
  cursor?: string;
  limit?: number;
}
export type GetStudioTemplatesHeaders = Record<string, never>;
export type GetStudioTemplatesResponse = PaginatedList<Template>;

/** E-213 GET /v1/ticket-offers. Auth: business. */
export type GetTicketOffersParams = Record<string, never>;
export interface GetTicketOffersQuery {
  /** array<string> (optional, repeatable ?extras=; extra lines of the price book) */
  extras?: string[];
  /** string (a ticket line of the price book, such as ticket.single; optional when `wish` is named) */
  ticket?: string;
  /** string Wish.id (optional; one of the caller's own wishes: the answer then says, for each ticket, whether it can be bought for that wish now) */
  wish?: string;
}
export type GetTicketOffersHeaders = Record<string, never>;
export type GetTicketOffersResponse = TicketQuote;

/** E-214 GET /v1/business/vault-files. Auth: business. */
export type GetBusinessVaultFilesParams = Record<string, never>;
export interface GetBusinessVaultFilesQuery {
  cursor?: string;
  limit?: number;
}
export type GetBusinessVaultFilesHeaders = Record<string, never>;
export type GetBusinessVaultFilesResponse = PaginatedList<VaultFile>;

/** E-215 GET /v1/business/vault/space. Auth: business. */
export type GetBusinessVaultSpaceParams = Record<string, never>;
export type GetBusinessVaultSpaceQuery = Record<string, never>;
export type GetBusinessVaultSpaceHeaders = Record<string, never>;
export type GetBusinessVaultSpaceResponse = VaultStorage;

/** E-216 GET /v1/voice-notes/:id. Auth: business; signed in. */
export interface GetVoiceNotesByIdParams {
  id: string;
}
export type GetVoiceNotesByIdQuery = Record<string, never>;
export type GetVoiceNotesByIdHeaders = Record<string, never>;
export type GetVoiceNotesByIdResponse = VoiceNote;

/** E-217 POST /v1/webhooks/paystack. Auth: webhook signature. */
export type PostWebhooksPaystackParams = Record<string, never>;
export interface PostWebhooksPaystackBody {
  /** refund.processed|refund.failed */
  event?: "refund.processed" | "refund.failed";
}
export interface PostWebhooksPaystackHeaders {
  "x-paystack-signature": string;
}
export type PostWebhooksPaystackResponse = Empty;

/** E-218 GET /v1/admin/wishes. Auth: moderator,ops,owner,support. */
export type GetAdminWishesParams = Record<string, never>;
export interface GetAdminWishesQuery {
  cursor?: string;
  limit?: number;
}
export type GetAdminWishesHeaders = Record<string, never>;
export type GetAdminWishesResponse = PaginatedList<Wish>;

/** E-219 GET /v1/admin/wishes/:no. Auth: moderator,ops,owner,support. */
export interface GetAdminWishesByNoParams {
  no: string;
}
export type GetAdminWishesByNoQuery = Record<string, never>;
export type GetAdminWishesByNoHeaders = Record<string, never>;
export type GetAdminWishesByNoResponse = WishDetail;

/** E-220 POST /v1/admin/wishes/:no/actions. Auth: moderator,ops,owner,support. */
export interface PostAdminWishesByNoActionsParams {
  no: string;
}
export interface PostAdminWishesByNoActionsBody {
  /** take_down|restore|extend|resend|refund */
  action: "take_down" | "restore" | "extend" | "resend" | "refund";
  /** string(min 4 chars after trim) */
  reason: string;
}
export type PostAdminWishesByNoActionsHeaders = Record<string, never>;
export type PostAdminWishesByNoActionsResponse = WishDetail;

/** E-221 GET /v1/wishes. Auth: business; creator; signed in. */
export type GetWishesParams = Record<string, never>;
export interface GetWishesQuery {
  cursor?: string;
  limit?: number;
}
export type GetWishesHeaders = Record<string, never>;
export type GetWishesResponse = PaginatedList<Wish>;

/** E-222 POST /v1/wishes. Auth: business; signed in. */
export type PostWishesParams = Record<string, never>;
export interface PostWishesBody {
  /** string (account.name) */
  from: string;
  /** string (optional; the kind chosen so far: a start that carries one counts as an answer; absent, the draft starts on the default kind) */
  kind?: string;
  /** string (from ?for=) */
  name: string;
  /** string (optional; the occasion chosen so far: counts as an answer when sent) */
  occasion?: string;
  /** string (account.pro.business) teams/photographers only */
  studio: string;
  /** string (optional; the style chosen so far: counts as an answer when sent; absent, the default style) */
  style?: string;
}
export interface PostWishesHeaders {
  "idempotency-key"?: string;
}
export type PostWishesResponse = Wish;

/** E-223 DELETE /v1/wishes/:id. Auth: business; signed in. */
export interface DeleteWishesByIdParams {
  id: string;
}
export interface DeleteWishesByIdBody {
  /** ISO now */
  removedAt?: unknown;
  /** 'removed' */
  status?: "removed";
  /** Wish (whole previous object) */
  wish?: unknown;
  /** string */
  wishId?: string;
}
export type DeleteWishesByIdHeaders = Record<string, never>;
export type DeleteWishesByIdResponse = Wish;

/** E-224 GET /v1/wishes/:id. Auth: finance,maker,moderator,ops,owner,reviewer,support; own records. */
export interface GetWishesByIdParams {
  id: string;
}
export type GetWishesByIdQuery = Record<string, never>;
export type GetWishesByIdHeaders = Record<string, never>;
export type GetWishesByIdResponse = Wish;

/** E-225 PATCH /v1/wishes/:id. Auth: business; creator; signed in. */
export interface PatchWishesByIdParams {
  id: string;
}
export interface PatchWishesByIdBody {
  /** object (content.cover.more, content.details, content.ending.id, content.ending.scene, content.ending.values, content.on, content.opening.id, content.opening.scene, content.opening.values, content.partner, content.studio, content.voices.ask, content.voices.items) */
  content?: Record<string, unknown>;
  /** 'month'|'half'|'year'|null (optional; null clears it, DEC-84) */
  keep?: "month" | "half" | "year" | null;
  /** string */
  kind?: string;
  /** object (makerNote.chosen.kind, makerNote.chosen.occasion, makerNote.given.occasion, makerNote.note, makerNote.now, makerNote.wedding, makerNote.wishId) */
  makerNote?: Record<string, unknown>;
  /** string, untrimmed as typed */
  name?: string;
  /** string */
  occasion?: string;
  /** string ISO-8601 from local date+time via new Date(`${day}T${time}:00`).toISOString() (browser's own time zone, no zone sent) */
  opensAt?: string;
  /** string, at least 4 chars, max 64 (write only: stored hashed, never returned; null clears it) */
  passcode?: string | null;
  /** number 0..5 */
  step?: number;
  /** string */
  style?: string;
  /** string (optional; an IANA zone name such as Africa/Lagos) */
  timeZone?: string;
  /** integer (the version the page last read; the write is refused 409 when it is older) */
  version: number;
}
export type PatchWishesByIdHeaders = Record<string, never>;
export type PatchWishesByIdResponse = WishSaved;

/** E-226 POST /v1/wishes/:id/add-photos. Auth: signed in. */
export interface PostWishesByIdAddPhotosParams {
  id: string;
}
export interface PostWishesByIdAddPhotosBody {
  /** image/* File[] (multiple, up to room = most - current count) */
  files: unknown[];
  /** each shrunk client-side to <=720px JPEG data URL at quality 0.6 and appended to wish.photos */
  result: unknown;
}
export type PostWishesByIdAddPhotosHeaders = Record<string, never>;
export type PostWishesByIdAddPhotosResponse = Wish;

/** E-227 POST /v1/wishes/:id/erase. Auth: business; signed in; own records. */
export interface PostWishesByIdEraseParams {
  id: string;
}
export interface PostWishesByIdEraseBody {
  /** string */
  wishId?: string;
}
export type PostWishesByIdEraseHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type PostWishesByIdEraseResponse = NoContent;

/** E-228 POST /v1/wishes/:id/keep. Auth: signed in. */
export interface PostWishesByIdKeepParams {
  id: string;
}
export interface PostWishesByIdKeepBody {
  /** number 30|182|365 */
  days?: number;
  /** enum(month|half|year) */
  keep?: unknown;
  /** 'month'|'half'|'year' */
  keepKey?: "month" | "half" | "year";
  /** 'card'|'transfer'|'ussd' (PaySheet, not passed on) */
  paymentWay?: "card" | "transfer" | "ussd";
  /** string (optional: where the payer comes back to, a path on our own site that starts with one '/', no query or #; the server adds ?reference=; DEC-275) */
  returnPath?: string;
  /** string */
  wishId?: string;
}
export interface PostWishesByIdKeepHeaders {
  "idempotency-key": string;
  "x-unlock-token"?: string;
  "x-wish-link"?: string;
}
export type PostWishesByIdKeepResponse = PaymentStartedOrCovered<Wish>;

/** E-229 GET /v1/wishes/:id/link. Auth: own records. */
export interface GetWishesByIdLinkParams {
  id: string;
}
export type GetWishesByIdLinkQuery = Record<string, never>;
export type GetWishesByIdLinkHeaders = Record<string, never>;
export type GetWishesByIdLinkResponse = { link: string; slug: string };

/** HS1: the owner's read of a wish's gather link. */
export interface GatherOwnerView {
  slug: string;
  /** the address friends open: /g/<slug> */
  link: string;
  active: boolean;
  /** a friend may add a voice now (the link is on, the wish is a draft or sealed and not open yet) */
  open: boolean;
  count: number;
  limit: number;
  voices: Array<{ id: string; from: string; seconds: number; state: "ready" | "checking"; at: Instant; url: string | null; expiresAt: Instant | null; hidden: boolean }>;
  /** OW1 (DEC-332): the pictures and words friends gave, each with the friend's first name; a picture is `checking` until it has been screened (no url yet) */
  gifts: GatherGift[];
  /** OW1: how many more pictures the wish holds (its photo limit less its own photos and the friends' pictures that have arrived) */
  photoRoom: number;
  /** G8: the one question friends are asked, or null */
  question: string | null;
  /** G8: after this instant the link says it closed, or null for no deadline */
  deadline: Instant | null;
  /** G8: every piece (voice or gift) in the order the wish plays them: hidden ones are kept in the list and left out of the wish */
  order: string[];
  /** G8: the friends the owner named as sent the link, with what a nudge would do now */
  friends: GatherNamedFriend[];
}
/** G8: a friend the owner named as sent the link. `state`: added (already gave something, not nudged), nudged-today (once a day), waiting. */
export interface GatherNamedFriend {
  id: string;
  name: string;
  how: "email" | "phone";
  state: "added" | "nudged-today" | "waiting";
}
/** OW1 (DEC-332): one picture or one set of words a friend gave through the gather link. */
export interface GatherGift {
  id: string;
  from: string;
  kind: "photo" | "words";
  /** the friend's words (kind words), else null */
  words: string | null;
  state: "ready" | "checking";
  at: Instant;
  url: string | null;
  expiresAt: Instant | null;
  /** the picture's sizes (w320, w768, w1600) once it is ready */
  variants?: PictureSize[];
  /** G8: kept but not shown in the wish */
  hidden: boolean;
}
/** HS1: what a friend sees at a gather link: who is asking, for whom (first names), the room, what a voice may be. Nothing else of the wish. */
export interface GatherFriendView {
  from: string;
  forName: string;
  kind: string;
  occasion: string;
  open: boolean;
  reason: string | null;
  count: number;
  limit: number;
  full: boolean;
  maxSeconds: number;
  maxBytes: number;
  /** OW1 (DEC-332): the most pictures one friend adds at a time (3) */
  photosMax: number;
  /** OW1: how many more pictures the wish takes now (its photo limit less what has arrived) */
  photoRoom: number;
  /** OW1: the largest picture, in bytes (the price book's limit) */
  photoMaxBytes: number;
  /** OW1: the most characters of words (280) */
  wordsMax: number;
  /** G8: the one question the owner asks friends, or null */
  question: string | null;
  /** G8: the time the link closes, or null */
  deadline: Instant | null;
}
/** OW1 (DEC-332): the pictures of one gift: one signed put for each, and the gift's id (the words' own id). */
export interface GatherGiftAdded {
  id: string;
  photos: Array<{ id: string; upload: UploadTicket["upload"] }>;
}
/** HS1: the signed put for one friend's voice, and the voice's id. */
export interface GatherVoiceAdded {
  id: string;
  upload: UploadTicket["upload"];
}

/** E-263 GET /v1/wishes/:id/gather. Auth: own records. */
export interface GetWishesByIdGatherParams {
  id: string;
}
export type GetWishesByIdGatherQuery = Record<string, never>;
export type GetWishesByIdGatherHeaders = Record<string, never>;
export type GetWishesByIdGatherResponse = GatherOwnerView;

/** E-264 POST /v1/wishes/:id/gather/off. Auth: own records. */
export interface PostWishesByIdGatherOffParams {
  id: string;
}
export type PostWishesByIdGatherOffBody = Record<string, never>;
export type PostWishesByIdGatherOffHeaders = Record<string, never>;
export type PostWishesByIdGatherOffResponse = GatherOwnerView;

/** E-286 POST /v1/wishes/:id/gather/on. Auth: own records. */
export interface PostWishesByIdGatherOnParams {
  id: string;
}
export type PostWishesByIdGatherOnBody = Record<string, never>;
export type PostWishesByIdGatherOnHeaders = Record<string, never>;
export type PostWishesByIdGatherOnResponse = GatherOwnerView;

/** E-265 DELETE /v1/wishes/:id/gather/voices/:voiceId. Auth: own records. */
export interface DeleteWishesByIdGatherVoicesByVoiceIdParams {
  id: string;
  voiceId: string;
}
export type DeleteWishesByIdGatherVoicesByVoiceIdBody = Record<string, never>;
export type DeleteWishesByIdGatherVoicesByVoiceIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteWishesByIdGatherVoicesByVoiceIdResponse = void;

/** E-260 GET /v1/g/:slug. Auth: public. */
export interface GetGBySlugParams {
  slug: string;
}
export type GetGBySlugQuery = Record<string, never>;
export type GetGBySlugHeaders = Record<string, never>;
export type GetGBySlugResponse = GatherFriendView;

/** E-261 POST /v1/g/:slug/voice. Auth: public. */
export interface PostGBySlugVoiceParams {
  slug: string;
}
export interface PostGBySlugVoiceBody {
  /** string (the friend's first name, up to 40 characters) */
  name: string;
  /** string (an audio type taken for a voice note) */
  contentType: string;
  /** number (the file's size in bytes) */
  bytes: number;
  /** number (1 to 180) */
  seconds?: number;
}
export type PostGBySlugVoiceHeaders = Record<string, never>;
export type PostGBySlugVoiceResponse = GatherVoiceAdded;

/** E-297 GET /v1/team/:slug. Auth: public. */
export interface GetTeamBySlugParams {
  slug: string;
}
export type GetTeamBySlugQuery = Record<string, never>;
export type GetTeamBySlugHeaders = Record<string, never>;
export type GetTeamBySlugResponse = TeamDateLinkView;

/** G9: what a team link shows a colleague: whose day it is (first name), the business, the day, whether it still takes words, and how many sets it holds */
export interface TeamDateLinkView {
  business: string;
  count: number;
  day: DateOnly;
  forName: string;
  open: boolean;
}

/** E-298 POST /v1/team/:slug/message. Auth: public. */
export interface PostTeamBySlugMessageParams {
  slug: string;
}
export interface PostTeamBySlugMessageBody {
  /** string (the colleague's first name, up to 40 characters) */
  name: string;
  /** string (a few words, up to 280 characters) */
  words: string;
}
export type PostTeamBySlugMessageHeaders = Record<string, never>;
export type PostTeamBySlugMessageResponse = TeamDateMessageAdded;

/** G9: the words' own id */
export interface TeamDateMessageAdded {
  id: string;
}

/** E-290 POST /v1/g/:slug/gift. Auth: public. */
export interface PostGBySlugGiftParams {
  slug: string;
}
export interface PostGBySlugGiftBody {
  /** string (the friend's first name, up to 40 characters) */
  name: string;
  /** string (a few words, up to 280 characters, optional) */
  words?: string;
  /** array ({contentType, bytes}: up to 3 pictures, optional; at least one of words and photos) */
  photos?: Array<{ contentType: string; bytes: number }>;
}
export type PostGBySlugGiftHeaders = Record<string, never>;
export type PostGBySlugGiftResponse = GatherGiftAdded;

/** E-291 POST /v1/g/:slug/photo/:id/confirm. Auth: public. */
export interface PostGBySlugPhotoByIdConfirmParams {
  slug: string;
  id: string;
}
export type PostGBySlugPhotoByIdConfirmBody = Record<string, never>;
export type PostGBySlugPhotoByIdConfirmHeaders = Record<string, never>;
export interface PostGBySlugPhotoByIdConfirmResponse {
  id: string;
  state: "ready" | "checking" | "refused";
  reason?: string;
}

/** E-292 DELETE /v1/wishes/:id/gather/gifts/:giftId. Auth: own records. */
export interface DeleteWishesByIdGatherGiftsByGiftIdParams {
  id: string;
  giftId: string;
}
export type DeleteWishesByIdGatherGiftsByGiftIdBody = Record<string, never>;
export type DeleteWishesByIdGatherGiftsByGiftIdHeaders = Record<string, never>;
/** 204 No Content: the response has no body (Q12). */
export type DeleteWishesByIdGatherGiftsByGiftIdResponse = void;

/** G1: what the receiver's link answers (E-293 to E-295). */
export interface ReceiverNoticeView {
  state: "showing" | "taken-down";
  forName: string;
  from: string;
  href: string | null;
}

/** E-293 GET /v1/showing/receiver/:token. Auth: public (the signed link is the key). */
export interface GetShowingReceiverByTokenParams {
  token: string;
}
export type GetShowingReceiverByTokenQuery = Record<string, never>;
export type GetShowingReceiverByTokenHeaders = Record<string, never>;
export type GetShowingReceiverByTokenResponse = ReceiverNoticeView;

/** E-294 POST /v1/showing/receiver/:token/keep. Auth: public. */
export interface PostShowingReceiverByTokenKeepParams {
  token: string;
}
export type PostShowingReceiverByTokenKeepBody = Record<string, never>;
export type PostShowingReceiverByTokenKeepHeaders = Record<string, never>;
export type PostShowingReceiverByTokenKeepResponse = ReceiverNoticeView;

/** E-295 POST /v1/showing/receiver/:token/take-down. Auth: public. */
export interface PostShowingReceiverByTokenTakeDownParams {
  token: string;
}
export type PostShowingReceiverByTokenTakeDownBody = Record<string, never>;
export type PostShowingReceiverByTokenTakeDownHeaders = Record<string, never>;
export type PostShowingReceiverByTokenTakeDownResponse = ReceiverNoticeView;

/** E-296 POST /v1/wishes/:id/hidden-appeal. Auth: own records. */
export interface PostWishesByIdHiddenAppealParams {
  id: string;
}
export type PostWishesByIdHiddenAppealBody = Record<string, never>;
export type PostWishesByIdHiddenAppealHeaders = Record<string, never>;
export type PostWishesByIdHiddenAppealResponse = Wish;

/** G7: one row of a names sheet, as looked at (E-298). */
export interface NamesCheckRow {
  row: number;
  name: string;
  ok: boolean;
  reason: string;
}
/** G7: a names sheet looked at row by row (E-298). */
export interface NamesCheck {
  rows: NamesCheckRow[];
  good: number;
  bad: number;
  max: number;
  tooMany: boolean;
}

/** E-297 GET /v1/concierge-orders/:id/invoice. Auth: own records. */
export interface GetConciergeOrdersByIdInvoiceParams {
  id: string;
}
export type GetConciergeOrdersByIdInvoiceQuery = Record<string, never>;
export type GetConciergeOrdersByIdInvoiceHeaders = Record<string, never>;
export type GetConciergeOrdersByIdInvoiceResponse = InvoiceFile;

/** E-298 POST /v1/concierge-orders/names-check. Auth: own records. */
export type PostConciergeOrdersNamesCheckParams = Record<string, never>;
export interface PostConciergeOrdersNamesCheckBody {
  /** string (csv, xlsx or paste) */
  format: string;
  /** string (optional; pasted or csv words) */
  text?: string;
  /** string (optional; an xlsx file as base64) */
  data?: string;
}
export type PostConciergeOrdersNamesCheckHeaders = Record<string, never>;
export type PostConciergeOrdersNamesCheckResponse = NamesCheck;
/** E-307 PUT /v1/wishes/:id/gather/settings. Auth: own records. What the owner sets for the gather link: one question and a deadline (each may be cleared with null). */
export interface PutWishesByIdGatherSettingsParams {
  id: string;
}
export interface PutWishesByIdGatherSettingsBody {
  /** string or null (at most 140 characters) */
  question?: string | null;
  /** an instant in the future, or null for no deadline */
  deadline?: Instant | null;
}
export type PutWishesByIdGatherSettingsQuery = Record<string, never>;
export type PutWishesByIdGatherSettingsHeaders = Record<string, never>;
export type PutWishesByIdGatherSettingsResponse = GatherOwnerView;

/** E-306 PATCH /v1/wishes/:id/gather/pieces/:pieceId. Auth: own records. Hide a piece (kept, not shown in the wish) or show it again. */
export interface PatchWishesByIdGatherPiecesByPieceIdParams {
  id: string;
  pieceId: string;
}
export interface PatchWishesByIdGatherPiecesByPieceIdBody {
  hidden: boolean;
}
export type PatchWishesByIdGatherPiecesByPieceIdHeaders = Record<string, never>;
export type PatchWishesByIdGatherPiecesByPieceIdResponse = GatherOwnerView;

/** E-305 PUT /v1/wishes/:id/gather/order. Auth: own records. The pieces in the order the wish plays them. */
export interface PutWishesByIdGatherOrderParams {
  id: string;
}
export interface PutWishesByIdGatherOrderBody {
  ids: string[];
}
export type PutWishesByIdGatherOrderHeaders = Record<string, never>;
export type PutWishesByIdGatherOrderResponse = GatherOwnerView;

/** G8: one friend the owner names as sent the link: a name and an email or a phone. */
export interface GatherFriendInput {
  name: string;
  email?: string;
  phone?: string;
}
/** G8: what one nudge did for one friend. */
export interface GatherNudgeResult {
  name: string;
  state: "sent" | "added" | "already-today" | "no-email";
}
/** G8: what a nudge did. */
export interface GatherNudged {
  sent: number;
  results: GatherNudgeResult[];
  view: GatherOwnerView;
}
/** E-304 POST /v1/wishes/:id/gather/nudge. Auth: own records. One reminder email to each named friend, at most once a day; friends who already added are not nudged. */
export interface PostWishesByIdGatherNudgeParams {
  id: string;
}
export interface PostWishesByIdGatherNudgeBody {
  friends: GatherFriendInput[];
}
export type PostWishesByIdGatherNudgeHeaders = Record<string, never>;
export type PostWishesByIdGatherNudgeResponse = GatherNudged;

/** E-301 POST /v1/g/:slug/notify. Auth: public. A friend leaves an email to be told when the receiver first opens the wish. */
export interface PostGBySlugNotifyParams {
  slug: string;
}
export interface PostGBySlugNotifyBody {
  email: string;
}
export type PostGBySlugNotifyHeaders = Record<string, never>;
export type PostGBySlugNotifyResponse = { saved: true };

/** E-262 POST /v1/g/:slug/voice/:id/confirm. Auth: public. */
export interface PostGBySlugVoiceByIdConfirmParams {
  slug: string;
  id: string;
}
export type PostGBySlugVoiceByIdConfirmBody = Record<string, never>;
export type PostGBySlugVoiceByIdConfirmHeaders = Record<string, never>;
export interface PostGBySlugVoiceByIdConfirmResponse {
  id: string;
  state: "ready" | "checking" | "refused";
  reason?: string;
}

/** E-241 POST /v1/wishes/:id/pass-upgrade. Auth: business; signed in. */
export interface PostWishesByIdPassUpgradeParams {
  id: string;
}
export type PostWishesByIdPassUpgradeBody = Record<string, never>;
export type PostWishesByIdPassUpgradeHeaders = Record<string, never>;
export type PostWishesByIdPassUpgradeResponse = Wish;

/** E-230 POST /v1/wishes/:id/restore. Auth: business; signed in. */
export interface PostWishesByIdRestoreParams {
  id: string;
}
export interface PostWishesByIdRestoreBody {
  /** cleared */
  removedAt?: unknown;
  /** before(w): 'draft' if no no; 'sealed' if no openedAt; 'resting' if endsAt<=now else 'live' */
  status?: unknown;
  /** string */
  wishId?: string;
}
export type PostWishesByIdRestoreHeaders = Record<string, never>;
export type PostWishesByIdRestoreResponse = Wish;

/** E-231 POST /v1/wishes/:id/seal. Auth: business; signed in. */
export interface PostWishesByIdSealParams {
  id: string;
}
export interface PostWishesByIdSealBody {
  /** string[] extra names e.g. 'A premium style','Five more photos' (derived, not sent today) */
  adds?: string;
  /** WishContent with note.from and finale.sign finalised (noteFrom, finaleOf) */
  content?: unknown;
  /** boolean (optional; true opens the wish as soon as it is paid) */
  openNow?: boolean;
  /** ISO string, or now */
  opensAt?: unknown;
  /** card|transfer|ussd (PaySheet state, not passed out) */
  payWay?: "card" | "transfer" | "ussd";
  /** string[] trimmed */
  reasons?: string;
  /** TicketSlug */
  ticket?: unknown;
  /** string (optional; an IANA zone name) */
  timeZone?: string;
  /** boolean (optional; true draws one wish from the Pass in place of a ticket payment) */
  usePass?: boolean;
  /** boolean (optional; true draws one wish from the business's plan in place of a ticket payment) */
  usePlan?: boolean;
  /** integer (the version the page last read) */
  version: number;
  /** string */
  wishId?: string;
}
export type PostWishesByIdSealHeaders = Record<string, never>;
export type PostWishesByIdSealResponse = PaymentStartedOrCovered<Wish>;

/** E-232 POST /v1/wishes/:id/wake. Auth: signed in. */
export interface PostWishesByIdWakeParams {
  id: string;
}
export interface PostWishesByIdWakeBody {
  /** string */
  wishId: string;
}
export interface PostWishesByIdWakeHeaders {
  "x-unlock-token"?: string;
  "x-wish-link"?: string;
}
/** 204 No Content: the response has no body (Q12). */
export type PostWishesByIdWakeResponse = NoContent;

/** E-233 INTERNAL port:wishes#issueNumber. Auth: internal. */
export interface InternalWishesIssueNumberParams {
  wishes: string;
}
export interface InternalWishesIssueNumberBody {
  /** string */
  wishId: string;
}
export type InternalWishesIssueNumberHeaders = Record<string, never>;
export type InternalWishesIssueNumberResponse = Wish;

/** E-272 POST /v1/business/reveals. Auth: business (the owner or a live login). IA1 (DEC-262): the client wish and the reveal in one call, or neither; Idempotency-Key makes a repeat answer the first result. */
export type PostBusinessRevealsParams = Record<string, never>;
export interface PostBusinessRevealsBody {
  /** the words of the reveal as E-33 takes them, with `downloads` (finals only; default true) */
  reveal: Record<string, unknown>;
  /** 'proofs'|'finals' */
  set: "proofs" | "finals";
  /** string id */
  shoot: string;
  /** IB4: the files to show (ids from the set, up to 200, in this order); left out, every ready file of the set */
  files?: string[];
  /** the client's name; left out, the reveal's client */
  client?: string;
  /** the wish kind; left out, photographers */
  kind?: string;
  /** the occasion; left out, the reveal's occasion */
  occasion?: string;
  /** the wish day (date only); left out, the reveal's date, else today */
  day?: DateOnly;
  /** true sends a shoot's set again to a client it already went to (on the same client wish, taking no second wish) */
  again?: boolean;
}
export type PostBusinessRevealsHeaders = Record<string, never>;
export type PostBusinessRevealsResponse = { shoot: Shoot; wish: ClientWish; link: string };

/** E-275 GET /v1/r/:code/favourites. Auth: public; past the passcode where the reveal has one (IB1, DEC-263). */
export interface GetRByCodeFavouritesParams {
  code: string;
}
export type GetRByCodeFavouritesQuery = Record<string, never>;
export type GetRByCodeFavouritesHeaders = Record<string, never>;
export type GetRByCodeFavouritesResponse = { hearts: number[] };

/** E-276 POST /v1/r/:code/favourites. Auth: public; past the passcode where the reveal has one (IB1, DEC-263). Marks or unmarks one photo; answers every position marked. */
export interface PostRByCodeFavouritesParams {
  code: string;
}
export interface PostRByCodeFavouritesBody {
  /** the photo's position in the reveal's file list (RevealPlay.index) */
  position: number;
  /** true marks it, false unmarks it */
  marked: boolean;
  /** G4: who is choosing, one of RevealPlay.people (required when the reveal names people) */
  person?: string;
}
export type PostRByCodeFavouritesHeaders = Record<string, never>;
export type PostRByCodeFavouritesResponse = { hearts: number[]; people?: string[]; heartsBy?: Array<{ person: string; hearts: number[] }> };

/** E-274 POST /v1/business/reveal-links/:id/downloads. Auth: business (IB2, DEC-264). Switches the link's download addresses on or off; answers the link. */
export interface PostBusinessRevealLinksByIdDownloadsParams {
  id: string;
}
export interface PostBusinessRevealLinksByIdDownloadsBody {
  /** true gives the download addresses (finals only), false takes them away */
  on: boolean;
}
export type PostBusinessRevealLinksByIdDownloadsHeaders = Record<string, never>;
export type PostBusinessRevealLinksByIdDownloadsResponse = RevealLink;

/** E-277 PATCH /v1/business/shoots/:id. Auth: business (the owner or a live login). IB3 (DEC-265): renames a shoot; a field left out stays. */
export interface PatchBusinessShootsByIdParams {
  id: string;
}
export interface PatchBusinessShootsByIdBody {
  /** the shoot's client, 1 to 60 characters */
  client?: string;
  /** the shoot's title, 1 to 40 characters */
  title?: string;
}
export type PatchBusinessShootsByIdHeaders = Record<string, never>;
export type PatchBusinessShootsByIdResponse = Shoot;

/** E-278 PATCH /v1/business/vault-files/:id. Auth: business (the owner or a live login). IB3 (DEC-265): the name a Vault file shows under; the stored object keeps its own name. */
export interface PatchBusinessVaultFilesByIdParams {
  id: string;
}
export interface PatchBusinessVaultFilesByIdBody {
  /** the new name, 1 to 100 characters, no slash */
  name: string;
}
export type PatchBusinessVaultFilesByIdHeaders = Record<string, never>;
export type PatchBusinessVaultFilesByIdResponse = VaultFile;

/** E-273 POST /v1/admin/concierge/orders/:id/wishes. Auth: maker,owner (DEC-267, HZ2). "Make the wish": a wish in the buyer's name, tied to the order and hidden from the buyer until the order is delivered; answers the wish as E-270 lists it. */
export interface PostAdminConciergeOrdersByIdWishesParams {
  id: string;
}
export interface PostAdminConciergeOrdersByIdWishesBody {
  /** the wish kind (as the wish routes take it) */
  kind: string;
  /** who it is for */
  name: string;
  /** the wish occasion */
  occasion: string;
  /** why (4 or more characters; the audit row carries it) */
  reason: string;
}
export type PostAdminConciergeOrdersByIdWishesHeaders = Record<string, never>;
export type PostAdminConciergeOrdersByIdWishesResponse = ConciergeOrderWish;

/** E-279 GET /v1/admin/concierge/orders/:id/files. Auth: maker,owner (DEC-271, IC7). The buyer's files for this order with a signed read for each one that is ready. */
export interface GetAdminConciergeOrdersByIdFilesParams {
  id: string;
}
export type GetAdminConciergeOrdersByIdFilesQuery = Record<string, never>;
export type GetAdminConciergeOrdersByIdFilesHeaders = Record<string, never>;
export type GetAdminConciergeOrdersByIdFilesResponse = ConciergeOrderFiles;

/** E-280 POST /v1/admin/concierge/orders/:id/wishes/:wishId/files. Auth: maker,owner (DEC-271, IC7). Adds ready files of the order to the wish being made for it. */
export interface PostAdminConciergeOrdersByIdWishesByWishIdFilesParams {
  id: string;
  wishId: string;
}
export interface PostAdminConciergeOrdersByIdWishesByWishIdFilesBody {
  /** 1 to 50 ids of the files the buyer gave with this order; each must be ready */
  fileIds: string[];
  /** 4 or more characters; the audit row carries it */
  reason: string;
}
export type PostAdminConciergeOrdersByIdWishesByWishIdFilesHeaders = Record<string, never>;
export type PostAdminConciergeOrdersByIdWishesByWishIdFilesResponse = ConciergeOrderFiles;

/** E-281 GET /v1/concierge-orders/:id/files. Auth: own records (DEC-271, IC7). The files the buyer gave with this order. */
export interface GetConciergeOrdersByIdFilesParams {
  id: string;
}
export type GetConciergeOrdersByIdFilesQuery = Record<string, never>;
export type GetConciergeOrdersByIdFilesHeaders = Record<string, never>;
export type GetConciergeOrdersByIdFilesResponse = ConciergeOrderFiles;

/** E-282 POST /v1/payments/:reference/drop. Auth: signed in (DEC-270, ID1). Drops the caller's own waiting ticket payment at once; answers the payment as it stands. */
export interface PostPaymentsByReferenceDropParams {
  reference: string;
}
export type PostPaymentsByReferenceDropBody = Record<string, never>;
export type PostPaymentsByReferenceDropHeaders = Record<string, never>;
export type PostPaymentsByReferenceDropResponse = Payment;

/** Every endpoint by registry id: its request parts and its response. */
export interface EndpointContracts {
  "E-1": { params: GetAdminPeopleParams; query: GetAdminPeopleQuery; headers: GetAdminPeopleHeaders; response: GetAdminPeopleResponse };
  "E-2": { params: GetAdminPeopleByIdParams; query: GetAdminPeopleByIdQuery; headers: GetAdminPeopleByIdHeaders; response: GetAdminPeopleByIdResponse };
  "E-3": { params: PostAdminPeopleByIdActionsParams; body: PostAdminPeopleByIdActionsBody; headers: PostAdminPeopleByIdActionsHeaders; response: PostAdminPeopleByIdActionsResponse };
  "E-4": { params: PostAdminPeopleByIdContactRevealParams; body: PostAdminPeopleByIdContactRevealBody; headers: PostAdminPeopleByIdContactRevealHeaders; response: PostAdminPeopleByIdContactRevealResponse };
  "E-5": { params: GetHandlesByHandleParams; query: GetHandlesByHandleQuery; headers: GetHandlesByHandleHeaders; response: GetHandlesByHandleResponse };
  "E-6": { params: GetMeParams; query: GetMeQuery; headers: GetMeHeaders; response: GetMeResponse };
  "E-7": { params: PatchMeParams; body: PatchMeBody; headers: PatchMeHeaders; response: PatchMeResponse };
  "E-8": { params: DeleteMeBusinessParams; body: DeleteMeBusinessBody; headers: DeleteMeBusinessHeaders; response: DeleteMeBusinessResponse };
  "E-9": { params: PostMeBusinessParams; body: PostMeBusinessBody; headers: PostMeBusinessHeaders; response: PostMeBusinessResponse };
  "E-10": { params: DeleteMeCreatorParams; body: DeleteMeCreatorBody; headers: DeleteMeCreatorHeaders; response: DeleteMeCreatorResponse };
  "E-11": { params: PostMeCreatorParams; body: PostMeCreatorBody; headers: PostMeCreatorHeaders; response: PostMeCreatorResponse };
  "E-235": { params: PostMeEraseParams; body: PostMeEraseBody; headers: PostMeEraseHeaders; response: PostMeEraseResponse };
  "E-12": { params: PostAiLetterParams; body: PostAiLetterBody; headers: PostAiLetterHeaders; response: PostAiLetterResponse };
  "E-13": { params: PostAiPickPhotosParams; body: PostAiPickPhotosBody; headers: PostAiPickPhotosHeaders; response: PostAiPickPhotosResponse };
  "E-14": { params: PostAiReasonsParams; body: PostAiReasonsBody; headers: PostAiReasonsHeaders; response: PostAiReasonsResponse };
  "E-15": { params: PostAiStudioChangeParams; body: PostAiStudioChangeBody; headers: PostAiStudioChangeHeaders; response: PostAiStudioChangeResponse };
  "E-16": { params: PostAiStudioDraftParams; body: PostAiStudioDraftBody; headers: PostAiStudioDraftHeaders; response: PostAiStudioDraftResponse };
  "E-238": { params: DeleteBusinessApprovedDatesParams; body: DeleteBusinessApprovedDatesBody; headers: DeleteBusinessApprovedDatesHeaders; response: DeleteBusinessApprovedDatesResponse };
  "E-17": { params: GetBusinessApprovedDatesParams; query: GetBusinessApprovedDatesQuery; headers: GetBusinessApprovedDatesHeaders; response: GetBusinessApprovedDatesResponse };
  "E-239": { params: PostBusinessApprovedDatesParams; body: PostBusinessApprovedDatesBody; headers: PostBusinessApprovedDatesHeaders; response: PostBusinessApprovedDatesResponse };
  "E-18": { params: GetAdminAuditParams; query: GetAdminAuditQuery; headers: GetAdminAuditHeaders; response: GetAdminAuditResponse };
  "E-19": { params: PostAuthCodesParams; body: PostAuthCodesBody; headers: PostAuthCodesHeaders; response: PostAuthCodesResponse };
  "E-20": { params: PostAuthCodesVerifyParams; body: PostAuthCodesVerifyBody; headers: PostAuthCodesVerifyHeaders; response: PostAuthCodesVerifyResponse };
  "E-21": { params: PostAdminBansParams; body: PostAdminBansBody; headers: PostAdminBansHeaders; response: PostAdminBansResponse };
  "E-242": { params: DeleteAdminBansByIdParams; body: DeleteAdminBansByIdBody; headers: DeleteAdminBansByIdHeaders; response: DeleteAdminBansByIdResponse };
  "E-22": { params: PostBankAccountsParams; body: PostBankAccountsBody; headers: PostBankAccountsHeaders; response: PostBankAccountsResponse };
  "E-23": { params: GetAdminBusinessesParams; query: GetAdminBusinessesQuery; headers: GetAdminBusinessesHeaders; response: GetAdminBusinessesResponse };
  "E-24": { params: GetAdminBusinessesByIdParams; query: GetAdminBusinessesByIdQuery; headers: GetAdminBusinessesByIdHeaders; response: GetAdminBusinessesByIdResponse };
  "E-25": { params: GetBusinessParams; query: GetBusinessQuery; headers: GetBusinessHeaders; response: GetBusinessResponse };
  "E-26": { params: PatchBusinessParams; body: PatchBusinessBody; headers: PatchBusinessHeaders; response: PatchBusinessResponse };
  "E-27": { params: GetBusinessPlanParams; query: GetBusinessPlanQuery; headers: GetBusinessPlanHeaders; response: GetBusinessPlanResponse };
  "E-299": { params: PostBusinessPlanBillingParams; body: PostBusinessPlanBillingBody; headers: PostBusinessPlanBillingHeaders; response: PostBusinessPlanBillingResponse };
  "E-300": { params: PostBusinessPlanBillsByIdPayParams; body: PostBusinessPlanBillsByIdPayBody; headers: PostBusinessPlanBillsByIdPayHeaders; response: PostBusinessPlanBillsByIdPayResponse };
  "E-269": { params: PostBusinessPlanPendingByReferenceDropParams; body: PostBusinessPlanPendingByReferenceDropBody; headers: PostBusinessPlanPendingByReferenceDropHeaders; response: PostBusinessPlanPendingByReferenceDropResponse };
  "E-28": { params: GetChapterSpecsParams; query: GetChapterSpecsQuery; headers: GetChapterSpecsHeaders; response: GetChapterSpecsResponse };
  "E-29": { params: GetBusinessClientWishesParams; query: GetBusinessClientWishesQuery; headers: GetBusinessClientWishesHeaders; response: GetBusinessClientWishesResponse };
  "E-30": { params: PostBusinessClientWishesParams; body: PostBusinessClientWishesBody; headers: PostBusinessClientWishesHeaders; response: PostBusinessClientWishesResponse };
  "E-31": { params: GetBusinessClientWishesByIdParams; query: GetBusinessClientWishesByIdQuery; headers: GetBusinessClientWishesByIdHeaders; response: GetBusinessClientWishesByIdResponse };
  "E-32": { params: PostBusinessClientWishesByIdApproveDateParams; body: PostBusinessClientWishesByIdApproveDateBody; headers: PostBusinessClientWishesByIdApproveDateHeaders; response: PostBusinessClientWishesByIdApproveDateResponse };
  "E-33": { params: PostBusinessClientWishesByIdSendRevealParams; body: PostBusinessClientWishesByIdSendRevealBody; headers: PostBusinessClientWishesByIdSendRevealHeaders; response: PostBusinessClientWishesByIdSendRevealResponse };
  "E-34": { params: PostAdminConciergeOrdersByIdDeliveryParams; body: PostAdminConciergeOrdersByIdDeliveryBody; headers: PostAdminConciergeOrdersByIdDeliveryHeaders; response: PostAdminConciergeOrdersByIdDeliveryResponse };
  "E-35": { params: PostAdminConciergeOrdersByIdQuoteParams; body: PostAdminConciergeOrdersByIdQuoteBody; headers: PostAdminConciergeOrdersByIdQuoteHeaders; response: PostAdminConciergeOrdersByIdQuoteResponse };
  "E-36": { params: GetAdminConciergeDueParams; query: GetAdminConciergeDueQuery; headers: GetAdminConciergeDueHeaders; response: GetAdminConciergeDueResponse };
  "E-37": { params: GetAdminConciergeOrdersParams; query: GetAdminConciergeOrdersQuery; headers: GetAdminConciergeOrdersHeaders; response: GetAdminConciergeOrdersResponse };
  "E-270": { params: GetAdminConciergeOrdersByIdWishesParams; query: GetAdminConciergeOrdersByIdWishesQuery; headers: GetAdminConciergeOrdersByIdWishesHeaders; response: GetAdminConciergeOrdersByIdWishesResponse };
  "E-38": { params: GetAdminConciergeOrdersByIdParams; query: GetAdminConciergeOrdersByIdQuery; headers: GetAdminConciergeOrdersByIdHeaders; response: GetAdminConciergeOrdersByIdResponse };
  "E-243": { params: PostAdminConciergeOrdersByIdCancelParams; body: PostAdminConciergeOrdersByIdCancelBody; headers: PostAdminConciergeOrdersByIdCancelHeaders; response: PostAdminConciergeOrdersByIdCancelResponse };
  "E-39": { params: PostAdminConciergeOrdersByIdMakerParams; body: PostAdminConciergeOrdersByIdMakerBody; headers: PostAdminConciergeOrdersByIdMakerHeaders; response: PostAdminConciergeOrdersByIdMakerResponse };
  "E-244": { params: GetConciergeOrdersParams; query: GetConciergeOrdersQuery; headers: GetConciergeOrdersHeaders; response: GetConciergeOrdersResponse };
  "E-40": { params: PostConciergeOrdersParams; body: PostConciergeOrdersBody; headers: PostConciergeOrdersHeaders; response: PostConciergeOrdersResponse };
  "E-245": { params: GetConciergeOrdersByIdParams; query: GetConciergeOrdersByIdQuery; headers: GetConciergeOrdersByIdHeaders; response: GetConciergeOrdersByIdResponse };
  "E-246": { params: PostConciergeOrdersByIdCancelParams; body: PostConciergeOrdersByIdCancelBody; headers: PostConciergeOrdersByIdCancelHeaders; response: PostConciergeOrdersByIdCancelResponse };
  "E-41": { params: GetAdminCreatorsParams; query: GetAdminCreatorsQuery; headers: GetAdminCreatorsHeaders; response: GetAdminCreatorsResponse };
  "E-42": { params: GetCreatorsParams; query: GetCreatorsQuery; headers: GetCreatorsHeaders; response: GetCreatorsResponse };
  "E-236": { params: GetCreatorsByHandleParams; query: GetCreatorsByHandleQuery; headers: GetCreatorsByHandleHeaders; response: GetCreatorsByHandleResponse };
  "E-43": { params: GetStudioMeParams; query: GetStudioMeQuery; headers: GetStudioMeHeaders; response: GetStudioMeResponse };
  "E-44": { params: PatchStudioMeParams; body: PatchStudioMeBody; headers: PatchStudioMeHeaders; response: PatchStudioMeResponse };
  "E-45": { params: GetMeDatesParams; query: GetMeDatesQuery; headers: GetMeDatesHeaders; response: GetMeDatesResponse };
  "E-46": { params: PostMeDatesParams; body: PostMeDatesBody; headers: PostMeDatesHeaders; response: PostMeDatesResponse };
  "E-47": { params: DeleteMeDatesByIdParams; body: DeleteMeDatesByIdBody; headers: DeleteMeDatesByIdHeaders; response: DeleteMeDatesByIdResponse };
  "E-48": { params: GetMeDatesByIdParams; query: GetMeDatesByIdQuery; headers: GetMeDatesByIdHeaders; response: GetMeDatesByIdResponse };
  "E-49": { params: PutAdminShowingDayByDateParams; body: PutAdminShowingDayByDateBody; headers: PutAdminShowingDayByDateHeaders; response: PutAdminShowingDayByDateResponse };
  "E-255": { params: GetAdminShowingDaysParams; query: GetAdminShowingDaysQuery; headers: GetAdminShowingDaysHeaders; response: GetAdminShowingDaysResponse };
  "E-50": { params: GetAdminEarningsParams; query: GetAdminEarningsQuery; headers: GetAdminEarningsHeaders; response: GetAdminEarningsResponse };
  "E-51": { params: GetEndingPurposesParams; query: GetEndingPurposesQuery; headers: GetEndingPurposesHeaders; response: GetEndingPurposesResponse };
  "E-52": { params: PostEventsParams; body: PostEventsBody; headers: PostEventsHeaders; response: PostEventsResponse };
  "E-53": { params: GetAuthGoogleCallbackParams; query: GetAuthGoogleCallbackQuery; headers: GetAuthGoogleCallbackHeaders; response: GetAuthGoogleCallbackResponse };
  "E-54": { params: PostAuthGoogleStartParams; body: PostAuthGoogleStartBody; headers: PostAuthGoogleStartHeaders; response: PostAuthGoogleStartResponse };
  "E-55": { params: DeleteMeGoogleParams; body: DeleteMeGoogleBody; headers: DeleteMeGoogleHeaders; response: DeleteMeGoogleResponse };
  "E-56": { params: PostMeGoogleParams; body: PostMeGoogleBody; headers: PostMeGoogleHeaders; response: PostMeGoogleResponse };
  "E-57": { params: DeleteCreatorsByHandleFollowParams; body: DeleteCreatorsByHandleFollowBody; headers: DeleteCreatorsByHandleFollowHeaders; response: DeleteCreatorsByHandleFollowResponse };
  "E-58": { params: PutCreatorsByHandleFollowParams; body: PutCreatorsByHandleFollowBody; headers: PutCreatorsByHandleFollowHeaders; response: PutCreatorsByHandleFollowResponse };
  "E-59": { params: GetBusinessInvoicesParams; query: GetBusinessInvoicesQuery; headers: GetBusinessInvoicesHeaders; response: GetBusinessInvoicesResponse };
  "E-60": { params: GetBusinessInvoicesByIdFileParams; query: GetBusinessInvoicesByIdFileQuery; headers: GetBusinessInvoicesByIdFileHeaders; response: GetBusinessInvoicesByIdFileResponse };
  "E-61": { params: GetAdminJobsParams; query: GetAdminJobsQuery; headers: GetAdminJobsHeaders; response: GetAdminJobsResponse };
  "E-62": { params: PostAdminJobsByIdRetryParams; body: PostAdminJobsByIdRetryBody; headers: PostAdminJobsByIdRetryHeaders; response: PostAdminJobsByIdRetryResponse };
  "E-63": { params: GetAdminLedgerParams; query: GetAdminLedgerQuery; headers: GetAdminLedgerHeaders; response: GetAdminLedgerResponse };
  "E-64": { params: GetAdminLedgerEntriesParams; query: GetAdminLedgerEntriesQuery; headers: GetAdminLedgerEntriesHeaders; response: GetAdminLedgerEntriesResponse };
  "E-65": { params: InternalLedgerDailySettlementParams; body: InternalLedgerDailySettlementBody; headers: InternalLedgerDailySettlementHeaders; response: InternalLedgerDailySettlementResponse };
  "E-66": { params: GetBusinessLoginsParams; query: GetBusinessLoginsQuery; headers: GetBusinessLoginsHeaders; response: GetBusinessLoginsResponse };
  "E-67": { params: PostBusinessLoginsParams; body: PostBusinessLoginsBody; headers: PostBusinessLoginsHeaders; response: PostBusinessLoginsResponse };
  "E-68": { params: DeleteBusinessLoginsByIdParams; body: DeleteBusinessLoginsByIdBody; headers: DeleteBusinessLoginsByIdHeaders; response: DeleteBusinessLoginsByIdResponse };
  "E-69": { params: GetAdminConciergeMakersParams; query: GetAdminConciergeMakersQuery; headers: GetAdminConciergeMakersHeaders; response: GetAdminConciergeMakersResponse };
  "E-70": { params: PostAdminMessagesByIdResendParams; body: PostAdminMessagesByIdResendBody; headers: PostAdminMessagesByIdResendHeaders; response: PostAdminMessagesByIdResendResponse };
  "E-71": { params: GetAdminMessagesLogParams; query: GetAdminMessagesLogQuery; headers: GetAdminMessagesLogHeaders; response: GetAdminMessagesLogResponse };
  "E-72": { params: PostWebhooksEmailParams; body: PostWebhooksEmailBody; headers: PostWebhooksEmailHeaders; response: PostWebhooksEmailResponse };
  "E-73": { params: InternalMessageDeliveriesSendParams; body: InternalMessageDeliveriesSendBody; headers: InternalMessageDeliveriesSendHeaders; response: InternalMessageDeliveriesSendResponse };
  "E-74": { params: GetMomentsParams; query: GetMomentsQuery; headers: GetMomentsHeaders; response: GetMomentsResponse };
  "E-75": { params: GetAdminMessagesTemplatesParams; query: GetAdminMessagesTemplatesQuery; headers: GetAdminMessagesTemplatesHeaders; response: GetAdminMessagesTemplatesResponse };
  "E-76": { params: PutAdminMessagesTemplatesByKeyParams; body: PutAdminMessagesTemplatesByKeyBody; headers: PutAdminMessagesTemplatesByKeyHeaders; response: PutAdminMessagesTemplatesByKeyResponse };
  "E-77": { params: GetMeNoticesParams; query: GetMeNoticesQuery; headers: GetMeNoticesHeaders; response: GetMeNoticesResponse };
  "E-309": { params: GetMeNoticePrefsParams; query: GetMeNoticePrefsQuery; headers: GetMeNoticePrefsHeaders; response: GetMeNoticePrefsResponse };
  "E-78": { params: PatchMeNoticePrefsParams; body: PatchMeNoticePrefsBody; headers: PatchMeNoticePrefsHeaders; response: PatchMeNoticePrefsResponse };
  "E-79": { params: GetAdminNumbersParams; query: GetAdminNumbersQuery; headers: GetAdminNumbersHeaders; response: GetAdminNumbersResponse };
  "E-80": { params: PutAdminNumbersTargetsParams; body: PutAdminNumbersTargetsBody; headers: PutAdminNumbersTargetsHeaders; response: PutAdminNumbersTargetsResponse };
  "E-81": { params: GetOpeningDefsParams; query: GetOpeningDefsQuery; headers: GetOpeningDefsHeaders; response: GetOpeningDefsResponse };
  "E-82": { params: GetAdminOverviewParams; query: GetAdminOverviewQuery; headers: GetAdminOverviewHeaders; response: GetAdminOverviewResponse };
  "E-83": { params: GetMePassParams; query: GetMePassQuery; headers: GetMePassHeaders; response: GetMePassResponse };
  "E-84": { params: GetAdminPaymentsParams; query: GetAdminPaymentsQuery; headers: GetAdminPaymentsHeaders; response: GetAdminPaymentsResponse };
  "E-85": { params: GetAdminPaymentsByReferenceParams; query: GetAdminPaymentsByReferenceQuery; headers: GetAdminPaymentsByReferenceHeaders; response: GetAdminPaymentsByReferenceResponse };
  "E-86": { params: PostAdminPaymentsByReferenceRefundParams; body: PostAdminPaymentsByReferenceRefundBody; headers: PostAdminPaymentsByReferenceRefundHeaders; response: PostAdminPaymentsByReferenceRefundResponse };
  "E-240": { params: GetPaymentsParams; query: GetPaymentsQuery; headers: GetPaymentsHeaders; response: GetPaymentsResponse };
  "E-87": { params: PostPaymentsParams; body: PostPaymentsBody; headers: PostPaymentsHeaders; response: PostPaymentsResponse };
  "E-88": { params: GetPaymentsByReferenceParams; query: GetPaymentsByReferenceQuery; headers: GetPaymentsByReferenceHeaders; response: GetPaymentsByReferenceResponse };
  "E-90": { params: InternalFulfilmentConciergeSingleParams; body: InternalFulfilmentConciergeSingleBody; headers: InternalFulfilmentConciergeSingleHeaders; response: InternalFulfilmentConciergeSingleResponse };
  "E-91": { params: InternalFulfilmentCreatorCreditPackParams; body: InternalFulfilmentCreatorCreditPackBody; headers: InternalFulfilmentCreatorCreditPackHeaders; response: InternalFulfilmentCreatorCreditPackResponse };
  "E-92": { params: InternalFulfilmentCreatorExtraReviewParams; body: InternalFulfilmentCreatorExtraReviewBody; headers: InternalFulfilmentCreatorExtraReviewHeaders; response: InternalFulfilmentCreatorExtraReviewResponse };
  "E-93": { params: InternalFulfilmentCreatorPlanParams; body: InternalFulfilmentCreatorPlanBody; headers: InternalFulfilmentCreatorPlanHeaders; response: InternalFulfilmentCreatorPlanResponse };
  "E-94": { params: InternalFulfilmentCreatorSignedParams; body: InternalFulfilmentCreatorSignedBody; headers: InternalFulfilmentCreatorSignedHeaders; response: InternalFulfilmentCreatorSignedResponse };
  "E-95": { params: InternalFulfilmentExtraClip15sParams; body: InternalFulfilmentExtraClip15sBody; headers: InternalFulfilmentExtraClip15sHeaders; response: InternalFulfilmentExtraClip15sResponse };
  "E-96": { params: InternalFulfilmentExtraClip60sParams; body: InternalFulfilmentExtraClip60sBody; headers: InternalFulfilmentExtraClip60sHeaders; response: InternalFulfilmentExtraClip60sResponse };
  "E-97": { params: InternalFulfilmentExtraFivePhotosParams; body: InternalFulfilmentExtraFivePhotosBody; headers: InternalFulfilmentExtraFivePhotosHeaders; response: InternalFulfilmentExtraFivePhotosResponse };
  "E-98": { params: InternalFulfilmentExtraPortraitVideoParams; body: InternalFulfilmentExtraPortraitVideoBody; headers: InternalFulfilmentExtraPortraitVideoHeaders; response: InternalFulfilmentExtraPortraitVideoResponse };
  "E-99": { params: InternalFulfilmentExtraPremiumStyleParams; body: InternalFulfilmentExtraPremiumStyleBody; headers: InternalFulfilmentExtraPremiumStyleHeaders; response: InternalFulfilmentExtraPremiumStyleResponse };
  "E-100": { params: InternalFulfilmentExtraQrCardParams; body: InternalFulfilmentExtraQrCardBody; headers: InternalFulfilmentExtraQrCardHeaders; response: InternalFulfilmentExtraQrCardResponse };
  "E-101": { params: InternalFulfilmentKeepHalfParams; body: InternalFulfilmentKeepHalfBody; headers: InternalFulfilmentKeepHalfHeaders; response: InternalFulfilmentKeepHalfResponse };
  "E-102": { params: InternalFulfilmentKeepMonthParams; body: InternalFulfilmentKeepMonthBody; headers: InternalFulfilmentKeepMonthHeaders; response: InternalFulfilmentKeepMonthResponse };
  "E-103": { params: InternalFulfilmentKeepYearParams; body: InternalFulfilmentKeepYearBody; headers: InternalFulfilmentKeepYearHeaders; response: InternalFulfilmentKeepYearResponse };
  "E-104": { params: InternalFulfilmentPassYearParams; body: InternalFulfilmentPassYearBody; headers: InternalFulfilmentPassYearHeaders; response: InternalFulfilmentPassYearResponse };
  "E-105": { params: InternalFulfilmentProPackParams; body: InternalFulfilmentProPackBody; headers: InternalFulfilmentProPackHeaders; response: InternalFulfilmentProPackResponse };
  "E-106": { params: InternalFulfilmentProStarterParams; body: InternalFulfilmentProStarterBody; headers: InternalFulfilmentProStarterHeaders; response: InternalFulfilmentProStarterResponse };
  "E-107": { params: InternalFulfilmentProStudioParams; body: InternalFulfilmentProStudioBody; headers: InternalFulfilmentProStudioHeaders; response: InternalFulfilmentProStudioResponse };
  "E-108": { params: InternalFulfilmentTicketKeepsakeParams; body: InternalFulfilmentTicketKeepsakeBody; headers: InternalFulfilmentTicketKeepsakeHeaders; response: InternalFulfilmentTicketKeepsakeResponse };
  "E-109": { params: InternalFulfilmentTicketMomentParams; body: InternalFulfilmentTicketMomentBody; headers: InternalFulfilmentTicketMomentHeaders; response: InternalFulfilmentTicketMomentResponse };
  "E-110": { params: InternalFulfilmentTicketPremiereParams; body: InternalFulfilmentTicketPremiereBody; headers: InternalFulfilmentTicketPremiereHeaders; response: InternalFulfilmentTicketPremiereResponse };
  "E-111": { params: InternalFulfilmentTicketSignatureParams; body: InternalFulfilmentTicketSignatureBody; headers: InternalFulfilmentTicketSignatureHeaders; response: InternalFulfilmentTicketSignatureResponse };
  "E-112": { params: InternalFulfilmentVaultBlockParams; body: InternalFulfilmentVaultBlockBody; headers: InternalFulfilmentVaultBlockHeaders; response: InternalFulfilmentVaultBlockResponse };
  "E-113": { params: InternalFulfilmentVaultBlockBulkParams; body: InternalFulfilmentVaultBlockBulkBody; headers: InternalFulfilmentVaultBlockBulkHeaders; response: InternalFulfilmentVaultBlockBulkResponse };
  "E-114": { params: PostAdminCreatorsPayoutsByCreatorPaidParams; body: PostAdminCreatorsPayoutsByCreatorPaidBody; headers: PostAdminCreatorsPayoutsByCreatorPaidHeaders; response: PostAdminCreatorsPayoutsByCreatorPaidResponse };
  "E-115": { params: PostAdminPayoutRunsByIdApproveParams; body: PostAdminPayoutRunsByIdApproveBody; headers: PostAdminPayoutRunsByIdApproveHeaders; response: PostAdminPayoutRunsByIdApproveResponse };
  "E-116": { params: GetCreatorPayoutsParams; query: GetCreatorPayoutsQuery; headers: GetCreatorPayoutsHeaders; response: GetCreatorPayoutsResponse };
  "E-117": { params: GetBusinessPeopleParams; query: GetBusinessPeopleQuery; headers: GetBusinessPeopleHeaders; response: GetBusinessPeopleResponse };
  "E-118": { params: PostBusinessPeopleParams; body: PostBusinessPeopleBody; headers: PostBusinessPeopleHeaders; response: PostBusinessPeopleResponse };
  "E-119": { params: DeleteBusinessPeopleByIdParams; body: DeleteBusinessPeopleByIdBody; headers: DeleteBusinessPeopleByIdHeaders; response: DeleteBusinessPeopleByIdResponse };
  "E-120": { params: PatchBusinessPeopleByIdParams; body: PatchBusinessPeopleByIdBody; headers: PatchBusinessPeopleByIdHeaders; response: PatchBusinessPeopleByIdResponse };
  "E-121": { params: PostBusinessPeopleImportParams; body: PostBusinessPeopleImportBody; headers: PostBusinessPeopleImportHeaders; response: PostBusinessPeopleImportResponse };
  "E-122": { params: GetPlayWishesByIdParams; query: GetPlayWishesByIdQuery; headers: GetPlayWishesByIdHeaders; response: GetPlayWishesByIdResponse };
  "E-123": { params: GetAdminPricesParams; query: GetAdminPricesQuery; headers: GetAdminPricesHeaders; response: GetAdminPricesResponse };
  "E-124": { params: PutAdminPricesByKeyParams; body: PutAdminPricesByKeyBody; headers: PutAdminPricesByKeyHeaders; response: PutAdminPricesByKeyResponse };
  "E-125": { params: GetPriceBookParams; query: GetPriceBookQuery; headers: GetPriceBookHeaders; response: GetPriceBookResponse };
  "E-256": { params: GetAdminPriceBookVersionsParams; query: GetAdminPriceBookVersionsQuery; headers: GetAdminPriceBookVersionsHeaders; response: GetAdminPriceBookVersionsResponse };
  "E-126": { params: PostAdminPriceBookVersionsParams; body: PostAdminPriceBookVersionsBody; headers: PostAdminPriceBookVersionsHeaders; response: PostAdminPriceBookVersionsResponse };
  "E-127": { params: PostAdminPriceBookVersionsByIdPublishParams; body: PostAdminPriceBookVersionsByIdPublishBody; headers: PostAdminPriceBookVersionsByIdPublishHeaders; response: PostAdminPriceBookVersionsByIdPublishResponse };
  "E-128": { params: GetBusinessUsageParams; query: GetBusinessUsageQuery; headers: GetBusinessUsageHeaders; response: GetBusinessUsageResponse };
  "E-289": { params: GetRenderByTokenWishParams; query: GetRenderByTokenWishQuery; headers: GetRenderByTokenWishHeaders; response: GetRenderByTokenWishResponse };
  "E-129": { params: GetWBySlugParams; query: GetWBySlugQuery; headers: GetWBySlugHeaders; response: GetWBySlugResponse };
  "E-130": { params: PostWBySlugFavouritesParams; body: PostWBySlugFavouritesBody; headers: PostWBySlugFavouritesHeaders; response: PostWBySlugFavouritesResponse };
  "E-131": { params: PostWBySlugOpensParams; body: PostWBySlugOpensBody; headers: PostWBySlugOpensHeaders; response: PostWBySlugOpensResponse };
  "E-257": { params: PostWBySlugKeepParams; body: PostWBySlugKeepBody; headers: PostWBySlugKeepHeaders; response: PostWBySlugKeepResponse };
  "E-259": { params: PostWBySlugWakeParams; body: PostWBySlugWakeBody; headers: PostWBySlugWakeHeaders; response: PostWBySlugWakeResponse };
  "E-258": { params: GetWBySlugKeepByReferenceParams; query: GetWBySlugKeepByReferenceQuery; headers: GetWBySlugKeepByReferenceHeaders; response: GetWBySlugKeepByReferenceResponse };
  "E-132": { params: PostWBySlugReactionParams; body: PostWBySlugReactionBody; headers: PostWBySlugReactionHeaders; response: PostWBySlugReactionResponse };
  "E-133": { params: PostWBySlugTakeDownParams; body: PostWBySlugTakeDownBody; headers: PostWBySlugTakeDownHeaders; response: PostWBySlugTakeDownResponse };
  "E-134": { params: PostWBySlugUnlockParams; body: PostWBySlugUnlockBody; headers: PostWBySlugUnlockHeaders; response: PostWBySlugUnlockResponse };
  "E-135": { params: PostAdminShowingRequestsByIdDecideParams; body: PostAdminShowingRequestsByIdDecideBody; headers: PostAdminShowingRequestsByIdDecideHeaders; response: PostAdminShowingRequestsByIdDecideResponse };
  "E-136": { params: DeleteWishesByIdPublishRequestsParams; body: DeleteWishesByIdPublishRequestsBody; headers: DeleteWishesByIdPublishRequestsHeaders; response: DeleteWishesByIdPublishRequestsResponse };
  "E-137": { params: PostWishesByIdPublishRequestsParams; body: PostWishesByIdPublishRequestsBody; headers: PostWishesByIdPublishRequestsHeaders; response: PostWishesByIdPublishRequestsResponse };
  "E-138": { params: GetAdminShowingParams; query: GetAdminShowingQuery; headers: GetAdminShowingHeaders; response: GetAdminShowingResponse };
  "E-139": { params: PostAdminShowingListedByNoUnlistParams; body: PostAdminShowingListedByNoUnlistBody; headers: PostAdminShowingListedByNoUnlistHeaders; response: PostAdminShowingListedByNoUnlistResponse };
  "E-310": { params: GetAdminModerationDecidedParams; query: GetAdminModerationDecidedQuery; headers: GetAdminModerationDecidedHeaders; response: GetAdminModerationDecidedResponse };
  "E-311": { params: GetAdminShowingDecidedParams; query: GetAdminShowingDecidedQuery; headers: GetAdminShowingDecidedHeaders; response: GetAdminShowingDecidedResponse };
  "E-313": { params: GetAdminPaymentsCountsParams; query: GetAdminPaymentsCountsQuery; headers: GetAdminPaymentsCountsHeaders; response: GetAdminPaymentsCountsResponse };
  "E-314": { params: GetAdminTeamAccessParams; query: GetAdminTeamAccessQuery; headers: GetAdminTeamAccessHeaders; response: GetAdminTeamAccessResponse };
  "E-312": { params: GetAdminStylesReviewDecidedParams; query: GetAdminStylesReviewDecidedQuery; headers: GetAdminStylesReviewDecidedHeaders; response: GetAdminStylesReviewDecidedResponse };
  "E-308": { params: GetMeSavedParams; query: GetMeSavedQuery; headers: GetMeSavedHeaders; response: GetMeSavedResponse };
  "E-140": { params: GetShowingParams; query: GetShowingQuery; headers: GetShowingHeaders; response: GetShowingResponse };
  "E-141": { params: PostQrCardsParams; body: PostQrCardsBody; headers: PostQrCardsHeaders; response: PostQrCardsResponse };
  "E-142": { params: DeleteFeedWishesByIdReactionParams; body: DeleteFeedWishesByIdReactionBody; headers: DeleteFeedWishesByIdReactionHeaders; response: DeleteFeedWishesByIdReactionResponse };
  "E-143": { params: PutFeedWishesByIdReactionParams; body: PutFeedWishesByIdReactionBody; headers: PutFeedWishesByIdReactionHeaders; response: PutFeedWishesByIdReactionResponse };
  "E-144": { params: PostAdminReconciliationsParams; body: PostAdminReconciliationsBody; headers: PostAdminReconciliationsHeaders; response: PostAdminReconciliationsResponse };
  "E-145": { params: PostAdminRefundsParams; body: PostAdminRefundsBody; headers: PostAdminRefundsHeaders; response: PostAdminRefundsResponse };
  "E-146": { params: PostAdminRefundsByIdApproveRefundParams; body: PostAdminRefundsByIdApproveRefundBody; headers: PostAdminRefundsByIdApproveRefundHeaders; response: PostAdminRefundsByIdApproveRefundResponse };
  "E-147": { params: GetWishesByIdVideoParams; query: GetWishesByIdVideoQuery; headers: GetWishesByIdVideoHeaders; response: GetWishesByIdVideoResponse };
  "E-148": { params: PostWishesByIdVideoParams; body: PostWishesByIdVideoBody; headers: PostWishesByIdVideoHeaders; response: PostWishesByIdVideoResponse };
  "E-149": { params: GetAdminModerationParams; query: GetAdminModerationQuery; headers: GetAdminModerationHeaders; response: GetAdminModerationResponse };
  "E-150": { params: PostAdminModerationByIdDecideParams; body: PostAdminModerationByIdDecideBody; headers: PostAdminModerationByIdDecideHeaders; response: PostAdminModerationByIdDecideResponse };
  "E-151": { params: PostReportsParams; body: PostReportsBody; headers: PostReportsHeaders; response: PostReportsResponse };
  "E-152": { params: GetBusinessRevealLinksByIdParams; query: GetBusinessRevealLinksByIdQuery; headers: GetBusinessRevealLinksByIdHeaders; response: GetBusinessRevealLinksByIdResponse };
  "E-153": { params: PostBusinessRevealLinksByIdCopyLinkParams; body: PostBusinessRevealLinksByIdCopyLinkBody; headers: PostBusinessRevealLinksByIdCopyLinkHeaders; response: PostBusinessRevealLinksByIdCopyLinkResponse };
  "E-247": { params: PostBusinessRevealLinksByIdOffParams; body: PostBusinessRevealLinksByIdOffBody; headers: PostBusinessRevealLinksByIdOffHeaders; response: PostBusinessRevealLinksByIdOffResponse };
  "E-248": { params: GetRByCodeParams; query: GetRByCodeQuery; headers: GetRByCodeHeaders; response: GetRByCodeResponse };
  "E-249": { params: PostRByCodeUnlockParams; body: PostRByCodeUnlockBody; headers: PostRByCodeUnlockHeaders; response: PostRByCodeUnlockResponse };
  "E-154": { params: GetCreatorEarningsParams; query: GetCreatorEarningsQuery; headers: GetCreatorEarningsHeaders; response: GetCreatorEarningsResponse };
  "E-250": { params: GetAdminSupportSavedRepliesParams; query: GetAdminSupportSavedRepliesQuery; headers: GetAdminSupportSavedRepliesHeaders; response: GetAdminSupportSavedRepliesResponse };
  "E-251": { params: PostAdminSupportSavedRepliesParams; body: PostAdminSupportSavedRepliesBody; headers: PostAdminSupportSavedRepliesHeaders; response: PostAdminSupportSavedRepliesResponse };
  "E-252": { params: DeleteAdminSupportSavedRepliesByIdParams; body: DeleteAdminSupportSavedRepliesByIdBody; headers: DeleteAdminSupportSavedRepliesByIdHeaders; response: DeleteAdminSupportSavedRepliesByIdResponse };
  "E-253": { params: PatchAdminSupportSavedRepliesByIdParams; body: PatchAdminSupportSavedRepliesByIdBody; headers: PatchAdminSupportSavedRepliesByIdHeaders; response: PatchAdminSupportSavedRepliesByIdResponse };
  "E-155": { params: DeleteFeedWishesByIdSaveParams; body: DeleteFeedWishesByIdSaveBody; headers: DeleteFeedWishesByIdSaveHeaders; response: DeleteFeedWishesByIdSaveResponse };
  "E-156": { params: PutFeedWishesByIdSaveParams; body: PutFeedWishesByIdSaveBody; headers: PutFeedWishesByIdSaveHeaders; response: PutFeedWishesByIdSaveResponse };
  "E-237": { params: GetAdminScreeningResultsParams; query: GetAdminScreeningResultsQuery; headers: GetAdminScreeningResultsHeaders; response: GetAdminScreeningResultsResponse };
  "E-157": { params: PostAdminScreeningResultsByIdDecisionParams; body: PostAdminScreeningResultsByIdDecisionBody; headers: PostAdminScreeningResultsByIdDecisionHeaders; response: PostAdminScreeningResultsByIdDecisionResponse };
  "E-158": { params: InternalScreeningResultsScreenFileParams; body: InternalScreeningResultsScreenFileBody; headers: InternalScreeningResultsScreenFileHeaders; response: InternalScreeningResultsScreenFileResponse };
  "E-159": { params: PostAuthRefreshParams; body: PostAuthRefreshBody; headers: PostAuthRefreshHeaders; response: PostAuthRefreshResponse };
  "E-160": { params: PostAuthSignOutParams; body: PostAuthSignOutBody; headers: PostAuthSignOutHeaders; response: PostAuthSignOutResponse };
  "E-161": { params: PostAuthSignOutEverywhereParams; body: PostAuthSignOutEverywhereBody; headers: PostAuthSignOutEverywhereHeaders; response: PostAuthSignOutEverywhereResponse };
  "E-162": { params: GetSessionsParams; query: GetSessionsQuery; headers: GetSessionsHeaders; response: GetSessionsResponse };
  "E-163": { params: GetAdminSettingsParams; query: GetAdminSettingsQuery; headers: GetAdminSettingsHeaders; response: GetAdminSettingsResponse };
  "E-164": { params: PutAdminSettingsStorageParams; body: PutAdminSettingsStorageBody; headers: PutAdminSettingsStorageHeaders; response: PutAdminSettingsStorageResponse };
  "E-165": { params: PutAdminSettingsSwitchesByKeyParams; body: PutAdminSettingsSwitchesByKeyBody; headers: PutAdminSettingsSwitchesByKeyHeaders; response: PutAdminSettingsSwitchesByKeyResponse };
  "E-166": { params: PostFeedWishesByIdSharesParams; body: PostFeedWishesByIdSharesBody; headers: PostFeedWishesByIdSharesHeaders; response: PostFeedWishesByIdSharesResponse };
  "E-167": { params: GetBusinessShootsParams; query: GetBusinessShootsQuery; headers: GetBusinessShootsHeaders; response: GetBusinessShootsResponse };
  "E-168": { params: PostBusinessShootsParams; body: PostBusinessShootsBody; headers: PostBusinessShootsHeaders; response: PostBusinessShootsResponse };
  "E-169": { params: DeleteBusinessShootsByIdParams; body: DeleteBusinessShootsByIdBody; headers: DeleteBusinessShootsByIdHeaders; response: DeleteBusinessShootsByIdResponse };
  "E-170": { params: GetBusinessShootsByIdParams; query: GetBusinessShootsByIdQuery; headers: GetBusinessShootsByIdHeaders; response: GetBusinessShootsByIdResponse };
  "E-171": { params: PostBusinessShootsByIdFilesParams; body: PostBusinessShootsByIdFilesBody; headers: PostBusinessShootsByIdFilesHeaders; response: PostBusinessShootsByIdFilesResponse };
  "E-172": { params: PostBusinessShootsByIdFinalsParams; body: PostBusinessShootsByIdFinalsBody; headers: PostBusinessShootsByIdFinalsHeaders; response: PostBusinessShootsByIdFinalsResponse };
  "E-173": { params: InternalSignedUrlsSignedReadParams; body: InternalSignedUrlsSignedReadBody; headers: InternalSignedUrlsSignedReadHeaders; response: InternalSignedUrlsSignedReadResponse };
  "E-174": { params: PostAdminAuthCodeParams; body: PostAdminAuthCodeBody; headers: PostAdminAuthCodeHeaders; response: PostAdminAuthCodeResponse };
  "E-234": { params: PostAdminAuthRefreshParams; body: PostAdminAuthRefreshBody; headers: PostAdminAuthRefreshHeaders; response: PostAdminAuthRefreshResponse };
  "E-175": { params: PostAdminAuthSignOutParams; body: PostAdminAuthSignOutBody; headers: PostAdminAuthSignOutHeaders; response: PostAdminAuthSignOutResponse };
  "E-176": { params: PostAdminAuthVerifyParams; body: PostAdminAuthVerifyBody; headers: PostAdminAuthVerifyHeaders; response: PostAdminAuthVerifyResponse };
  "E-177": { params: PatchAdminStaffAccountsByIdParams; body: PatchAdminStaffAccountsByIdBody; headers: PatchAdminStaffAccountsByIdHeaders; response: PatchAdminStaffAccountsByIdResponse };
  "E-178": { params: PostAdminStaffAccountsByIdSuspendParams; body: PostAdminStaffAccountsByIdSuspendBody; headers: PostAdminStaffAccountsByIdSuspendHeaders; response: PostAdminStaffAccountsByIdSuspendResponse };
  "E-179": { params: GetAdminTeamParams; query: GetAdminTeamQuery; headers: GetAdminTeamHeaders; response: GetAdminTeamResponse };
  "E-180": { params: PostAdminTeamByIdRemoveParams; body: PostAdminTeamByIdRemoveBody; headers: PostAdminTeamByIdRemoveHeaders; response: PostAdminTeamByIdRemoveResponse };
  "E-181": { params: PostAdminTeamInviteParams; body: PostAdminTeamInviteBody; headers: PostAdminTeamInviteHeaders; response: PostAdminTeamInviteResponse };
  "E-182": { params: PostUploadsParams; body: PostUploadsBody; headers: PostUploadsHeaders; response: PostUploadsResponse };
  "E-183": { params: DeleteUploadsByIdParams; body: DeleteUploadsByIdBody; headers: DeleteUploadsByIdHeaders; response: DeleteUploadsByIdResponse };
  "E-184": { params: PostUploadsByIdConfirmParams; body: PostUploadsByIdConfirmBody; headers: PostUploadsByIdConfirmHeaders; response: PostUploadsByIdConfirmResponse };
  "E-185": { params: GetStudioPrefsParams; query: GetStudioPrefsQuery; headers: GetStudioPrefsHeaders; response: GetStudioPrefsResponse };
  "E-186": { params: PatchStudioPrefsParams; body: PatchStudioPrefsBody; headers: PatchStudioPrefsHeaders; response: PatchStudioPrefsResponse };
  "E-187": { params: GetStudioStylesParams; query: GetStudioStylesQuery; headers: GetStudioStylesHeaders; response: GetStudioStylesResponse };
  "E-188": { params: PostStudioStylesParams; body: PostStudioStylesBody; headers: PostStudioStylesHeaders; response: PostStudioStylesResponse };
  "E-189": { params: DeleteStudioStylesByIdParams; body: DeleteStudioStylesByIdBody; headers: DeleteStudioStylesByIdHeaders; response: DeleteStudioStylesByIdResponse };
  "E-190": { params: GetStudioStylesByIdParams; query: GetStudioStylesByIdQuery; headers: GetStudioStylesByIdHeaders; response: GetStudioStylesByIdResponse };
  "E-267": { params: GetStudioStylesByIdFilesParams; query: GetStudioStylesByIdFilesQuery; headers: GetStudioStylesByIdFilesHeaders; response: GetStudioStylesByIdFilesResponse };
  "E-268": { params: GetStudioStylesByIdFilesByFileIdParams; query: GetStudioStylesByIdFilesByFileIdQuery; headers: GetStudioStylesByIdFilesByFileIdHeaders; response: GetStudioStylesByIdFilesByFileIdResponse };
  "E-266": { params: GetWBySlugStyleFilesParams; query: GetWBySlugStyleFilesQuery; headers: GetWBySlugStyleFilesHeaders; response: GetWBySlugStyleFilesResponse };
  "E-191": { params: PatchStudioStylesByIdParams; body: PatchStudioStylesByIdBody; headers: PatchStudioStylesByIdHeaders; response: PatchStudioStylesByIdResponse };
  "E-192": { params: PostStudioStylesByIdWithdrawParams; body: PostStudioStylesByIdWithdrawBody; headers: PostStudioStylesByIdWithdrawHeaders; response: PostStudioStylesByIdWithdrawResponse };
  "E-193": { params: GetAdminStylesParams; query: GetAdminStylesQuery; headers: GetAdminStylesHeaders; response: GetAdminStylesResponse };
  "E-194": { params: PostAdminStylesBySlugSwitchParams; body: PostAdminStylesBySlugSwitchBody; headers: PostAdminStylesBySlugSwitchHeaders; response: PostAdminStylesBySlugSwitchResponse };
  "E-195": { params: GetStylesParams; query: GetStylesQuery; headers: GetStylesHeaders; response: GetStylesResponse };
  "E-196": { params: GetStylesByIdParams; query: GetStylesByIdQuery; headers: GetStylesByIdHeaders; response: GetStylesByIdResponse };
  "E-197": { params: PutAdminStylesBySlugLevelParams; body: PutAdminStylesBySlugLevelBody; headers: PutAdminStylesBySlugLevelHeaders; response: PutAdminStylesBySlugLevelResponse };
  "E-198": { params: GetStylesLevelsParams; query: GetStylesLevelsQuery; headers: GetStylesLevelsHeaders; response: GetStylesLevelsResponse };
  "E-199": { params: GetAdminStylesPreviewToPaidParams; query: GetAdminStylesPreviewToPaidQuery; headers: GetAdminStylesPreviewToPaidHeaders; response: GetAdminStylesPreviewToPaidResponse };
  "E-200": { params: GetAdminStylesReviewParams; query: GetAdminStylesReviewQuery; headers: GetAdminStylesReviewHeaders; response: GetAdminStylesReviewResponse };
  "E-201": { params: PostAdminStylesReviewByIdDecideParams; body: PostAdminStylesReviewByIdDecideBody; headers: PostAdminStylesReviewByIdDecideHeaders; response: PostAdminStylesReviewByIdDecideResponse };
  "E-202": { params: PostStudioStylesByIdSubmissionsParams; body: PostStudioStylesByIdSubmissionsBody; headers: PostStudioStylesByIdSubmissionsHeaders; response: PostStudioStylesByIdSubmissionsResponse };
  "E-203": { params: PostSupportMessagesParams; body: PostSupportMessagesBody; headers: PostSupportMessagesHeaders; response: PostSupportMessagesResponse };
  "E-204": { params: PostAdminSupportThreadsByIdAssigneeParams; body: PostAdminSupportThreadsByIdAssigneeBody; headers: PostAdminSupportThreadsByIdAssigneeHeaders; response: PostAdminSupportThreadsByIdAssigneeResponse };
  "E-205": { params: GetAdminSupportCountsParams; query: GetAdminSupportCountsQuery; headers: GetAdminSupportCountsHeaders; response: GetAdminSupportCountsResponse };
  "E-271": { params: GetAdminSupportStaffParams; query: GetAdminSupportStaffQuery; headers: GetAdminSupportStaffHeaders; response: GetAdminSupportStaffResponse };
  "E-206": { params: GetAdminSupportThreadsParams; query: GetAdminSupportThreadsQuery; headers: GetAdminSupportThreadsHeaders; response: GetAdminSupportThreadsResponse };
  "E-207": { params: GetAdminSupportThreadsByIdParams; query: GetAdminSupportThreadsByIdQuery; headers: GetAdminSupportThreadsByIdHeaders; response: GetAdminSupportThreadsByIdResponse };
  "E-208": { params: PostAdminSupportThreadsByIdReplyParams; body: PostAdminSupportThreadsByIdReplyBody; headers: PostAdminSupportThreadsByIdReplyHeaders; response: PostAdminSupportThreadsByIdReplyResponse };
  "E-209": { params: PostAdminSupportThreadsByIdStateParams; body: PostAdminSupportThreadsByIdStateBody; headers: PostAdminSupportThreadsByIdStateHeaders; response: PostAdminSupportThreadsByIdStateResponse };
  "E-210": { params: PostSupportThreadsParams; body: PostSupportThreadsBody; headers: PostSupportThreadsHeaders; response: PostSupportThreadsResponse };
  "E-254": { params: PostSupportThreadsContactParams; body: PostSupportThreadsContactBody; headers: PostSupportThreadsContactHeaders; response: PostSupportThreadsContactResponse };
  "E-211": { params: PostWebhooksEmailInboundParams; body: PostWebhooksEmailInboundBody; headers: PostWebhooksEmailInboundHeaders; response: PostWebhooksEmailInboundResponse };
  "E-212": { params: GetStudioTemplatesParams; query: GetStudioTemplatesQuery; headers: GetStudioTemplatesHeaders; response: GetStudioTemplatesResponse };
  "E-213": { params: GetTicketOffersParams; query: GetTicketOffersQuery; headers: GetTicketOffersHeaders; response: GetTicketOffersResponse };
  "E-214": { params: GetBusinessVaultFilesParams; query: GetBusinessVaultFilesQuery; headers: GetBusinessVaultFilesHeaders; response: GetBusinessVaultFilesResponse };
  "E-215": { params: GetBusinessVaultSpaceParams; query: GetBusinessVaultSpaceQuery; headers: GetBusinessVaultSpaceHeaders; response: GetBusinessVaultSpaceResponse };
  "E-216": { params: GetVoiceNotesByIdParams; query: GetVoiceNotesByIdQuery; headers: GetVoiceNotesByIdHeaders; response: GetVoiceNotesByIdResponse };
  "E-217": { params: PostWebhooksPaystackParams; body: PostWebhooksPaystackBody; headers: PostWebhooksPaystackHeaders; response: PostWebhooksPaystackResponse };
  "E-218": { params: GetAdminWishesParams; query: GetAdminWishesQuery; headers: GetAdminWishesHeaders; response: GetAdminWishesResponse };
  "E-219": { params: GetAdminWishesByNoParams; query: GetAdminWishesByNoQuery; headers: GetAdminWishesByNoHeaders; response: GetAdminWishesByNoResponse };
  "E-220": { params: PostAdminWishesByNoActionsParams; body: PostAdminWishesByNoActionsBody; headers: PostAdminWishesByNoActionsHeaders; response: PostAdminWishesByNoActionsResponse };
  "E-221": { params: GetWishesParams; query: GetWishesQuery; headers: GetWishesHeaders; response: GetWishesResponse };
  "E-222": { params: PostWishesParams; body: PostWishesBody; headers: PostWishesHeaders; response: PostWishesResponse };
  "E-223": { params: DeleteWishesByIdParams; body: DeleteWishesByIdBody; headers: DeleteWishesByIdHeaders; response: DeleteWishesByIdResponse };
  "E-224": { params: GetWishesByIdParams; query: GetWishesByIdQuery; headers: GetWishesByIdHeaders; response: GetWishesByIdResponse };
  "E-225": { params: PatchWishesByIdParams; body: PatchWishesByIdBody; headers: PatchWishesByIdHeaders; response: PatchWishesByIdResponse };
  "E-226": { params: PostWishesByIdAddPhotosParams; body: PostWishesByIdAddPhotosBody; headers: PostWishesByIdAddPhotosHeaders; response: PostWishesByIdAddPhotosResponse };
  "E-227": { params: PostWishesByIdEraseParams; body: PostWishesByIdEraseBody; headers: PostWishesByIdEraseHeaders; response: PostWishesByIdEraseResponse };
  "E-228": { params: PostWishesByIdKeepParams; body: PostWishesByIdKeepBody; headers: PostWishesByIdKeepHeaders; response: PostWishesByIdKeepResponse };
  "E-229": { params: GetWishesByIdLinkParams; query: GetWishesByIdLinkQuery; headers: GetWishesByIdLinkHeaders; response: GetWishesByIdLinkResponse };
  "E-263": { params: GetWishesByIdGatherParams; query: GetWishesByIdGatherQuery; headers: GetWishesByIdGatherHeaders; response: GetWishesByIdGatherResponse };
  "E-264": { params: PostWishesByIdGatherOffParams; body: PostWishesByIdGatherOffBody; headers: PostWishesByIdGatherOffHeaders; response: PostWishesByIdGatherOffResponse };
  "E-265": { params: DeleteWishesByIdGatherVoicesByVoiceIdParams; body: DeleteWishesByIdGatherVoicesByVoiceIdBody; headers: DeleteWishesByIdGatherVoicesByVoiceIdHeaders; response: DeleteWishesByIdGatherVoicesByVoiceIdResponse };
  "E-260": { params: GetGBySlugParams; query: GetGBySlugQuery; headers: GetGBySlugHeaders; response: GetGBySlugResponse };
  "E-261": { params: PostGBySlugVoiceParams; body: PostGBySlugVoiceBody; headers: PostGBySlugVoiceHeaders; response: PostGBySlugVoiceResponse };
  "E-262": { params: PostGBySlugVoiceByIdConfirmParams; body: PostGBySlugVoiceByIdConfirmBody; headers: PostGBySlugVoiceByIdConfirmHeaders; response: PostGBySlugVoiceByIdConfirmResponse };
  "E-241": { params: PostWishesByIdPassUpgradeParams; body: PostWishesByIdPassUpgradeBody; headers: PostWishesByIdPassUpgradeHeaders; response: PostWishesByIdPassUpgradeResponse };
  "E-230": { params: PostWishesByIdRestoreParams; body: PostWishesByIdRestoreBody; headers: PostWishesByIdRestoreHeaders; response: PostWishesByIdRestoreResponse };
  "E-231": { params: PostWishesByIdSealParams; body: PostWishesByIdSealBody; headers: PostWishesByIdSealHeaders; response: PostWishesByIdSealResponse };
  "E-232": { params: PostWishesByIdWakeParams; body: PostWishesByIdWakeBody; headers: PostWishesByIdWakeHeaders; response: PostWishesByIdWakeResponse };
  "E-233": { params: InternalWishesIssueNumberParams; body: InternalWishesIssueNumberBody; headers: InternalWishesIssueNumberHeaders; response: InternalWishesIssueNumberResponse };
  "E-272": { params: PostBusinessRevealsParams; body: PostBusinessRevealsBody; headers: PostBusinessRevealsHeaders; response: PostBusinessRevealsResponse };
  "E-275": { params: GetRByCodeFavouritesParams; query: GetRByCodeFavouritesQuery; headers: GetRByCodeFavouritesHeaders; response: GetRByCodeFavouritesResponse };
  "E-276": { params: PostRByCodeFavouritesParams; body: PostRByCodeFavouritesBody; headers: PostRByCodeFavouritesHeaders; response: PostRByCodeFavouritesResponse };
  "E-274": { params: PostBusinessRevealLinksByIdDownloadsParams; body: PostBusinessRevealLinksByIdDownloadsBody; headers: PostBusinessRevealLinksByIdDownloadsHeaders; response: PostBusinessRevealLinksByIdDownloadsResponse };
  "E-277": { params: PatchBusinessShootsByIdParams; body: PatchBusinessShootsByIdBody; headers: PatchBusinessShootsByIdHeaders; response: PatchBusinessShootsByIdResponse };
  "E-278": { params: PatchBusinessVaultFilesByIdParams; body: PatchBusinessVaultFilesByIdBody; headers: PatchBusinessVaultFilesByIdHeaders; response: PatchBusinessVaultFilesByIdResponse };
  "E-283": { params: GetCreatorsByHandleWishesParams; query: GetCreatorsByHandleWishesQuery; headers: GetCreatorsByHandleWishesHeaders; response: GetCreatorsByHandleWishesResponse };
  "E-284": { params: GetStylesByIdWishesParams; query: GetStylesByIdWishesQuery; headers: GetStylesByIdWishesHeaders; response: GetStylesByIdWishesResponse };
  "E-285": { params: GetCreatorsByHandleStylesParams; query: GetCreatorsByHandleStylesQuery; headers: GetCreatorsByHandleStylesHeaders; response: GetCreatorsByHandleStylesResponse };
  "E-290": { params: PostGBySlugGiftParams; body: PostGBySlugGiftBody; headers: PostGBySlugGiftHeaders; response: PostGBySlugGiftResponse };
  "E-291": { params: PostGBySlugPhotoByIdConfirmParams; body: PostGBySlugPhotoByIdConfirmBody; headers: PostGBySlugPhotoByIdConfirmHeaders; response: PostGBySlugPhotoByIdConfirmResponse };
  "E-292": { params: DeleteWishesByIdGatherGiftsByGiftIdParams; body: DeleteWishesByIdGatherGiftsByGiftIdBody; headers: DeleteWishesByIdGatherGiftsByGiftIdHeaders; response: DeleteWishesByIdGatherGiftsByGiftIdResponse };
  "E-293": { params: GetShowingReceiverByTokenParams; query: GetShowingReceiverByTokenQuery; headers: GetShowingReceiverByTokenHeaders; response: GetShowingReceiverByTokenResponse };
  "E-294": { params: PostShowingReceiverByTokenKeepParams; body: PostShowingReceiverByTokenKeepBody; headers: PostShowingReceiverByTokenKeepHeaders; response: PostShowingReceiverByTokenKeepResponse };
  "E-295": { params: PostShowingReceiverByTokenTakeDownParams; body: PostShowingReceiverByTokenTakeDownBody; headers: PostShowingReceiverByTokenTakeDownHeaders; response: PostShowingReceiverByTokenTakeDownResponse };
  "E-296": { params: PostWishesByIdHiddenAppealParams; body: PostWishesByIdHiddenAppealBody; headers: PostWishesByIdHiddenAppealHeaders; response: PostWishesByIdHiddenAppealResponse };
  "E-297": { params: GetConciergeOrdersByIdInvoiceParams; query: GetConciergeOrdersByIdInvoiceQuery; headers: GetConciergeOrdersByIdInvoiceHeaders; response: GetConciergeOrdersByIdInvoiceResponse };
  "E-298": { params: PostConciergeOrdersNamesCheckParams; body: PostConciergeOrdersNamesCheckBody; headers: PostConciergeOrdersNamesCheckHeaders; response: PostConciergeOrdersNamesCheckResponse };
  "E-307": { params: PutWishesByIdGatherSettingsParams; body: PutWishesByIdGatherSettingsBody; headers: PutWishesByIdGatherSettingsHeaders; response: PutWishesByIdGatherSettingsResponse };
  "E-306": { params: PatchWishesByIdGatherPiecesByPieceIdParams; body: PatchWishesByIdGatherPiecesByPieceIdBody; headers: PatchWishesByIdGatherPiecesByPieceIdHeaders; response: PatchWishesByIdGatherPiecesByPieceIdResponse };
  "E-305": { params: PutWishesByIdGatherOrderParams; body: PutWishesByIdGatherOrderBody; headers: PutWishesByIdGatherOrderHeaders; response: PutWishesByIdGatherOrderResponse };
  "E-304": { params: PostWishesByIdGatherNudgeParams; body: PostWishesByIdGatherNudgeBody; headers: PostWishesByIdGatherNudgeHeaders; response: PostWishesByIdGatherNudgeResponse };
  "E-301": { params: PostGBySlugNotifyParams; body: PostGBySlugNotifyBody; headers: PostGBySlugNotifyHeaders; response: PostGBySlugNotifyResponse };
  "E-302": { params: GetTeamBySlugParams; query: GetTeamBySlugQuery; headers: GetTeamBySlugHeaders; response: GetTeamBySlugResponse };
  "E-303": { params: PostTeamBySlugMessageParams; body: PostTeamBySlugMessageBody; headers: PostTeamBySlugMessageHeaders; response: PostTeamBySlugMessageResponse };
  "E-286": { params: PostWishesByIdGatherOnParams; body: PostWishesByIdGatherOnBody; headers: PostWishesByIdGatherOnHeaders; response: PostWishesByIdGatherOnResponse };
  "E-288": { params: GetSampleWishesByKindByOccasionParams; query: GetSampleWishesByKindByOccasionQuery; headers: GetSampleWishesByKindByOccasionHeaders; response: GetSampleWishesByKindByOccasionResponse };
  "E-287": { params: GetSampleWishesParams; query: GetSampleWishesQuery; headers: GetSampleWishesHeaders; response: GetSampleWishesResponse };
  "E-273": { params: PostAdminConciergeOrdersByIdWishesParams; body: PostAdminConciergeOrdersByIdWishesBody; headers: PostAdminConciergeOrdersByIdWishesHeaders; response: PostAdminConciergeOrdersByIdWishesResponse };
  "E-279": { params: GetAdminConciergeOrdersByIdFilesParams; query: GetAdminConciergeOrdersByIdFilesQuery; headers: GetAdminConciergeOrdersByIdFilesHeaders; response: GetAdminConciergeOrdersByIdFilesResponse };
  "E-280": { params: PostAdminConciergeOrdersByIdWishesByWishIdFilesParams; body: PostAdminConciergeOrdersByIdWishesByWishIdFilesBody; headers: PostAdminConciergeOrdersByIdWishesByWishIdFilesHeaders; response: PostAdminConciergeOrdersByIdWishesByWishIdFilesResponse };
  "E-281": { params: GetConciergeOrdersByIdFilesParams; query: GetConciergeOrdersByIdFilesQuery; headers: GetConciergeOrdersByIdFilesHeaders; response: GetConciergeOrdersByIdFilesResponse };
  "E-282": { params: PostPaymentsByReferenceDropParams; body: PostPaymentsByReferenceDropBody; headers: PostPaymentsByReferenceDropHeaders; response: PostPaymentsByReferenceDropResponse };
}
export type EndpointId = keyof EndpointContracts;
