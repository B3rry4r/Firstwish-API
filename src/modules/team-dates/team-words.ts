import type { Prisma } from "@prisma/client";
import { GIFT_WORDS_PER_WISH } from "../gather/gift-rules";

/**
 * G9: called by approve-date inside its transaction: the words the team added through the date's link go into the wish just made,
 * as friends' words. The same call twice adds nothing twice (a message's id is its gift's id). Answers how many went in.
 */
export async function carryTeamWords(tx: Prisma.TransactionClient, businessId: string, key: string, wishId: string): Promise<number> {
  const link = await tx.teamDateLink.findUnique({ where: { businessId_key: { businessId, key } }, include: { messages: { orderBy: [{ createdAt: "asc" }, { id: "asc" }] } } });
  if (!link || !link.messages.length) return 0;
  const made = await tx.wishGatherGift.createMany({
    data: link.messages.slice(0, GIFT_WORDS_PER_WISH).map((m) => ({ id: m.id, wishId, kind: "words", fromName: m.fromName, words: m.words, createdAt: m.createdAt })),
    skipDuplicates: true,
  });
  return made.count;
}
