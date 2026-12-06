import { Money } from "../../money/money";
import { CardAuthorization, ChargeSaved, PaymentsPort, PaymentStatus, StartPayment, StartedPayment, VerifiedPayment } from "../payments.port";
import { signatureMatches } from "../signature";
import { getJson, postJson } from "./http";
import { type PortPing, pingWith } from "../ping";

export const PAYSTACK_BASE_URL = "https://api.paystack.co";

interface PaystackEnvelope<T> {
  status: boolean;
  message: string;
  data: T;
}

/** Paystack: transaction/initialize, transaction/verify, and the webhook signature check. */
export class PaystackPayments extends PaymentsPort {
  constructor(
    private readonly secretKey: string,
    private readonly defaultCallbackUrl: string | undefined,
    private readonly baseUrl = PAYSTACK_BASE_URL,
  ) {
    super();
  }

  private get auth(): Record<string, string> {
    return { authorization: `Bearer ${this.secretKey}` };
  }

  async start(input: StartPayment): Promise<StartedPayment> {
    const r = await postJson<PaystackEnvelope<{ authorization_url: string; access_code: string; reference: string }>>(
      "paystack",
      `${this.baseUrl}/transaction/initialize`,
      this.auth,
      {
        reference: input.reference,
        amount: input.amount.kobo,
        currency: "NGN",
        email: input.email,
        callback_url: input.callbackUrl ?? this.defaultCallbackUrl,
        ...(input.channels?.length ? { channels: input.channels } : {}),
        metadata: input.metadata,
      },
    );
    return { reference: r.data.reference, authorizationUrl: r.data.authorization_url, accessCode: r.data.access_code };
  }

  async verify(reference: string): Promise<VerifiedPayment> {
    const r = await getJson<PaystackEnvelope<PaystackTransaction>>("paystack", `${this.baseUrl}/transaction/verify/${encodeURIComponent(reference)}`, this.auth);
    return fromTransaction(r.data);
  }

  /** G6: transaction/charge_authorization. NOT RUN against Paystack: the owner gives the test keys later; the stand-in is what the specs use. */
  async chargeSaved(input: ChargeSaved): Promise<VerifiedPayment> {
    const r = await postJson<PaystackEnvelope<PaystackTransaction>>("paystack", `${this.baseUrl}/transaction/charge_authorization`, this.auth, {
      reference: input.reference,
      amount: input.amount.kobo,
      currency: "NGN",
      email: input.email,
      authorization_code: input.authorizationCode,
    });
    return fromTransaction(r.data);
  }

  /** FB4: one authenticated read of the transaction list (a page of one). NOT RUN against Paystack: the owner gives the test keys later. */
  ping(): Promise<PortPing> {
    return pingWith(() => getJson("paystack", `${this.baseUrl}/transaction?perPage=1`, this.auth), [this.secretKey]);
  }

  verifySignature(rawBody: Buffer, signature: string | undefined): boolean {
    return signatureMatches(this.secretKey, rawBody, signature);
  }
}

interface PaystackTransaction {
  status: string;
  amount: number;
  paid_at: string | null;
  reference: string;
  channel?: string;
  authorization?: { authorization_code?: string; reusable?: boolean; last4?: string; card_type?: string; brand?: string; exp_month?: string; exp_year?: string; channel?: string };
}

/** The card Paystack gives back on a card payment; nothing when it is not reusable or is not a card. */
export function authorizationOf(a: PaystackTransaction["authorization"]): CardAuthorization | null {
  if (!a || typeof a.authorization_code !== "string" || !a.authorization_code || a.reusable !== true) return null;
  if (a.channel !== undefined && a.channel !== "card") return null;
  return {
    code: a.authorization_code,
    reusable: true,
    last4: String(a.last4 ?? "").slice(0, 4),
    brand: String(a.brand ?? a.card_type ?? "").trim().slice(0, 30),
    expMonth: String(a.exp_month ?? "").slice(0, 2),
    expYear: String(a.exp_year ?? "").slice(0, 4),
  };
}

function fromTransaction(d: PaystackTransaction): VerifiedPayment {
  return {
    reference: d.reference,
    status: toStatus(d.status),
    amount: Money.kobo(d.amount),
    paidAt: d.paid_at ? new Date(d.paid_at) : null,
    channel: d.channel ?? d.authorization?.channel ?? null,
    authorization: authorizationOf(d.authorization),
  };
}

function toStatus(s: string): PaymentStatus {
  if (s === "success") return "success";
  if (s === "failed" || s === "reversed") return "failed";
  if (s === "abandoned") return "abandoned";
  return "pending";
}
