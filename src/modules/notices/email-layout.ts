import { TEMPLATES, type TemplateKey } from "./catalog";

/**
 * ME1: the HTML part of every email. One shared layout around the staff-edited wording (the wording and subjects stay the catalog's and the
 * database's). Inline styles and tables only, 600 px wide at most, readable at 320 px. Every colour is set on the element that uses it, with a
 * light background of its own, so a mail app that darkens the message keeps the words readable. No remote image: the wordmark is text.
 * Colours and fonts follow the web app (styles/site.css: copper accent, light paper, Bebas Neue first).
 */
const C = { page: "#f5f2ec", card: "#ffffff", ink: "#111111", muted: "#5d5850", line: "#ddd6cb", accent: "#c8693a", accentText: "#87510f", codeBg: "#f5f2ec" } as const;
const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const DISPLAY = "'Bebas Neue','Oswald',Impact,'Arial Narrow',Arial,sans-serif";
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
    out += `<a href="${escapeHtml(url)}" style="color:${C.accentText};text-decoration:underline;word-break:break-all;">${escapeHtml(url)}</a>`;
    last = at + url.length;
  }
  return out + escapeHtml(raw.slice(last));
}

function button(url: string): string {
  const u = escapeHtml(url);
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px 0;"><tr><td bgcolor="${C.accent}" style="background-color:${C.accent};border-radius:8px;"><a href="${u}" style="display:inline-block;padding:14px 26px;font-family:${SANS};font-size:16px;line-height:20px;font-weight:700;color:#ffffff;background-color:${C.accent};text-decoration:none;border-radius:8px;">Open it</a></td></tr></table>`;
}

function codeBlock(code: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 20px 0;"><tr><td align="center" bgcolor="${C.codeBg}" style="background-color:${C.codeBg};border:1px solid ${C.line};border-radius:10px;padding:18px 8px;font-family:${MONO};font-size:34px;line-height:40px;font-weight:700;letter-spacing:6px;color:${C.ink};">${escapeHtml(code)}</td></tr></table>`;
}

const P = `margin:0 0 16px 0;font-family:${SANS};font-size:16px;line-height:24px;color:${C.ink};`;

/** The filled wording as paragraphs: a blank line starts a new one, a single line break stays a break, a line that is only a link becomes a button. */
function bodyHtml(text: string, link: string | null): string {
  const out: string[] = [];
  let buttoned = false;
  for (const para of text.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/)) {
    let buf: string[] = [];
    const flush = () => {
      if (buf.length) out.push(`<p style="${P}">${buf.map(linkify).join("<br>")}</p>`);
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
}

/** The whole HTML document for one message. */
export function renderEmailHtml(input: EmailLayoutInput): string {
  const spec = TEMPLATES[input.template];
  const str = (v: unknown): string | null => (typeof v === "string" || typeof v === "number" ? String(v) : null);
  const code = spec?.allowed.includes("code") ? str(input.data.code) : null;
  const rawLink = str(input.data.link);
  const link = rawLink && /^https?:\/\//i.test(rawLink) ? rawLink : null;
  const stop = spec?.mutable ? " You can turn this message off in your notice settings in the app." : spec ? " This one always goes out, so it cannot be turned off." : "";
  const why = (spec ? WHY[input.template] : "You are getting this because of your Firstwish account.") + stop;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${escapeHtml(input.subject)}</title></head>
<body style="margin:0;padding:0;background-color:${C.page};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.page}" style="background-color:${C.page};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
<tr><td style="padding:0 4px 16px 4px;font-family:${DISPLAY};font-size:30px;line-height:30px;letter-spacing:3px;color:${C.ink};"><span style="color:${C.accent};">&#9679;</span>&nbsp;<span style="color:${C.ink};">FIRSTWISH</span></td></tr>
<tr><td bgcolor="${C.card}" style="background-color:${C.card};border:1px solid ${C.line};border-radius:14px;padding:28px 24px;">
${code ? codeBlock(code) : ""}${bodyHtml(input.text, link)}
</td></tr>
<tr><td style="padding:18px 4px 0 4px;font-family:${SANS};font-size:13px;line-height:19px;color:${C.muted};">${escapeHtml(why)}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
