import type { TemplateKey } from "./catalog";

/**
 * MAIL1: the emails that carry a code (the sign-in code, the staff sign-in code, the staff invite) are written here, not in the shared
 * branded layout: Gmail put that layout (12 KB, pictures, web fonts, a banner and a footer) in Promotions, and a code must reach the inbox.
 * Plain words first, no pictures, no web fonts, no banner, no marketing footer, one short line of brand, under 3 KB. The subject says what
 * the code is for; the body names the address it was sent for and what the code opens. Staff pass `audience: "team"` in the data.
 */
export const CODE_KEYS: readonly TemplateKey[] = ["code", "invite"];

export function isCodeKey(k: string): k is "code" | "invite" {
  return k === "code" || k === "invite";
}

const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function codeMessage(key: "code" | "invite", to: string, data: Record<string, unknown>): { subject: string; text: string } {
  const code = typeof data.code === "string" || typeof data.code === "number" ? String(data.code) : "";
  const team = key === "invite" || data.audience === "team";
  const address = to && to !== "none" ? to : "this address";
  if (key === "invite") {
    return {
      subject: "You are invited to the Firstwish team",
      text: `You are invited to the Firstwish team.\n\nYour sign-in code is ${code}. It was sent for ${address} and opens the team dashboard. It works for 10 minutes.\n\nIf you did not expect this, you can ignore this email.\n\nFirstwish`,
    };
  }
  return {
    subject: team ? `Firstwish team sign-in code: ${code}` : `Firstwish sign-in code: ${code}`,
    text: `Your Firstwish ${team ? "team " : ""}sign-in code is ${code}.\n\nIt was sent for ${address} and opens ${team ? "the team dashboard" : "the Firstwish app"}. It works for 10 minutes.\n\nIf you did not ask for it, you can ignore this email.\n\nFirstwish`,
  };
}

/** The HTML part: the same words, system fonts, one table-free column, nothing loaded from anywhere. */
export function codeHtml(text: string, code: string): string {
  const paras = text.split(/\n\n+/).map((p) => esc(p).replace(/\n/g, "<br>"));
  const body = paras.map((p) => {
    const marked = code ? p.split(esc(code)).join(`<b style="font-size:20px;letter-spacing:2px;">${esc(code)}</b>`) : p;
    return `<p style="margin:0 0 14px 0;">${marked}</p>`;
  }).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Firstwish</title></head><body style="margin:0;padding:16px;background:#ffffff;color:#111111;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:24px;">${body}</body></html>`;
}
