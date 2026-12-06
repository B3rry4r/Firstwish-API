/** G6 (OW8): Vault space used past the plan's space is free up to this share of that space; only what is past it is billed. */
export const FREE_OVER_PERCENT = 10;

/** The first month billed: nothing used before this release is billed after the fact. */
export const VAULT_BILLING_FROM = "2027-01";

/**
 * The blocks billed for one month: `peak` is the most bytes the Vault held in the month, `allowed` the space the business held (plan, packs,
 * space bought). The first 10% over is free; only the part above it is billed, in whole blocks rounded up:
 * blocks = ceil((peak - allowed - 10% of allowed) / block) when that is positive, else 0.
 * A business that held no space that month (a lapsed plan, nothing bought) is not billed. Integers only.
 */
export function overageBlocks(peak: number, allowed: number, blockBytes: number): number {
  if (!(allowed > 0) || !(blockBytes > 0)) return 0;
  // in hundredths of a byte so the 10% is exact: (peak - allowed) * 100 - allowed * 10, over (block * 100)
  const above = (peak - allowed) * 100 - allowed * FREE_OVER_PERCENT;
  if (above <= 0) return 0;
  return Math.ceil(above / (blockBytes * 100));
}
