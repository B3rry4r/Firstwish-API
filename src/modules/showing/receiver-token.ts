import { createHmac, timingSafeEqual } from "node:crypto";

/** G1: the link in the receiver's email. It names one publish ask, says what it is for, and carries its own end date. Nothing in it is secret to the receiver. */
const PURPOSE = "receiver-notice";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** A link never works past this, whatever the wish does (the wish's own end also closes it). */
export const RECEIVER_LINK_DAYS = 400;

function sign(secret: string, requestId: string, expMs: number): string {
  return createHmac("sha256", secret).update(`${PURPOSE}:${requestId}:${expMs}`).digest("base64url");
}

export function makeReceiverToken(secret: string, requestId: string, now: Date): string {
  const exp = now.getTime() + RECEIVER_LINK_DAYS * 86_400_000;
  return `${requestId}.${exp}.${sign(secret, requestId, exp)}`;
}

/** The ask a good, unexpired link names, or null for anything else (forged, cut, another purpose, past its date). */
export function readReceiverToken(secret: string, token: string, now: Date): string | null {
  if (typeof token !== "string" || token.length > 200) return null;
  const [id, expText, sig, ...rest] = token.split(".");
  if (rest.length || !id || !expText || !sig || !UUID.test(id) || !/^\d{10,15}$/.test(expText)) return null;
  const exp = Number(expText);
  if (exp <= now.getTime()) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(secret, id, exp));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
