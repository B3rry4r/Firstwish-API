import { maskEmail } from "../../common/normalise/mask-email";
/**
 * The messages Firstwish sends (B11; B18 adds the reveal message; INT-4 adds the staff invite, B17 the business login invite, WW5 the bank-changed message). Every one goes by email (R11). The wording lives in the MessageTemplate table
 * (seeded from the web app, edited by staff); this file holds what the wording may name and what the code needs from it.
 */
export type G5Key = "date-reminder" | "anniversary" | "pass-ends-soon" | "pass-ended" | "plan-renewal" | "plan-ended" | "resting-receiver";
export type G9Key = "team-date" | "team-approve";
export type TemplateKey = G5Key | G9Key | "sealed" | "opens" | "opened" | "resting" | "code" | "invite" | "login-invite" | "logins-over" | "bank-changed" | "payout-sent" | "support" | "concierge-delivered" | "reveal" | "receipt" | "refund" | "receiver-notice" | "receiver-refused" | "hidden-claim" | "relisted" | "gather-nudge" | "gather-opened" | "erased" | "decision";

export interface TemplateSpec {
  key: TemplateKey;
  /** Plain label for staff. */
  label: string;
  /** When it goes, in words for staff. */
  when: string;
  /** Who gets it. */
  audience: string;
  /** The placeholders the code can fill. The wording may use only these. */
  allowed: readonly string[];
  /** The placeholders the message needs: wording that drops one is refused (422). */
  needs: readonly string[];
  /** The delivery log's purpose for this message (II5: sealed and opens have their own). */
  purpose: "auth-code" | "wish-delivery" | "opened" | "term-notice" | "sealed" | "opens" | "invite" | "support" | "receipt" | "date-reminder" | "anniversary" | "pass" | "plan";
  /** The in-app notice kind written for it (E-77), when it has one. */
  noticeKind: "opened" | "term-ends-soon" | null;
  /** A person may turn it off. The sign-in code never can. */
  mutable: boolean;
}

export const TEMPLATES: Readonly<Record<TemplateKey, TemplateSpec>> = {
  sealed: {
    key: "sealed", label: "Your wish is sealed", when: "When the sender seals a wish.", audience: "The sender",
    allowed: ["name", "for", "date"], needs: ["name", "for", "date"], purpose: "sealed", noticeKind: null, mutable: true,
  },
  opens: {
    key: "opens", label: "Your wish opens today", when: "On the day the wish opens.", audience: "The sender",
    allowed: ["name", "for", "link"], needs: ["name", "for", "link"], purpose: "opens", noticeKind: null, mutable: true,
  },
  opened: {
    key: "opened", label: "Your wish was opened", when: "When the receiver opens the wish.", audience: "The sender",
    allowed: ["name", "for", "link"], needs: ["name", "for"], purpose: "opened", noticeKind: "opened", mutable: true,
  },
  resting: {
    key: "resting", label: "Your wish is resting soon", when: "3 days before the term ends, at 09:00 in the sender's time zone (the wish's until the sender sets one).", audience: "The sender",
    allowed: ["name", "for", "date", "link", "video"], needs: ["name", "for", "date", "link"], purpose: "term-notice", noticeKind: "term-ends-soon", mutable: true,
  },
  code: {
    key: "code", label: "Your sign-in code", when: "When someone asks for a sign-in code.", audience: "The person signing in",
    allowed: ["code"], needs: ["code"], purpose: "auth-code", noticeKind: null, mutable: false,
  },
  invite: {
    key: "invite", label: "You are invited to the team", when: "When staff invite a new team member.", audience: "The new team member",
    allowed: ["code"], needs: ["code"], purpose: "invite", noticeKind: null, mutable: false,
  },
  "login-invite": {
    key: "login-invite", label: "You are invited to a business", when: "When a business owner adds a login for an email address.", audience: "The person invited",
    allowed: ["business"], needs: ["business"], purpose: "invite", noticeKind: null, mutable: false,
  },
  "logins-over": {
    key: "logins-over", label: "Your plan has fewer logins", when: "When a business's plan changes to one with fewer logins than the business has: the logins stay, and the owner chooses which to remove (B17).", audience: "The business owner",
    allowed: ["business", "allowed", "used"], needs: ["allowed", "used"], purpose: "support", noticeKind: null, mutable: false,
  },
  "bank-changed": {
    key: "bank-changed", label: "Your payout bank account changed", when: "When a creator saves a new payout bank account.", audience: "The creator",
    allowed: ["last4", "bank"], needs: ["last4", "bank"], purpose: "support", noticeKind: null, mutable: false,
  },
  "payout-sent": {
    key: "payout-sent", label: "Your payout was sent", when: "When a monthly payout is handed to the bank.", audience: "The creator",
    allowed: ["month", "amount", "last4", "bank"], needs: ["month", "amount"], purpose: "support", noticeKind: null, mutable: false,
  },
  support: {
    key: "support", label: "A reply from support", when: "When staff answer a support thread.", audience: "The person who wrote in",
    allowed: ["subject", "text"], needs: ["text"], purpose: "support", noticeKind: null, mutable: false,
  },
  "concierge-delivered": {
    key: "concierge-delivered", label: "Your Concierge order is delivered", when: "When the maker delivers a Concierge order.", audience: "The customer who ordered",
    allowed: ["count"], needs: ["count"], purpose: "receipt", noticeKind: null, mutable: true,
  },
  reveal: {
    key: "reveal", label: "Your photos are ready", when: "When a business sends a client the proofs or finals of a shoot (B18).", audience: "The client of the business",
    allowed: ["name", "business", "link"], needs: ["business", "link"], purpose: "wish-delivery", noticeKind: null, mutable: false,
  },
  receipt: {
    key: "receipt", label: "Your receipt", when: "When a payment settles (HW1): one email for each payment, whatever it paid for.", audience: "The account that paid, or the link holder who paid",
    allowed: ["name", "amount", "items", "reference", "wish", "when", "method", "until", "link"], needs: ["amount", "items", "reference"], purpose: "receipt", noticeKind: null, mutable: false,
  },
  "receiver-notice": {
    key: "receiver-notice", label: "A wish for you is on Now showing", when: "When a wish is approved for Now showing and the sender gave the receiver's email (G1).", audience: "The receiver of the wish",
    allowed: ["name", "from", "wish_link", "link", "take_down_link"], needs: ["wish_link", "link", "take_down_link"], purpose: "wish-delivery", noticeKind: null, mutable: false,
  },
  "receiver-refused": {
    key: "receiver-refused", label: "The receiver said no", when: "When the receiver takes a shown wish down from the link in their email (G1).", audience: "The sender",
    allowed: ["name", "for"], needs: ["for"], purpose: "support", noticeKind: null, mutable: false,
  },
  "hidden-claim": {
    key: "hidden-claim", label: "Your wish was hidden from Now showing", when: "When someone says a shown wish shows them and asks to take it down (G1). Once for each ask.", audience: "The sender",
    allowed: ["name", "for", "link"], needs: ["for", "link"], purpose: "support", noticeKind: null, mutable: false,
  },
  relisted: {
    key: "relisted", label: "Your wish is back on Now showing", when: "When staff decide a take-down ask was wrong and put the wish back (G1).", audience: "The sender",
    allowed: ["name", "for"], needs: ["for"], purpose: "support", noticeKind: null, mutable: false,
  },
  decision: {
    key: "decision", label: "A decision on a wish", when: "When a report is decided (a wish taken down, a take-down ask answered), a request for Now showing is declined (FB06), or a creator's style is approved, sent back or refused (STY-sh03). The words are written where it is sent.", audience: "The sender, the person who asked for a take-down, or a creator",
    allowed: ["name", "subject", "text"], needs: ["subject", "text"], purpose: "support", noticeKind: null, mutable: false,
  },
  "gather-nudge": {
    key: "gather-nudge", label: "A friend is asked again to add to a wish", when: "When the sender of a group wish taps Nudge: one reminder to each friend they named who has not added yet, at most one a day (G8).", audience: "A friend of the sender (no account)",
    allowed: ["name", "from", "for", "link", "ask", "when"], needs: ["name", "from", "link"], purpose: "wish-delivery", noticeKind: null, mutable: false,
  },
  "gather-opened": {
    key: "gather-opened", label: "The wish you added to was opened", when: "When the receiver first opens a group wish, to each friend who asked to be told on the friend page (G8).", audience: "A friend who asked to be told (no account)",
    allowed: ["from", "for"], needs: ["from", "for"], purpose: "opened", noticeKind: null, mutable: false,
  },
  "date-reminder": {
    key: "date-reminder", label: "A day is coming", when: "7 days and 1 day before each date in People and dates, for an account that holds a Pass (G5).", audience: "The Pass holder",
    allowed: ["name", "for", "what", "date", "days", "link", "lead"], needs: ["name", "for", "what", "days", "link", "lead"], purpose: "date-reminder", noticeKind: null, mutable: true,
  },
  anniversary: {
    key: "anniversary", label: "A resting wish has an anniversary", when: "On the yearly day a wish first opened, while it rests (G5).", audience: "The sender",
    allowed: ["name", "for", "years", "link"], needs: ["for", "years", "link"], purpose: "anniversary", noticeKind: null, mutable: true,
  },
  "pass-ends-soon": {
    key: "pass-ends-soon", label: "Your Pass ends soon", when: "7 days before the last Pass of an account ends, once (G5).", audience: "The Pass holder",
    allowed: ["name", "date"], needs: ["date"], purpose: "pass", noticeKind: null, mutable: false,
  },
  "pass-ended": {
    key: "pass-ended", label: "Your Pass has ended", when: "Once, after the last Pass of an account ended (G5).", audience: "The Pass holder",
    allowed: ["name", "date"], needs: ["date"], purpose: "pass", noticeKind: null, mutable: false,
  },
  "plan-renewal": {
    key: "plan-renewal", label: "Your plan renews soon", when: "7 days before a business's monthly plan runs out, once for each month (G5).", audience: "The business owner",
    allowed: ["name", "business", "plan", "date"], needs: ["date"], purpose: "plan", noticeKind: null, mutable: false,
  },
  "plan-ended": {
    key: "plan-ended", label: "Your plan has ended", when: "Once, after a business's monthly plan ran out without a new payment (G5).", audience: "The business owner",
    allowed: ["name", "business", "plan", "date"], needs: ["date"], purpose: "plan", noticeKind: null, mutable: false,
  },
  "resting-receiver": {
    key: "resting-receiver", label: "A wish for you rests soon", when: "3 days before a wish rests, to the receiver when the sender gave their email with a publish ask (G5).", audience: "The receiver of the wish",
    allowed: ["name", "from", "date", "link"], needs: ["date", "link"], purpose: "term-notice", noticeKind: null, mutable: false,
  },
  "team-date": {
    key: "team-date", label: "Add your words to a colleague's wish", when: "7 days before a person's birthday or work anniversary in a business's People, once for each date, to the people the business listed (G9).", audience: "The colleagues of the business: its owner and its logins",
    allowed: ["name", "for", "date", "business", "link"], needs: ["for", "link"], purpose: "date-reminder", noticeKind: null, mutable: false,
  },
  "team-approve": {
    key: "team-approve", label: "A date needs approving", when: "The day before a person's birthday or work anniversary in a business's People, once for each date, to the owner who approves (G9).", audience: "The business owner",
    allowed: ["name", "for", "date", "business", "link"], needs: ["for", "link"], purpose: "date-reminder", noticeKind: null, mutable: false,
  },
  erased: {
    key: "erased", label: "Your account is erased", when: "When a person erases their own account (the address is read before it is blanked).", audience: "The person who erased",
    allowed: [], needs: [], purpose: "support", noticeKind: null, mutable: false,
  },
  refund: {
    key: "refund", label: "Your refund", when: "When the provider confirms a refund (HW1).", audience: "The account that was refunded, or the link holder who paid",
    allowed: ["name", "amount", "reference"], needs: ["amount", "reference"], purpose: "receipt", noticeKind: null, mutable: false,
  },
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATES) as TemplateKey[];
/** The messages staff read and edit under /admin/messages (E-75, E-76). A support reply carries the words staff typed in the thread, so it is not one of them. */
export const LISTED_KEYS = TEMPLATE_KEYS.filter((k) => k !== "support" && k !== "code" && k !== "invite"); // MAIL1B: code and invite wording is fixed in code-email.ts, so staff do not edit it
export const MUTABLE_KEYS = TEMPLATE_KEYS.filter((k) => TEMPLATES[k].mutable);

export const isTemplateKey = (k: unknown): k is TemplateKey => typeof k === "string" && Object.prototype.hasOwnProperty.call(TEMPLATES, k);

/** The sign-in code's wording when no row exists yet (a database before its seed): a missing wording must never lock everyone out. Same words as the seed. */
export const CODE_WORDING_FALLBACK = {
  subject: "Firstwish sign-in code: {code}",
  body: "Your code is {code}. It works for 10 minutes. If you did not ask for it, you can leave this email.\n\nFirstwish",
} as const;

/** The staff invite's wording when no row exists yet (a database before its seed): an invited member must still get a code. Same words as the seed. */
export const INVITE_WORDING_FALLBACK = {
  subject: "You are invited to the Firstwish team",
  body: "Hi,\n\nYou are invited to the Firstwish team. Use this code to sign in: {code}. It works for 10 minutes.\n\nIf you did not expect this, you can leave this email.\n\nFirstwish",
} as const;

/** A support reply's wording when no row exists yet (a database before its seed): an answer must still go out. Same words as the seed. */
export const SUPPORT_WORDING_FALLBACK = {
  subject: "Re: {subject}",
  body: "{text}\n\nYou can answer this email to reach us again.\n\nFirstwish",
} as const;

/** A delivery gets 3 tries (the first counts), with these waits before try 2 and try 3 (declared, PROVISIONAL). */
export const DELIVERY_TRIES = 3;
export const RETRY_WAIT_MS: readonly number[] = [60_000, 5 * 60_000];

/** The hour a "resting soon" notice goes, in the wish's zone (PROVISIONAL: the owner has not named one). */
export const NOTICE_HOUR_LOCAL = 9;

const PLACEHOLDER = /\{([a-z][a-z0-9_]*)\}/g;

/** The placeholder names a text uses, in order, without repeats. */
export function placeholdersOf(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(PLACEHOLDER)) if (!out.includes(m[1])) out.push(m[1]);
  return out;
}

/** The names a text uses that have no value (missing, null or blank). */
export function missingValues(text: string, data: Record<string, unknown>): string[] {
  return placeholdersOf(text).filter((n) => {
    const v = data[n];
    return v === undefined || v === null || (typeof v === "string" && v.trim() === "") || (typeof v !== "string" && typeof v !== "number");
  });
}

/** Fills the placeholders. Call missingValues first: this throws on a hole rather than send one. */
export function fill(text: string, data: Record<string, unknown>): string {
  const miss = missingValues(text, data);
  if (miss.length) throw new MissingValueError(miss);
  return text.replace(PLACEHOLDER, (_m, n: string) => String(data[n]));
}

/** A value that goes into a subject: line breaks (and other line separators) become one space, so a subject is one line. */
export function oneLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029\u0085]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

/** Fills a subject: the values are made one-line first. */
export function fillSubject(text: string, data: Record<string, unknown>): string {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) clean[k] = typeof v === "string" ? oneLine(v) : v;
  return oneLine(fill(text, clean));
}

export class MissingValueError extends Error {
  constructor(readonly names: string[]) {
    super(`No value for ${names.join(", ")}.`);
  }
}

/** The owner's words that never appear in customer copy (R8). */
export const BANNED_WORDS = ["forever", "launch", "coming soon", "abroad", "diaspora", "sideways"] as const;
const EMOJI = new RegExp("[\\p{Extended_Pictographic}\\p{Regional_Indicator}]|\\u200d|\\ufe0f", "u");

/** What is wrong with a piece of customer wording under the owner's rules, or null. */
export function wordingProblem(text: string): string | null {
  if (EMOJI.test(text)) return "Leave out emoji.";
  const lower = text.toLowerCase();
  const hit = BANNED_WORDS.find((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(lower));
  return hit ? `Do not use the word "${hit}".` : null;
}

export const SUBJECT_MAX = 150;
export const BODY_MAX = 4000;
const TAG = /<\/?[a-zA-Z!][^>]*>?/;
const ZERO_WIDTH = /[\u200b-\u200f\u2060-\u2064\ufeff\u00ad\u202a-\u202e\u2066-\u2069]/;
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/;

/** Length, tags, zero-width and control characters in staff wording (emails are plain text). Null when fine. */
export function shapeProblem(text: string, max: number): string | null {
  if (text.length > max) return `Keep it to ${max} characters or fewer.`;
  if (TAG.test(text)) return "Plain text only: leave out tags.";
  if (ZERO_WIDTH.test(text) || CONTROL.test(text)) return "Leave out hidden and control characters.";
  return null;
}

/** Why edited wording is not allowed, as field messages (422), or null when it is fine. */
export function wordingProblems(key: TemplateKey, subject: string, body: string): Record<string, string> | null {
  const spec = TEMPLATES[key];
  const fields: Record<string, string> = {};
  const used = new Set([...placeholdersOf(subject), ...placeholdersOf(body)]);
  const unknown = [...used].filter((n) => !spec.allowed.includes(n));
  if (unknown.length) fields.body = `Cannot use ${unknown.map((n) => `{${n}}`).join(", ")} in this message.`;
  const dropped = spec.needs.filter((n) => !used.has(n));
  if (dropped.length) fields.body = `This message needs ${dropped.map((n) => `{${n}}`).join(", ")}.`;
  const sp = wordingProblem(subject);
  if (sp) fields.subject = sp;
  const bp = wordingProblem(body);
  if (bp) fields.body = bp;
  if (/[\r\n]/.test(subject)) fields.subject = "The subject is one line.";
  const sl = shapeProblem(subject, SUBJECT_MAX);
  if (sl) fields.subject = sl;
  const bl = shapeProblem(body, BODY_MAX);
  if (bl) fields.body = bl;
  return Object.keys(fields).length ? fields : null;
}

const EMAIL_LIKE = /[^\s<>"'(),;:]+@[^\s<>"'(),;:]+/g;
/** Any email address in a text becomes a masked one (no address is ever written to a log, an audit row or a reason). */
export function scrubEmails(text: string): string {
  return text.replace(EMAIL_LIKE, (m) => maskEmail(m));
}

/** Provider error text with addresses masked and any six-digit code (spaced or dashed too) removed. */
export function scrubReason(text: string): string {
  return scrubEmails(text).replace(/(?<![\d])\d{3}[ -]?\d{3}(?![\d])/g, "******");
}
