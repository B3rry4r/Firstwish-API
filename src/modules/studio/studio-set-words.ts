/**
 * ST8: which theme roles each scene set draws its own words in, read from the web's set components (components/styles/<family>/<slug>:
 * the Scene.tsx that maps a theme role to the set's variable, and the CSS rules that set `color` from that variable). Every role listed
 * draws small words (a kicker, a date, a caption, a small line: under 24 px) on the scene's ground, so it is judged at 4.5:1; `ink` also
 * draws the title (24 px and up), so where a scene has only its title it keeps 3:1. A role that only colours a fill, a line or a glow
 * (ground, ground2, a rule) draws no words and is not here. Every set of the catalogue has a row (a spec checks it against prisma/seed-data/Template.json). banter, gele and marquee draw their words
 * through the shared scroll scene and wish.css like golden, so they take golden's roles; a set whose words use only ink has `quiet: []`.
 */
export interface SetWords { ink: boolean; quiet: ("muted" | "accent" | "soft")[]; /** the set draws words on a second ground too (mixtape: paper and night), judged on both */ two?: true }
export const SET_WORDS: Record<string, SetWords> = {
  "aso-ebi": { ink: true, quiet: ["muted"] },
  banter: { ink: true, quiet: ["muted", "accent", "soft"] },
  "before-and-after": { ink: false, quiet: ["muted", "accent"] },
  bloom: { ink: true, quiet: ["muted", "accent"] },
  "boarding-pass": { ink: true, quiet: ["muted", "accent", "soft"] },
  "cap-toss": { ink: true, quiet: [] },
  cinema: { ink: true, quiet: ["muted", "accent", "soft"] },
  constellation: { ink: true, quiet: ["muted", "accent"] },
  "contact-sheet": { ink: true, quiet: ["muted"] },
  "first-day": { ink: true, quiet: ["muted", "accent"] },
  gallery: { ink: true, quiet: ["muted", "accent"] },
  gele: { ink: true, quiet: ["muted", "accent", "soft"] },
  "gold-card": { ink: true, quiet: ["muted"] },
  golden: { ink: true, quiet: ["muted", "accent", "soft"] },
  grace: { ink: true, quiet: ["muted", "accent", "soft"] },
  "group-chat": { ink: true, quiet: ["muted"] },
  "harvest-light": { ink: true, quiet: [] },
  "ink-and-wash": { ink: true, quiet: ["muted", "soft"] },
  invitation: { ink: true, quiet: ["muted", "accent"] },
  letter: { ink: true, quiet: ["muted", "accent", "soft"] },
  lookbook: { ink: true, quiet: ["muted", "accent"] },
  lullaby: { ink: true, quiet: ["muted", "accent"] },
  marquee: { ink: true, quiet: ["muted", "accent", "soft"] },
  midnight: { ink: true, quiet: ["muted", "accent"] },
  milestone: { ink: false, quiet: ["muted"] },
  mixtape: { ink: true, quiet: ["muted", "accent"], two: true },
  mosaic: { ink: true, quiet: ["muted", "accent"] },
  noir: { ink: true, quiet: ["muted", "accent", "soft"] },
  owambe: { ink: true, quiet: ["muted", "accent"] },
  "pidgin-gist": { ink: true, quiet: [] },
  pinboard: { ink: true, quiet: ["muted", "accent"] },
  "polaroid-table": { ink: true, quiet: ["muted", "accent"] },
  quiet: { ink: true, quiet: ["muted", "accent"] },
  reel: { ink: true, quiet: ["muted", "soft"] },
  runway: { ink: true, quiet: ["muted", "accent"] },
  scrapbook: { ink: true, quiet: ["muted"] },
  screening: { ink: true, quiet: ["muted", "accent"] },
  showroom: { ink: true, quiet: ["muted"] },
  status: { ink: true, quiet: [] },
  tailored: { ink: true, quiet: ["muted", "accent"] },
  "the-aisle": { ink: true, quiet: ["muted", "accent", "soft"] },
  "the-question": { ink: true, quiet: ["muted", "accent"] },
  tinsel: { ink: true, quiet: ["muted", "accent"] },
};

/** The house sets' own default palettes (web styles/studio-colours.ts HOUSE_LOOK_COLOURS): a house style is never refused for its own colours. */
type Look = { ground: string; ink: string; muted: string; accent: string; soft: string };
export const HOUSE_DEFAULTS: Record<string, Look> = {
  noir: { ground: "#0d0a09", ink: "#f1e7dc", muted: "#a8968a", accent: "#c8693a", soft: "#e3a37c" },
  letter: { ground: "#efe5d3", ink: "#2b2119", muted: "#7a6a5c", accent: "#8b1e2d", soft: "#8b1e2d" },
  golden: { ground: "#f6c9a2", ink: "#3a1733", muted: "#7d4f55", accent: "#7c351e", soft: "#813120" },
  grace: { ground: "#f6f3ea", ink: "#2c2a25", muted: "#77736a", accent: "#a17f2a", soft: "#8a6d1f" },
  "pidgin-gist": { ground: "#ffd400", ink: "#111111", muted: "#4a4320", accent: "#111111", soft: "#111111" },
  owambe: { ground: "#0a2c23", ink: "#f8ecc8", muted: "#a9b59c", accent: "#f1c75b", soft: "#f1c75b" },
  cinema: { ground: "#000000", ink: "#f5f5f5", muted: "#9a9a9a", accent: "#ff4b63", soft: "#ff4b63" },
  reel: { ground: "#050404", ink: "#f5eee6", muted: "#a59a8f", accent: "#c8693a", soft: "#e8b48f" },
  status: { ground: "#0d0a09", ink: "#f4ece2", muted: "#a89f95", accent: "#c8693a", soft: "#f0b58c" },
  gallery: { ground: "#f7f2ea", ink: "#231b15", muted: "#74685d", accent: "#9a5a33", soft: "#e7b48c" },
};
