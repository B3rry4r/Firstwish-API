import type { Payment } from "@prisma/client";
import type { PaidLineInfo } from "./fulfilment.registry";
import { dayText, dayTimeText } from "../notices/zoned";

/** How it was paid, from the provider's channel; a channel not named here is left out rather than guessed. */
const METHODS: Record<string, string> = { card: "Card", bank: "Bank", bank_transfer: "Bank transfer", ussd: "USSD", qr: "QR code", mobile_money: "Mobile money", eft: "Bank transfer (EFT)", apple_pay: "Apple Pay" };
export function methodText(channel: string | null | undefined): string | null {
  return channel ? (METHODS[channel.trim().toLowerCase()] ?? null) : null;
}

/** "12 December 2026, 14:05" in Lagos, for a notice. */
export const lagosText = (at: Date): string => dayTimeText(at, "Africa/Lagos");

/** Whole kobo as text for an email: NGN 1,234.50 (integer arithmetic only). */
export function nairaText(kobo: bigint): string {
  const whole = (kobo / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `NGN ${whole}.${(kobo % 100n).toString().padStart(2, "0")}`;
}

/** A short reference to quote to us: "FW-1A2B3C4D" from the end of the provider reference (the full one stays on the payment). */
export function shortReference(ref: string): string {
  const tail = ref.replace(/[^A-Za-z0-9]/g, "").slice(-8).toUpperCase();
  return tail ? `FW-${tail}` : ref;
}

/** What the receipt says about the payment; `wish` is the wish's own name (when the payment was for one), `site` the app's address. */
export interface ReceiptContext { wish?: string | null; site?: string | null; wishId?: string | null; until?: Date | null }

/** The values the receipt message fills (HW1): the wish, what was paid for, the amount, the VAT part, the date, the way paid, a short reference, a link to the app. */
export function receiptData(p: Pick<Payment, "amountKobo" | "providerReference"> & Partial<Pick<Payment, "verifiedAt" | "channel">>, lines: PaidLineInfo[], vatKobo: bigint, name: string | null, ctx: ReceiptContext = {}): Record<string, string> {
  const one = lines.length === 1 && lines[0].qty <= 1;
  const rows = lines.map((l) => `${l.qty > 1 ? `${l.qty} x ` : ""}${l.name}${one ? "" : `: ${nairaText(BigInt(l.totalKobo))}`}`);
  const site = ctx.site?.replace(/\/+$/, "");
  return {
    name: name?.trim() || "there",
    amount: nairaText(p.amountKobo),
    items: [...rows, ...(vatKobo > 0n ? [`VAT included in this amount: ${nairaText(vatKobo)}`] : [])].join("\n"),
    reference: shortReference(p.providerReference),
    ...(ctx.wish?.trim() ? { wish: ctx.wish.trim() } : {}),
    ...(p.verifiedAt ? { when: lagosText(p.verifiedAt) } : {}),
    ...(methodText(p.channel) ? { method: methodText(p.channel) as string } : {}),
    ...(ctx.until ? { until: dayText(ctx.until, "Africa/Lagos") } : {}),
    ...(site ? { link: ctx.wishId ? `${site}/app/wishes/${ctx.wishId}` : `${site}/app` } : {}),
  };
}
