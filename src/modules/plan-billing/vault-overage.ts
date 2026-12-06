/** G6 (OW8): Vault space used past the plan's space is free up to this share of that space; past it, the whole extra is billed in whole blocks. */
export const FREE_OVER_PERCENT = 10;

/** The first month billed: nothing used before this release is billed after the fact. */
export const VAULT_BILLING_FROM = "2027-01";

/**
 * The blocks billed for one month: `peak` is the most bytes the Vault held in the month, `allowed` the space the business held (plan, packs,
 * space bought). Up to exactly 10% over is free; past it, the whole extra (not only what is past the 10%) in whole blocks, rounded up.
 * A business that held no space that month (a lapsed plan, nothing bought) is not billed. Integers only.
 */
export function overageBlocks(peak: number, allowed: number, blockBytes: number): number {
  if (!(allowed > 0) || !(blockBytes > 0)) return 0;
  const over = peak - allowed;
  if (over <= 0) return 0;
  if (over * 100 <= allowed * FREE_OVER_PERCENT) return 0;
  return Math.ceil(over / blockBytes);
}
