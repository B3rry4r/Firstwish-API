/**
 * W148: the fewest photos a wish of each kind asks for before the maker lets the sender go on. The server holds the numbers: the web
 * reads them from the public price book (`entitlements.photoLeast`, keyed `kind` or `kind/occasion`) and from a wish's `limits.minPhotos`.
 * It is a guide to the sender, not a seal rule: the ceiling is still the ticket's own photo limit.
 */
export const PHOTO_LEAST_BY_KIND: Readonly<Record<string, number>> = {
  love: 6,
  celebration: 6,
  group: 3,
  wedding: 6,
  teams: 1,
  photographers: 6,
};

/** an occasion that asks for a different number than its kind */
export const PHOTO_LEAST_BY_OCCASION: Readonly<Record<string, number>> = {
  "wedding/save-the-date": 1,
};

export const photoLeastOf = (kind: string, occasion: string | null | undefined): number =>
  PHOTO_LEAST_BY_OCCASION[`${kind}/${occasion ?? ""}`] ?? PHOTO_LEAST_BY_KIND[kind] ?? 1;

/** the whole table as the price book serves it */
export const photoLeastWire = (): Record<string, number> => ({ ...PHOTO_LEAST_BY_KIND, ...PHOTO_LEAST_BY_OCCASION });
