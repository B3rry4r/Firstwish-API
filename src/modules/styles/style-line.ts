/**
 * STY-sh02: the line a style carries in the public catalogue and on its creator's page. It is the style's own line: the one its creator
 * wrote for it, else a neutral line made from its name and the kinds of wish it is made for. It is never the brief the creator typed to the
 * Studio (private), so a line equal to the brief is not used.
 */
const KIND_WORDS: Record<string, string> = { love: "love", birthday: "birthday", wedding: "wedding", anniversary: "anniversary", graduation: "graduation", thanks: "thank you", sorry: "sorry" };

export function neutralLine(name: string, kinds: unknown[]): string {
  const ks = kinds.filter((k): k is string => typeof k === "string" && !!k.trim()).map((k) => KIND_WORDS[k.trim().toLowerCase()] ?? k.trim().toLowerCase());
  const n = name.trim();
  if (!ks.length) return n ? `${n}, a style by a Firstwish creator.` : "A style by a Firstwish creator.";
  const list = ks.length === 1 ? ks[0] : `${ks.slice(0, -1).join(", ")} and ${ks[ks.length - 1]}`;
  return `${n ? `${n}, a` : "A"} style for ${list} wishes.`;
}

/** The creator's own line when it is not the private brief, else the neutral one. */
export function publicLine(own: unknown, brief: unknown, name: string, kinds: unknown[]): string {
  const l = typeof own === "string" ? own.trim() : "";
  const b = typeof brief === "string" ? brief.trim() : "";
  return l && l !== b ? l : neutralLine(name, kinds);
}
