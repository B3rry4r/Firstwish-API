import type { TemplateKey } from "./catalog";

/**
 * MAIL1 / MAIL1B: the emails that carry a code (the sign-in code, the staff sign-in code, the staff invite). Their WORDING is written here: the
 * subject says what the code is for, the body names the address it was sent for and what the code opens. Their LOOK is the same branded
 * layout as every other email (email-layout.ts), in a quieter form so Gmail does not read them as promotion (no hero picture, no row of site
 * links, a preheader that states the code). Staff pass `audience: "team"` in the data; a take-down request passes `audience: "takedown"`.
 */
export const CODE_KEYS: readonly TemplateKey[] = ["code", "invite"];

export function isCodeKey(k: string): k is "code" | "invite" {
  return k === "code" || k === "invite";
}

/** The text part ends with these two paragraphs (a help line and why the mail was sent); the HTML shows them in its own footer, so it cuts the text here. */
export const CODE_TEXT_TAIL = "\n\nNeed help?";

export function codeMessage(key: "code" | "invite", to: string, data: Record<string, unknown>, site = "", why = ""): { subject: string; text: string } {
  const code = typeof data.code === "string" || typeof data.code === "number" ? String(data.code) : "";
  const team = key === "invite" || data.audience === "team";
  const takedown = key === "code" && data.audience === "takedown";
  const address = to && to !== "none" ? to : "this address";
  const tail = `${CODE_TEXT_TAIL} Write to us at ${site.replace(/\/+$/, "")}/contact and we will answer.${why ? `\n\n${why}` : ""}`;
  if (takedown) {
    return {
      subject: `Firstwish take-down code: ${code}`,
      text: `Your Firstwish take-down code is ${code}.\n\nIt was sent for ${address} and confirms your take-down request. It opens nothing else. It works for 10 minutes.\n\nIf you did not ask for it, you can ignore this email.${tail}`,
    };
  }
  if (key === "invite") {
    return {
      subject: "You are invited to the Firstwish team",
      text: `Hi,\n\nYou are invited to the Firstwish team.\n\nYour sign-in code is ${code}. It was sent for ${address} and opens the team dashboard. It works for 10 minutes.\n\nIf you did not expect this, you can ignore this email.${tail}`,
    };
  }
  return {
    subject: team ? `Firstwish team sign-in code: ${code}` : `Firstwish sign-in code: ${code}`,
    text: `Your Firstwish ${team ? "team " : ""}sign-in code is ${code}.\n\nIt was sent for ${address} and opens ${team ? "the team dashboard" : "the Firstwish app"}. It works for 10 minutes.\n\nIf you did not ask for it, you can ignore this email.${tail}`,
  };
}
