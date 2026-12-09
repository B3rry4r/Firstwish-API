/**
 * DF3: the four words the staff payments screen shows as State chips (Paid, Failed, Refund started, Refunded), and which server
 * states each one holds. This is the ONE place the mapping is written: the list's filter, the counts and the spec all read it.
 * A payment that has only started, is waiting for the payer, or was never finished (abandoned) is in none of the four: it shows
 * under All only.
 */
export const PAYMENT_GROUPS = {
  paid: ["succeeded"],
  failed: ["failed"],
  "refund-started": ["refund-started", "refund-waiting"],
  refunded: ["refunded", "partly-refunded"],
} as const;

export type PaymentGroup = keyof typeof PAYMENT_GROUPS;
export const PAYMENT_GROUP_KEYS = Object.keys(PAYMENT_GROUPS) as PaymentGroup[];

/** The group a payment's state (as the staff list reads it) is in, or null when it is in none of the four. */
export function groupOfState(state: string): PaymentGroup | null {
  for (const g of PAYMENT_GROUP_KEYS) if ((PAYMENT_GROUPS[g] as readonly string[]).includes(state)) return g;
  return null;
}
