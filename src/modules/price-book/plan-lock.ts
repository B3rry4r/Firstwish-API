import type { PriceBookService, Quote, QuoteInput } from "./price-book.service";
import type { Prisma } from "@prisma/client";

/** G6: a business that joins while the promotion runs keeps the price of its joining day for this many months. */
export const PRICE_LOCK_MONTHS = 12;

export interface LockColumns {
  priceLockedAt: Date | null;
  priceLockUntil: Date | null;
}

/** The day whose price the business keeps right now, or null when it has no lock or the lock has ended (the end day itself is no longer kept). */
export function activeLock(b: LockColumns, now: Date): Date | null {
  return b.priceLockedAt && b.priceLockUntil && now.getTime() < b.priceLockUntil.getTime() ? b.priceLockedAt : null;
}

/**
 * What a plan costs this business now: the book's price today, or, while its lock runs, the price of its joining day when that is lower
 * (a price that came down since is never charged more than today's). One line, whole months in `qty`. Integer kobo only.
 */
export async function planQuote(book: PriceBookService, tx: Prisma.TransactionClient, lines: QuoteInput[], now: Date, lock: LockColumns): Promise<Quote> {
  const today = await book.quote(lines, now, { db: tx });
  const kept = activeLock(lock, now);
  if (!kept) return today;
  let then: Quote;
  try {
    then = await book.quote(lines, kept, { db: tx });
  } catch {
    // the book of that day is not readable (a version was never published for it): today's price stands
    return today;
  }
  return then.totalKobo < today.totalKobo ? { ...then, at: now } : today;
}
