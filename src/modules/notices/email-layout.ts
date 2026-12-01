import { TEMPLATES, type TemplateKey } from "./catalog";

/**
 * ME1: the HTML part of every email. One shared layout around the staff-edited wording (the wording and subjects stay the catalog's and the
 * database's). Inline styles and tables only, 600 px wide at most, readable at 320 px. Every colour is set on the element that uses it, with a
 * light background of its own, so a mail app that darkens the message keeps the words readable. E2 (ME2): the one picture is the real Firstwish
 * lockup (the seal mark and the lowercase "firstwish" with a flame for the i's dot), a PNG the website serves at /email/lockup.png, with width,
 * height and alt text for mail apps that block images. Colours, type and shape follow the live site (styles/cinema.css and site.css: warm paper
 * ground, white cards with a hairline, 3 px corners, copper accent, Bebas Neue headline and button, Inter body).
 */
const C = { page: "#f5f2ec", card: "#ffffff", ink: "#111111", muted: "#5d5850", line: "#ddd6cb", line2: "#b8afa2", accent: "#c8693a", accentText: "#87510f", codeBg: "#f5f2ec" } as const;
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
  support: "A reply from Firstwish",
  reveal: "Your photos are ready",
  receipt: "Your receipt",
  refund: "Your refund",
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
  support: "You are getting this because you wrote to Firstwish support.",
  "concierge-delivered": "You are getting this because you placed a Concierge order.",
  reveal: "You are getting this because a business sent you your photos on Firstwish.",
  receipt: "You are getting this because you made a payment on Firstwish.",
  refund: "You are getting this because a payment of yours was refunded.",
};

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

function button(url: string): string {
  const u = escapeHtml(url);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px 0;"><tr><td bgcolor="${C.accent}" style="background-color:${C.accent};border-radius:3px;"><a href="${u}" style="display:inline-block;padding:15px 30px 12px 30px;font-family:${DISPLAY};font-size:22px;line-height:24px;letter-spacing:1.8px;font-weight:400;text-transform:uppercase;color:#ffffff;background-color:${C.accent};text-decoration:none;border-radius:3px;">Open it</a></td></tr></table>`;
}

function codeBlock(code: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px 0;"><tr><td class="fw-code" align="center" bgcolor="${C.codeBg}" style="background-color:${C.codeBg};border:1px solid ${C.line2};border-radius:3px;padding:18px 8px;font-family:${MONO};font-size:34px;line-height:40px;font-weight:700;letter-spacing:6px;color:${C.ink};">${escapeHtml(code)}</td></tr></table>`;
}

const P = `margin:0 0 16px 0;font-family:${SANS};font-size:16px;line-height:24px;color:${C.ink};`;

/** The filled wording as paragraphs: a blank line starts a new one, a single line break stays a break, a line that is only a link becomes a button. */
function bodyHtml(text: string, link: string | null): string {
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
      if (link && t === link) {
        flush();
        out.push(button(link));
        buttoned = true;
      } else buf.push(line);
    }
    flush();
  }
  if (link && !buttoned) out.push(button(link));
  return out.join("");
}

export interface EmailLayoutInput {
  template: TemplateKey;
  subject: string;
  /** The filled wording, as sent in the text part. */
  text: string;
  /** The values the wording was filled from (a code and a link are picked out of it). */
  data: Record<string, unknown>;
  /** PUBLIC_SITE_URL: the lockup picture is read from `${siteUrl}/email/lockup.png`. */
  siteUrl?: string;
}

const LOCKUP = { path: "/email/lockup.png", darkPath: "/email/lockup-dark.png", width: 168, height: 45 } as const;
const FALLBACK_SITE = "https://firstwish.moxnafrica.com";

/** The whole HTML document for one message. */
export function renderEmailHtml(input: EmailLayoutInput): string {
  const spec = TEMPLATES[input.template];
  const str = (v: unknown): string | null => (typeof v === "string" || typeof v === "number" ? String(v) : null);
  const code = spec?.allowed.includes("code") ? str(input.data.code) : null;
  const rawLink = str(input.data.link);
  const link = rawLink && /^https?:\/\//i.test(rawLink) ? rawLink : null;
  const stop = spec?.mutable ? " You can turn this message off in your notice settings in the app." : spec ? " This one always goes out, so it cannot be turned off." : "";
  const site = (input.siteUrl && /^https?:\/\//i.test(input.siteUrl) ? input.siteUrl : FALLBACK_SITE).replace(/\/+$/, "");
  const imgStyle = `border:0;outline:none;text-decoration:none;width:${LOCKUP.width}px;height:${LOCKUP.height}px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:30px;color:${C.ink};`;
  const lockup = `<img class="fw-lt" src="${escapeHtml(site + LOCKUP.path)}" width="${LOCKUP.width}" height="${LOCKUP.height}" alt="firstwish" style="display:block;${imgStyle}"><!--[if !mso]><!--><img class="fw-dk" src="${escapeHtml(site + LOCKUP.darkPath)}" width="${LOCKUP.width}" height="${LOCKUP.height}" alt="" style="display:none;max-height:0;overflow:hidden;${imgStyle}"><!--<![endif]-->`;
  const title = spec ? TITLES[input.template] : input.subject;
  const dark = `@media (prefers-color-scheme: dark){body,.fw-page{background-color:${DARK.page} !important}.fw-card{background-color:${DARK.card} !important;border-color:${DARK.line} !important}.fw-h,.fw-p{color:${DARK.ink} !important}.fw-muted{color:${DARK.muted} !important}.fw-code{background-color:${DARK.code} !important;border-color:${DARK.line} !important;color:${DARK.ink} !important}.fw-a{color:${DARK.link} !important}.fw-lt{display:none !important}.fw-dk{display:block !important;max-height:none !important;overflow:visible !important}}`;
  const why = (spec ? WHY[input.template] : "You are getting this because of your Firstwish account.") + stop;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><link href="${FONTS_URL}" rel="stylesheet"><style>${dark}</style><title>${escapeHtml(input.subject)}</title></head>
<body style="margin:0;padding:0;background-color:${C.page};">
<table role="presentation" class="fw-page" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background-color:${C.page};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<tr><td class="fw-card" bgcolor="${C.page}" style="background-color:${C.page};border:1px solid ${C.line};border-bottom:0;border-radius:3px 3px 0 0;padding:16px 24px 12px 24px;"><a href="${escapeHtml(site)}" style="text-decoration:none;color:${C.ink};">${lockup}</a></td></tr>
<tr><td class="fw-card" bgcolor="${C.card}" style="background-color:${C.card};border:1px solid ${C.line};border-top:1px solid ${C.line};border-radius:0 0 3px 3px;padding:26px 24px 14px 24px;">
<h1 class="fw-h" style="margin:0 0 18px 0;font-family:${DISPLAY};font-size:38px;line-height:38px;letter-spacing:1px;font-weight:400;text-transform:uppercase;color:${C.ink};">${escapeHtml(title)}</h1>
${code ? codeBlock(code) : ""}${bodyHtml(input.text, link)}
</td></tr>
<tr><td class="fw-muted" style="padding:18px 4px 0 4px;font-family:${SANS};font-size:12.5px;line-height:19px;color:${C.muted};">${escapeHtml(why)}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
