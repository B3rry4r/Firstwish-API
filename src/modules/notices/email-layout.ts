import { TEMPLATES, type TemplateKey } from "./catalog";
import { CODE_TEXT_TAIL, isCodeKey } from "./code-email";

/**
 * ME1: the HTML part of every email. One shared layout around the staff-edited wording (the wording and subjects stay the catalog's and the
 * database's). Inline styles and tables only, 600 px wide at most, readable at 320 px. Every colour is set on the element that uses it, with a
 * light background of its own, so a mail app that darkens the message keeps the words readable. E2 (ME2): the one picture is the real Firstwish
 * lockup (the seal mark and the lowercase "firstwish" with a flame for the i's dot), a PNG the website serves at /email/lockup.png, with width,
 * height and alt text for mail apps that block images. Colours, type and shape follow the live site (styles/cinema.css and site.css: warm paper
 * ground, white cards with a hairline, 3 px corners, copper accent, Bebas Neue headline and button, Inter body).
 */
const C = { page: "#f5f2ec", card: "#ffffff", ink: "#111111", muted: "#5d5850", line: "#ddd6cb", line2: "#b8afa2", accent: "#c8693a", accentFill: "#ad5830", accentText: "#87510f", codeBg: "#f5f2ec" } as const;
const SANS = "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const DISPLAY = "'Bebas Neue','Oswald',Impact,'Helvetica Neue Condensed','Arial Narrow',sans-serif";
const FONTS_URL = "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;600&display=swap";
const DARK = { page: "#000000", card: "#111111", ink: "#f5f5f5", muted: "#a8a39a", line: "#2e2e2e", code: "#1c1c1c", link: "#e9a27c" } as const;

/** E2: a short title for the headline of each email: what the email is, never the subject (a subject can carry data such as the code). */
const TITLES: Record<TemplateKey, string> = {
  sealed: "Your wish is sealed",
  opens: "Your wish opens today",
  opened: "Your wish was opened",
  resting: "A wish is close to resting",
  code: "Your sign-in code",
  "concierge-delivered": "Your order is delivered",
  invite: "Join the Firstwish team",
  "login-invite": "You have a new login",
  "logins-over": "More logins than your plan",
  "bank-changed": "Your payout bank changed",
  "payout-sent": "Your payout was sent",
  support: "A reply from Firstwish",
  reveal: "Your photos are ready",
  receipt: "Your receipt",
  refund: "Your refund",
  "receiver-notice": "Your wish is on Now Showing",
  "receiver-refused": "The receiver said no",
  decision: "A decision on a wish",
  "hidden-claim": "Your wish was hidden",
  relisted: "Your wish is back",
  "gather-nudge": "Your part of a wish",
  "gather-opened": "The wish was opened",
  erased: "Your account is erased",
  "date-reminder": "A day is coming",
  anniversary: "A wish has an anniversary",
  "pass-ends-soon": "Your Pass ends soon",
  "pass-ended": "Your Pass has ended",
  "plan-renewal": "Your plan runs out soon",
  "plan-ended": "Your plan has ended",
  "resting-receiver": "A wish for you rests soon",
  "team-date": "Add your words to a wish",
  "team-approve": "A date needs approving",
};
const MONO = "'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace";

/** Text made safe for HTML text and attribute values. */
export function escapeHtml(v: unknown): string {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** Why this message was sent, in plain words, for the footer. */
const WHY: Record<TemplateKey, string> = {
  sealed: "You are getting this because you sealed a wish on Firstwish.",
  opens: "You are getting this because a wish you sealed opens today.",
  opened: "You are getting this because someone opened a wish you sent.",
  resting: "You are getting this because a wish you made is close to resting.",
  code: "You are getting this because someone asked for a sign-in code for this email address.",
  invite: "You are getting this because someone on the Firstwish team invited you.",
  "login-invite": "You are getting this because a business added this email address as a login.",
  "logins-over": "You are getting this because you own a business on Firstwish.",
  "bank-changed": "You are getting this because the payout bank account on your Firstwish account changed.",
  "payout-sent": "You are getting this because a payout from your Firstwish account was sent.",
  support: "You are getting this because you wrote to Firstwish support.",
  "concierge-delivered": "You are getting this because you placed a Concierge order.",
  reveal: "You are getting this because a business sent you your photos on Firstwish.",
  receipt: "You are getting this because you made a payment on Firstwish.",
  refund: "You are getting this because a payment of yours was refunded.",
  "receiver-notice": "You are getting this because someone made a wish for you and asked to show it on Firstwish.",
  decision: "You are getting this because of a decision about a wish on Firstwish that you made or asked about.",
  "receiver-refused": "You are getting this because the receiver of a wish you made chose to take it down.",
  "hidden-claim": "You are getting this because a wish you made was hidden from Now Showing.",
  relisted: "You are getting this because a wish you made is back on Now Showing.",
  "gather-nudge": "You are getting this because a friend named you as someone who can add to their wish.",
  "gather-opened": "You are getting this because you asked to be told when the wish was opened.",
  erased: "You are getting this because the Firstwish account for this address was erased.",
  "date-reminder": "You are getting this because you hold a Pass and keep this date in People and dates.",
  anniversary: "You are getting this because a wish you made is resting.",
  "pass-ends-soon": "You are getting this because you hold a Firstwish Pass.",
  "pass-ended": "You are getting this because you held a Firstwish Pass.",
  "plan-renewal": "You are getting this because you own a business on Firstwish.",
  "plan-ended": "You are getting this because you own a business on Firstwish.",
  "resting-receiver": "You are getting this because someone made a wish for you and gave this email address.",
  "team-date": "You are getting this because you are on the team of a business on Firstwish.",
  "team-approve": "You are getting this because you own a business on Firstwish.",
};

/** YOU-E2: where "notice settings" in a footer lands: the screen that lists the messages a person can turn off. */
export const NOTICE_SETTINGS_PATH = "/app/notices";

/** The footer line, with the words "notice settings" a link to the settings screen (the address is not printed). */
function footerHtml(why: string, href: string): string {
  const words = "notice settings";
  const i = why.indexOf(words);
  if (i < 0) return escapeHtml(why);
  return `${escapeHtml(why.slice(0, i))}<a class="fw-a" href="${escapeHtml(href)}" style="color:${C.accentText};text-decoration:underline;">${words}</a>${escapeHtml(why.slice(i + words.length))}`;
}

/** The "why you got this" line as the footer shows it (also the last line of a code email's text part). */
export function whyLine(t: TemplateKey): string {
  const spec = TEMPLATES[t];
  return WHY[t] + (spec.mutable ? " You can turn this message off in your notice settings." : " This one always goes out, so it cannot be turned off.");
}

const URL_RE = /https?:\/\/[^\s<>"']+/g;

function linkify(raw: string): string {
  let out = "";
  let last = 0;
  for (const m of raw.matchAll(URL_RE)) {
    const url = m[0].replace(/[.,;:!?)]+$/, "");
    const at = m.index ?? 0;
    out += escapeHtml(raw.slice(last, at));
    out += `<a class="fw-a" href="${escapeHtml(url)}" style="color:${C.accentText};text-decoration:underline;word-break:break-all;">${escapeHtml(url)}</a>`;
    last = at + url.length;
  }
  return out + escapeHtml(raw.slice(last));
}

function button(url: string, label: string, fallback = true): string {
  const u = escapeHtml(url);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="width:100%;margin:8px 0 12px 0;"><tr><td align="center" bgcolor="${C.accentFill}" style="background-color:${C.accentFill};border-radius:3px;"><a href="${u}" style="display:block;padding:17px 20px 14px 20px;font-family:${DISPLAY};font-size:24px;line-height:26px;letter-spacing:2px;font-weight:400;text-transform:uppercase;color:#ffffff;background-color:${C.accentFill};text-decoration:none;border-radius:3px;">${escapeHtml(label)}</a></td></tr></table>${fallback ? `<p class="fw-muted" style="margin:0 0 22px 0;font-family:${SANS};font-size:13px;line-height:20px;color:${C.muted};">If the button does not work, copy this link into your browser:<br>${linkify(url)}</p>` : ""}`;
}

function codeBlock(code: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px 0;"><tr><td class="fw-code" align="center" bgcolor="${C.codeBg}" style="background-color:${C.codeBg};border:1px solid ${C.line2};border-radius:3px;padding:18px 8px;font-family:${MONO};font-size:34px;line-height:40px;font-weight:700;letter-spacing:6px;color:${C.ink};">${escapeHtml(code)}</td></tr></table>`;
}

const a2 = (href: string, text: string) => `<a class="fw-a" href="${escapeHtml(href)}" style="color:${C.accentText};text-decoration:underline;">${escapeHtml(text)}</a>`;
const P = `margin:0 0 16px 0;font-family:${SANS};font-size:16px;line-height:24px;color:${C.ink};`;

/** The filled wording as paragraphs: a blank line starts a new one, a single line break stays a break, a line that is only a link becomes a button. */
function bodyHtml(text: string, link: string | null, label: string, extra: Map<string, { label: string; button: boolean }> = new Map()): string {
  const out: string[] = [];
  let buttoned = false;
  for (const para of text.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/)) {
    let buf: string[] = [];
    const flush = () => {
      if (buf.length) out.push(`<p class="fw-p" style="${P}">${buf.map(linkify).join("<br>")}</p>`);
      buf = [];
    };
    for (const line of para.split("\n")) {
      const t = line.trim();
      const more = extra.get(t);
      if (more) {
        flush();
        out.push(more.button ? button(t, more.label, false) : `<p class="fw-p" style="${P}">${a2(t, more.label)}</p>`);
        if (t === link) buttoned = true;
      } else if (link && t === link) {
        flush();
        out.push(button(link, label));
        buttoned = true;
      } else buf.push(line);
    }
    flush();
  }
  if (link && !buttoned) out.push(button(link, label));
  return out.join("");
}


export interface EmailLayoutInput {
  template: TemplateKey;
  subject: string;
  /** The filled wording, as sent in the text part. */
  text: string;
  /** The values the wording was filled from (a code and a link are picked out of it). */
  data: Record<string, unknown>;
  /** PUBLIC_SITE_URL: the lockup, mark and hero pictures are read from `${siteUrl}/email/`, the footer links go to its pages. */
  siteUrl?: string;
}

const LOCKUP = { path: "/email/lockup.png", darkPath: "/email/lockup-dark.png", width: 168, height: 45 } as const;
const FALLBACK_SITE = "https://firstwish.moxnafrica.com";

/** E3: the line under each headline, in the brand's voice (layout copy, like the titles; the wording of the message stays the catalog's). */
const HERO_LINES: Partial<Record<TemplateKey, string>> = {
  sealed: "Locked in, safe, and waiting for its day.",
  opens: "Sealed for exactly this moment.",
  opened: "The moment you made it for.",
  resting: "Nothing is lost yet.",
  code: "One step, and you are in.",
  invite: "Your place on the team is ready.",
  "login-invite": "A business has made room for you.",
  "logins-over": "A quick look at who has a login.",
  "bank-changed": "A change to your payouts, for your records.",
  "payout-sent": "Your payout is on its way to your bank.",
  support: "We read what you wrote. Here is our answer.",
  reveal: "Made with you in mind.",
  receipt: "Keep this for your records.",
  refund: "Nothing more for you to do.",
  "receiver-notice": "It stays yours to decide.",
  "receiver-refused": "It was taken off Now Showing at once.",
  decision: "Here is what was decided and what you can do.",
  "hidden-claim": "Nothing is lost. The team will look.",
  relisted: "Nothing more for you to do.",
  "gather-nudge": "It takes a minute, and you need no account.",
  "gather-opened": "Nothing more for you to do.",
  erased: "Nothing more for you to do.",
  "date-reminder": "A little time to make it count.",
  anniversary: "It is still here, and it can wake.",
  "pass-ends-soon": "Your wishes and keeps stay yours.",
  "pass-ended": "Everything you made stays yours.",
  "plan-renewal": "Pay for the next month to keep it going.",
  "plan-ended": "Your wishes stay yours.",
  "resting-receiver": "It can wake, and you can have it as a video file.",
  "team-date": "A few words from you will play in it.",
  "team-approve": "Approve it and the wish is made.",
};

/** E3: the words on the main button. */
const BUTTONS: Partial<Record<TemplateKey, string>> = { receipt: "Open Firstwish", "date-reminder": "Start the wish", anniversary: "Wake the wish", "resting-receiver": "See the wish", "team-date": "Add your words", "team-approve": "Approve the date", opens: "See the wish", resting: "Keep the wish", reveal: "See your photos", "receiver-notice": "Keep it showing", "hidden-claim": "This is a mistake", "gather-nudge": "Add yours",
  "login-invite": "Sign in", "pass-ends-soon": "Keep your Pass", "pass-ended": "Get a Pass", "plan-renewal": "Pay in the app", "plan-ended": "Pay in the app", "bank-changed": "Check your bank", "logins-over": "Open Logins", "concierge-delivered": "See your order", opened: "See your wish" };

/** FB08 (E4): where the main button goes when the notice carries no link of its own: the app screen the words send the reader to. */
const APP_PATH: Partial<Record<TemplateKey, string>> = {
  receipt: "/app", "login-invite": "/sign-in", "pass-ends-soon": "/app/pass", "pass-ended": "/app/pass", "plan-renewal": "/app/pro/plan", "plan-ended": "/app/pro/plan",
  "bank-changed": "/app/pro", "logins-over": "/app/pro", "concierge-delivered": "/app/concierge", opened: "/app/wishes",
};

/** FB08 (E5): a message whose wording holds more than one link names each: a main button, a second button, or a quiet link (the address is never printed). */
const LINKS: Partial<Record<TemplateKey, Record<string, { label: string; button: boolean }>>> = {
  "receiver-notice": { link: { label: "Keep it showing", button: true }, take_down_link: { label: "Take it down", button: true }, wish_link: { label: "Open the wish", button: false } },
};

/** The templates that carry a picture, made from the site's own imagery (web: public/email/hero-<key>.png, 1200 x 440 shown at 600 x 220). */
const HERO_KEYS: readonly TemplateKey[] = ["sealed", "opens", "opened", "reveal"];
/** FB08 (E3): the wish-moment mails keep the picture and the row of site links; every other mail is quiet (no picture, no marketing links). */
const NAV_KEYS: readonly TemplateKey[] = HERO_KEYS;
const HERO = { width: 600, height: 220 } as const;

/** The site's own money form (lib/api.ts formatKobo): "NGN 12,500" or "NGN 12,500.00" is written "₦12,500"; a fraction of a naira stays ("₦1,500.50"). */
export function siteMoney(v: string): string {
  return v.replace(/\bNGN\s?(\d{1,3}(?:,\d{3})*|\d+)(?:\.(\d{2}))?/g, (_m, n: string, k?: string) => `₦${n}${k && k !== "00" ? `.${k}` : ""}`);
}

/** E3: the inbox preview line, from the notice's own data. */
function preheader(t: TemplateKey, d: (k: string) => string | null): string {
  const v = (k: string, fallback: string) => d(k) ?? fallback;
  switch (t) {
    case "sealed": return `Your wish for ${v("for", "them")} is sealed${d("date") ? `. It opens on ${d("date")}.` : "."}`;
    case "opens": return `Today is the day. Here is the link to ${v("for", "your")} wish.`;
    case "opened": return `${v("for", "Someone")} just opened your wish.`;
    case "resting": return `The wish for ${v("for", "them")} rests${d("date") ? ` on ${d("date")}` : " soon"}. Pick a keep to leave it live.`;
    case "code": return "Your sign-in code. It works for 10 minutes.";
    case "invite": return "You are invited to the Firstwish team. Your sign-in code works for 10 minutes.";
    case "login-invite": return `${v("business", "A business")} has added you as a login on Firstwish.`;
    case "logins-over": return `${v("business", "Your business")} has more logins than its plan. Nobody is removed.`;
    case "payout-sent": return `Your ${v("month", "monthly")} payout${d("amount") ? ` of ${siteMoney(d("amount") as string)}` : ""} was sent to your bank.`;
    case "bank-changed": return `Payouts now go to the account ending ${v("last4", "on file")}.`;
    case "support": return "Our reply to your message.";
    case "concierge-delivered": return `Your Concierge order is ready: ${v("count", "your items")} made for you.`;
    case "reveal": return `${v("business", "A business")} has sent you your photos.`;
    case "receipt": return `We received your payment${d("amount") ? ` of ${siteMoney(d("amount") as string)}` : ""}.`;
    case "receiver-notice": return `${v("from", "Someone")} made a wish for you. You choose if it stays on Now Showing.`;
    case "hidden-claim": return `The wish for ${v("for", "them")} was hidden from Now Showing.`;
    case "gather-nudge": return `${v("from", "A friend")} is waiting for your part of a wish for ${v("for", "someone")}.`;
    case "erased": return "Your account, wishes and dates are removed.";
    case "gather-opened": return `${v("for", "Someone")} just opened the wish ${v("from", "a friend")} made.`;
    case "relisted": return `The wish for ${v("for", "them")} is on Now Showing again.`;
    case "decision": return v("subject", "A decision on a wish");
    case "receiver-refused": return `The wish for ${v("for", "them")} is no longer shown.`;
    case "date-reminder": return `${v("for", "Someone")}'s ${v("what", "day")} is in ${v("days", "a few days")}.`;
    case "anniversary": return `The wish for ${v("for", "them")} has an anniversary. It can wake.`;
    case "pass-ends-soon": return `Your Pass ends on ${v("date", "soon")}.`;
    case "pass-ended": return `Your Pass ended on ${v("date", "recently")}.`;
    case "plan-renewal": return `Your plan runs out on ${v("date", "soon")}.`;
    case "plan-ended": return `Your plan ended on ${v("date", "recently")}.`;
    case "resting-receiver": return `The wish for you rests on ${v("date", "soon")}.`;
    case "team-date": return `${v("for", "A colleague")}'s day is on ${v("date", "its way")}. Add a few words to their wish.`;
    case "team-approve": return `${v("for", "A colleague")}'s day is tomorrow. Approve it to make their wish.`;
    case "refund": return `Your refund${d("amount") ? ` of ${siteMoney(d("amount") as string)}` : ""} is on its way back.`;
  }
}

/** E3: the facts of a notice, from its own data only; a fact with no value is left out. */
function facts(t: TemplateKey, d: (k: string) => string | null, body: string): [string, string][] {
  const rows: [string, string | null][] = (() => {
    switch (t) {
      case "sealed": return [["For", d("for")], ["Opens on", d("date")]];
      case "opens": return [["For", d("for")], ["Opens", "Today"]];
      case "opened": return [["Opened by", d("for")]];
      case "resting": return [["For", d("for")], ["Rests on", d("date")]];
      case "code": return [["Works for", "10 minutes"]];
      case "invite": return [["Works for", "10 minutes"]];
      case "login-invite": return [["Business", d("business")]];
      case "logins-over": return [["Business", d("business")], ["Logins on your plan", d("allowed")], ["Logins in use", d("used")]];
      case "payout-sent": return [["Month", d("month")], ["Amount", d("amount")], ["Bank", d("bank")], ["Account ending", d("last4")]];
      case "bank-changed": return [["Bank", d("bank")], ["Account ending", d("last4")]];
      case "support": return [["About", d("subject")]];
      case "concierge-delivered": return [["Made for you", d("count")]];
      case "reveal": return [["From", d("business")]];
      case "receipt": return [["Wish", d("wish")], ["Paid for", d("items")], ["Reference", d("reference")], ["Date", d("when")], ["Paid with", d("method")], ["Valid until", d("until")]];
      case "refund": return [["Reference", d("reference")], ["Date", d("when")]];
      case "date-reminder": return [["For", d("for")], ["Day", d("date")]];
      case "anniversary": return [["For", d("for")]];
      case "pass-ends-soon": case "pass-ended": return [["Pass ends", d("date")]];
      case "plan-renewal": case "plan-ended": return [["Business", d("business")], ["Runs to", d("date")]];
      case "resting-receiver": return [["From", d("from")], ["Rests on", d("date")]];
      case "team-date": case "team-approve": return [["For", d("for")], ["Day", d("date")]];
      case "receiver-notice": return [["From", d("from")]];
      case "receiver-refused": return [["For", d("for")]];
      case "decision": return [];
      case "hidden-claim": return [["For", d("for")]];
      case "relisted": return [["For", d("for")]];
      case "gather-nudge": return [["From", d("from")], ["For", d("for")]];
      case "gather-opened": return [["From", d("from")], ["For", d("for")]];
      case "erased": return [];
    }
  })();
  const said = (v: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\p{N}])`, "iu").test(body);
  // A receipt and a refund state every fact in their table, even when the letter mentions it.
  const keep = t === "receipt" || t === "refund";
  return rows.filter((r): r is [string, string] => !!r[1] && (keep || !said(r[1]))).map(([k, v]) => [k, siteMoney(v)]);
}

/** FB05: the receipt's facts as lines of the text part (the same facts as the table, each once), written here and not in the wording. */
export function receiptTextLines(d: Record<string, unknown>): string {
  const v = (k: string) => (typeof d[k] === "string" && (d[k]).trim() ? (d[k]).trim() : null);
  const rows: [string, string | null][] = [["Wish", v("wish")], ["Date", v("when")], ["Paid with", v("method")], ["Valid until", v("until")], ["Open in the app", v("link")]];
  return rows.filter((r): r is [string, string] => !!r[1]).map(([k, x]) => `${k}: ${x}`).join("\n");
}

/** The total line that closes a receipt or a refund table, from the notice's amount. */
function totalRow(t: TemplateKey, d: (k: string) => string | null): [string, string] | null {
  const a = d("amount");
  return a && (t === "receipt" || t === "refund") ? [t === "receipt" ? "Total paid" : "Total refunded", siteMoney(a)] : null;
}

/** A receipt's table already states the items and the reference, so the letter drops the paragraphs that only repeat them (the text part keeps them). */
function withoutRepeats(text: string, said: (string | null)[]): string {
  const seen = said.flatMap((v) => (v ? v.split("\n").map((x) => x.trim()) : [])).filter(Boolean);
  const repeats = (l: string) => seen.includes(l.trim()) || /^Reference:/i.test(l.trim());
  return text.replace(/\r\n?/g, "\n").split(/\n{2,}/).filter((para) => !para.split("\n").every(repeats)).join("\n\n");
}

function detailsBlock(rows: [string, string][], total: [string, string] | null = null): string {
  if (!rows.length && !total) return "";
  const tr = [...rows.map(([k, v]) => [k, v, false] as const), ...(total ? [[total[0], total[1], true] as const] : [])]
    .map(
      ([k, v, big], i) =>
        `<tr><td class="fw-muted" valign="top" style="padding:11px 12px 11px 16px;${i ? `border-top:1px solid ${C.line};` : ""}font-family:${SANS};${big ? `border-top:2px solid ${C.line2};` : ""}font-size:11px;line-height:18px;letter-spacing:1.4px;text-transform:uppercase;color:${C.muted};width:38%;">${escapeHtml(k)}</td><td class="fw-p" valign="top" style="padding:11px 16px 11px 0;${i ? `border-top:1px solid ${C.line};` : ""}font-family:${SANS};${big ? `border-top:2px solid ${C.line2};font-size:18px;line-height:24px;` : "font-size:15px;line-height:20px;"}font-weight:600;color:${C.ink};word-break:break-word;">${escapeHtml(v).replace(/\r?\n/g, "<br>")}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" class="fw-det" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="${C.codeBg}" style="width:100%;margin:6px 0 22px 0;background-color:${C.codeBg};border:1px solid ${C.line};border-radius:3px;">${tr}</table>`;
}

/** The whole HTML document for one message. */
export function renderEmailHtml(input: EmailLayoutInput): string {
  // MAIL1B: a code or invite email keeps this branded look, in a quieter form (see code-email.ts): no hero picture, no row of site links,
  // a preheader that states the code. Everything else (lockup swap, tagline, mark) is as before.
  const lean = isCodeKey(input.template);
  // FB06 (E9): a take-down code is not a sign-in code, so its title, footer and preheader say so
  const takedownCode = input.template === "code" && input.data.audience === "takedown";
  // G5: a receipt is a record of a payment: no promo hero picture and no row of site links (the lockup, headline, details and footer stay).
  const quiet = lean || !NAV_KEYS.includes(input.template);
  const spec = TEMPLATES[input.template];
  const str = (v: unknown): string | null => (typeof v === "string" || typeof v === "number" ? String(v).trim() || null : null);
  const d = (k: string) => str(input.data[k]);
  const code = spec?.allowed.includes("code") ? d("code") : null;
  const rawLink = d("link") ?? (spec && APP_PATH[input.template] ? `${(input.siteUrl && /^https?:\/\//i.test(input.siteUrl) ? input.siteUrl : FALLBACK_SITE).replace(/\/+$/, "")}${APP_PATH[input.template]}` : null);
  const link = rawLink && /^https?:\/\//i.test(rawLink) ? rawLink : null;
  const named = new Map<string, { label: string; button: boolean }>();
  for (const [k, v] of Object.entries(LINKS[input.template] ?? {})) { const u = d(k); if (u && /^https?:\/\//i.test(u)) named.set(u, v); }
  const stop = spec?.mutable ? " You can turn this message off in your notice settings." : spec ? " This one always goes out, so it cannot be turned off." : "";
  const site = (input.siteUrl && /^https?:\/\//i.test(input.siteUrl) ? input.siteUrl : FALLBACK_SITE).replace(/\/+$/, "");
  const imgStyle = `border:0;outline:none;text-decoration:none;width:${LOCKUP.width}px;height:${LOCKUP.height}px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:30px;color:${C.ink};`;
  const lockup = `<img class="fw-lt" src="${escapeHtml(site + LOCKUP.path)}" width="${LOCKUP.width}" height="${LOCKUP.height}" alt="firstwish" style="display:block;${imgStyle}"><!--[if !mso]><!--><img class="fw-dk" src="${escapeHtml(site + LOCKUP.darkPath)}" width="${LOCKUP.width}" height="${LOCKUP.height}" alt="" style="display:none;max-height:0;overflow:hidden;${imgStyle}"><!--<![endif]-->`;
  const title = takedownCode ? "Your take-down code" : spec && input.template !== "decision" ? TITLES[input.template] : input.subject;
  const heroLine = takedownCode ? (input.data.showing === "yes" ? "One step, and the wish comes off Now Showing." : "One step, and the team looks at your ask.") : spec ? (HERO_LINES[input.template] ?? "") : "";
  const label = BUTTONS[input.template] ?? "Open it";
  const hero = spec && !quiet && HERO_KEYS.includes(input.template)
    ? `<tr><td class="fw-card" bgcolor="${C.card}" style="background-color:${C.card};border-left:1px solid ${C.line};border-right:1px solid ${C.line};padding:0;line-height:0;font-size:0;"><img src="${escapeHtml(`${site}/email/hero-${input.template}.png`)}" width="${HERO.width}" height="${HERO.height}" alt="A portrait from a Firstwish wish" style="display:block;border:0;width:100%;max-width:${HERO.width}px;height:auto;"></td></tr>`
    : "";
  const dark = `@media (prefers-color-scheme: dark){body,.fw-page{background-color:${DARK.page} !important}.fw-card{background-color:${DARK.card} !important;border-color:${DARK.line} !important}.fw-h,.fw-p{color:${DARK.ink} !important}.fw-muted{color:${DARK.muted} !important}.fw-code,.fw-det{background-color:${DARK.code} !important;border-color:${DARK.line} !important;color:${DARK.ink} !important}.fw-a{color:${DARK.link} !important}.fw-lt{display:none !important}.fw-dk{display:block !important;max-height:none !important;overflow:visible !important}}@media only screen and (max-width:420px){.fw-h{font-size:34px !important;line-height:34px !important}.fw-pad{padding-left:18px !important;padding-right:18px !important}}`;
  const why = (takedownCode ? "You are getting this because someone asked to take a wish down on Firstwish and gave this email address." : spec ? WHY[input.template] : "You are getting this because of your Firstwish account.") + stop;
  const pre = lean ? (takedownCode ? `Your take-down code is ${code ?? ""}` : code ? `Your sign-in code is ${code}` : "Your sign-in code") : spec ? preheader(input.template, d) : input.subject;
  const bodyText = lean ? input.text.split(CODE_TEXT_TAIL)[0] : input.template === "receipt" ? withoutRepeats(input.text, [d("items"), d("reference")]) : input.text;
  const a = (href: string, text: string) => `<a class="fw-a" href="${escapeHtml(href)}" style="color:${C.accentText};text-decoration:underline;">${escapeHtml(text)}</a>`;
  const nav = [["Home", "/"], ["How it works", "/how"], ["Privacy", "/privacy"], ["Terms", "/terms"]].map(([t, p]) => a(site + p, t)).join(`<span class="fw-muted" style="color:${C.line2};">&nbsp;&nbsp;|&nbsp;&nbsp;</span>`);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><link href="${FONTS_URL}" rel="stylesheet"><style>${dark}</style><title>${escapeHtml(input.subject)}</title></head>
<body style="margin:0;padding:0;background-color:${C.page};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:${C.page};">${escapeHtml(pre)}${"&nbsp;&zwnj;".repeat(40)}</div>
<table role="presentation" class="fw-page" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background-color:${C.page};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<tr><td class="fw-card fw-pad" bgcolor="${C.page}" style="background-color:${C.page};border:1px solid ${C.line};border-bottom:3px solid ${C.accent};border-radius:3px 3px 0 0;padding:18px 24px 14px 24px;"><a href="${escapeHtml(site)}" style="text-decoration:none;color:${C.ink};">${lockup}</a></td></tr>
${hero}<tr><td class="fw-card fw-pad" bgcolor="${C.card}" style="background-color:${C.card};border:1px solid ${C.line};border-top:0;border-radius:0 0 3px 3px;padding:30px 24px 18px 24px;">
<h1 class="fw-h" style="margin:0 0 8px 0;font-family:${DISPLAY};font-size:44px;line-height:42px;letter-spacing:1px;font-weight:400;text-transform:uppercase;color:${C.ink};">${escapeHtml(title)}</h1>
${heroLine ? `<p class="fw-muted" style="margin:0 0 24px 0;font-family:${SANS};font-size:17px;line-height:26px;color:${C.muted};">${escapeHtml(heroLine)}</p>` : ""}${code ? codeBlock(code) : ""}${bodyHtml(bodyText, link, label, named)}${detailsBlock(spec ? facts(input.template, d, input.text) : [], spec ? totalRow(input.template, d) : null)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-top:1px solid ${C.line};"><tr><td class="fw-muted" style="padding:16px 0 4px 0;font-family:${SANS};font-size:14px;line-height:22px;color:${C.muted};">Need help? Write to us on our ${a(site + "/contact", "contact page")} and we will answer.</td></tr></table>
</td></tr>
<tr><td align="center" class="fw-muted" style="padding:26px 8px 0 8px;font-family:${SANS};font-size:12.5px;line-height:20px;color:${C.muted};">
<a href="${escapeHtml(site)}" style="text-decoration:none;"><img src="${escapeHtml(site + "/email/mark.png")}" width="32" height="32" alt="firstwish" style="display:inline-block;border:0;width:32px;height:32px;"></a><br>
${quiet ? `<span style="display:block;height:10px;line-height:10px;font-size:1px;">&nbsp;</span>` : `<span style="display:block;padding:10px 0 12px 0;font-size:13px;line-height:22px;">${nav}</span>`}
${footerHtml(why, `${site}${NOTICE_SETTINGS_PATH}`)}
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
