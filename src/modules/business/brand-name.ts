/**
 * REV-pro04: the name a business shows is its brand's name when it has set one (E-26), else its business name, else its account name.
 * One place, so the header, the reveal and the reveal email can never disagree.
 */
export function brandName(b: { brand?: unknown; business?: string | null; name?: string | null }): string {
  const brand = b.brand && typeof b.brand === "object" && !Array.isArray(b.brand) ? (b.brand as Record<string, unknown>) : null;
  const own = typeof brand?.business === "string" ? brand.business.trim() : "";
  return own || (b.business ?? "").trim() || (b.name ?? "").trim();
}
