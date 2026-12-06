import { Money } from "../money/money";
import type { PortPing } from "./ping";

export interface StartPayment {
  reference: string;
  amount: Money;
  email: string;
  callbackUrl?: string;
  /** Paystack checkout channels the payer may use (e.g. ["bank_transfer"]); all of them when left out. */
  channels?: string[];
  metadata?: Record<string, unknown>;
}
export interface StartedPayment {
  reference: string;
  authorizationUrl: string;
  accessCode: string;
}
/** G6: the reusable card a card payment leaves with Paystack (the authorization). The code is a secret: it is kept on the business and never shown. */
export interface CardAuthorization {
  code: string;
  reusable: boolean;
  last4: string;
  brand: string;
  expMonth: string;
  expYear: string;
}
export interface ChargeSaved {
  reference: string;
  amount: Money;
  email: string;
  authorizationCode: string;
}
export type PaymentStatus = "success" | "failed" | "abandoned" | "pending";
export interface VerifiedPayment {
  reference: string;
  status: PaymentStatus;
  amount: Money;
  paidAt: Date | null;
  /** G6: set on a card payment that paid, when Paystack gave the card back. */
  authorization?: CardAuthorization | null;
  channel?: string | null;
}

/** Payments (Paystack). Amounts are Money (integer kobo); Paystack also counts in kobo. */
export abstract class PaymentsPort {
  abstract start(input: StartPayment): Promise<StartedPayment>;
  abstract verify(reference: string): Promise<VerifiedPayment>;
  /**
   * G6: charges a saved card (Paystack charge_authorization), the reference being ours so a repeat of the same reference is never a second charge.
   * Answers what Paystack says about it (success, failed, pending). Throws when the provider cannot be reached (nothing is known then: ask verify).
   */
  abstract chargeSaved(input: ChargeSaved): Promise<VerifiedPayment>;
  /** Checks the x-paystack-signature header (HMAC-SHA512 of the raw body with the secret key). */
  abstract verifySignature(rawBody: Buffer, signature: string | undefined): boolean;
  /** FB4: one cheap authenticated read. Answers ok, or the provider's error; a stand-in answers "stand-in". Never carries a secret. */
  abstract ping(): Promise<PortPing>;
}
