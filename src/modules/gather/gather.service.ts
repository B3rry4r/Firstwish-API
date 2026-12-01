import { randomBytes } from "node:crypto";
import { Injectable } from "@nestjs/common";
import type { UserPrincipal } from "../../common/auth/principal";
import { PrismaService } from "../../common/db/prisma.service";
import { AppError } from "../../common/errors/app-error";
import { Clock } from "../../common/ports/clock.port";
import { IdGenerator } from "../../common/ports/ids.port";
import { toWireInstant } from "../../common/time/time";
import type { GatherFriendView, GatherGift, GatherGiftAdded, GatherOwnerView, GatherVoiceAdded, PostGBySlugGiftBody, PostGBySlugVoiceBody, UploadTicket } from "../../contracts";
import { GATHER_ASKS_PER_ADDRESS_PER_HOUR, GATHER_ASKS_PER_LINK_PER_DAY, LinkLimits } from "../public-wishes/link-limits";
import { BusinessOf } from "../people/business-of";
import { readLimits } from "../price-book/book-limits";
import { wishPhotoLimit } from "../price-book/entitlements.service";
import { friendPhotosArrived, GIFT_PHOTOS_PER_ASK, GIFT_WORDS_MAX, GIFT_WORDS_PER_WISH } from "./gift-rules";
import { isUuid, MAX_VOICE_SECONDS, UPLOAD_TTL_SECONDS } from "../stored-files/file-rules";
import { SignedUrlsService } from "../stored-files/signed-urls.service";
import { MAX_VOICE_NOTES_PER_WISH, StoredFilesService } from "../stored-files/stored-files.service";
import { SHOWN_TO_BUYER } from "../wishes/wish-shown";

const SLUG = /^g[A-Za-z0-9_-]{8,30}$/;
/** What one address may do at a gather link: look 60 times a minute (asks are limited in link-limits: HU4). */
const LOOKS_PER_MINUTE = 60;
const NAME_MAX = 40;
const VOICE_MAX_BYTES = 10 * 1024 * 1024;

const firstName = (full: string | null | undefined): string => (full ?? "").trim().split(/\s+/)[0] ?? "";

/**
 * HS1: the gather link. The owner of a wish (a person, or a business for its own wishes) has one link of its own per wish, apart from
 * the wish's link. A friend opens it with no account and sees who is asking and for whom (first names only), adds ONE voice note
 * (the same signed put and screening as any file; counted against the wish's 12) with their first name, and sees nothing else of the wish.
 * It works while the wish is a draft or sealed and not yet open, and while the owner has not turned it off.
 */
@Injectable()
export class GatherService {
  constructor(
    private readonly db: PrismaService,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly limits: LinkLimits,
    private readonly files: StoredFilesService,
    private readonly reads: SignedUrlsService,
    private readonly business: BusinessOf,
  ) {}

  // ---- the owner's side

  private async owned(accountId: string, id: string) {
    if (!isUuid(id)) throw AppError.notFound("No such wish.");
    const biz = await this.business.find(accountId);
    const w = await this.db.wish.findFirst({ where: { AND: [{ id }, biz ? { OR: [{ accountId }, { businessId: biz }] } : { accountId }, SHOWN_TO_BUYER] }, select: { id: true, accountId: true, status: true, openedAt: true, erasedAt: true, removedAt: true } });
    if (!w || w.erasedAt || w.removedAt || w.status === "removed") throw AppError.notFound("No such wish.");
    return w;
  }

  private async linkOf(wishId: string, make: boolean): Promise<{ id: string; slug: string; active: boolean } | null> {
    const found = await this.db.wishGather.findUnique({ where: { wishId } });
    if (found || !make) return found;
    const row = { id: this.ids.id(), slug: `g${randomBytes(9).toString("base64url")}`, wishId, active: true, createdAt: this.clock.now() };
    // two reads at once make one link (wishId is unique)
    return this.db.wishGather.create({ data: row }).catch(async () => this.db.wishGather.findUniqueOrThrow({ where: { wishId } }));
  }

  /** HU4: the voices from friends that have really arrived count against the wish's 12 (an ask that was never uploaded holds no place; the owner's own voice is not counted here). */
  private async count(wishId: string): Promise<number> {
    const [n] = await this.db.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS n FROM voice_note v JOIN stored_file f ON f.id = v.id JOIN wish_gather_voice g ON g.id = v.id WHERE v."wishId" = ${wishId}::uuid AND f.status IN ('uploaded', 'screening', 'ready')`;
    return n?.n ?? 0;
  }

  /** HU4: an ask whose upload was never confirmed lapses when its signed put has (15 minutes): its rows go. Safe to repeat. */
  private async lapse(w: { id: string; accountId: string }): Promise<void> {
    const before = new Date(this.clock.now().getTime() - UPLOAD_TTL_SECONDS * 1000);
    const stale = await this.db.$queryRaw<{ id: string }[]>`
      SELECT g.id::text AS id FROM wish_gather_voice g JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${w.id}::uuid AND f.status = 'pending' AND f."createdAt" < ${before}`;
    for (const r of stale) {
      await this.files.remove(this.ownerOf(w.accountId), r.id, {}, { gather: true }).catch(() => undefined);
      await this.db.wishGatherVoice.deleteMany({ where: { id: r.id } });
    }
    // OW1: the same for a picture whose upload was never confirmed
    const stalePhotos = await this.db.$queryRaw<{ id: string }[]>`
      SELECT g.id::text AS id FROM wish_gather_gift g JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${w.id}::uuid AND g.kind = 'photo' AND f.status = 'pending' AND f."createdAt" < ${before}`;
    for (const r of stalePhotos) {
      await this.files.remove(this.ownerOf(w.accountId), r.id, {}, { gather: true }).catch(() => undefined);
      await this.db.wishGatherGift.deleteMany({ where: { id: r.id } });
    }
  }

  /** OW1: how many more pictures the wish takes: its photo limit (ticket and extras) less the owner's own and the friends' that have arrived. */
  private async photoRoom(wishId: string): Promise<number> {
    const wish = await this.db.wish.findUnique({ where: { id: wishId }, select: { ticket: true, adds: true, conciergeOrderId: true } });
    const book = await this.db.entitlements.findFirst();
    if (!wish || !book) return 0;
    const own = await this.db.wishFile.count({ where: { wishId, role: "photo" } });
    return Math.max(0, wishPhotoLimit(book, wish.ticket, wish.adds, wish.conciergeOrderId !== null) - own - (await friendPhotosArrived(this.db, wishId)));
  }

  private canAdd(w: { status: string; openedAt: Date | null }): boolean {
    return (w.status === "draft" || w.status === "sealed") && !w.openedAt;
  }

  /** E-263: the owner reads the gather link (made at the first read, also for a draft) and the voices that came through it, each as it arrives. */
  async ownerView(accountId: string, id: string): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    await this.lapse(w);
    const link = (await this.linkOf(w.id, true)) as { id: string; slug: string; active: boolean };
    const rows = await this.db.$queryRaw<{ id: string; fromName: string; seconds: number | null; status: string; createdAt: Date }[]>`
      SELECT g.id::text AS id, g."fromName", v.seconds, f.status::text AS status, g."createdAt"
        FROM wish_gather_voice g JOIN voice_note v ON v.id = g.id JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${w.id}::uuid AND f.status IN ('uploaded', 'screening', 'ready') ORDER BY g."createdAt", g.id`;
    const voices: GatherOwnerView["voices"] = [];
    for (const r of rows) {
      let url: string | null = null;
      let expiresAt: string | null = null;
      if (r.status === "ready") {
        const s = await this.reads.signedRead({ fileId: r.id }, { type: "owner", accountId: w.accountId });
        url = s.url;
        expiresAt = s.expiresAt;
      }
      voices.push({ id: r.id, from: r.fromName, seconds: r.seconds ?? 0, state: r.status === "ready" ? "ready" : "checking", at: toWireInstant(r.createdAt), url, expiresAt });
    }
    const count = await this.count(w.id);
    return { slug: link.slug, link: `/g/${link.slug}`, active: link.active, open: link.active && this.canAdd(w), count, limit: MAX_VOICE_NOTES_PER_WISH, voices, gifts: await this.giftsOf(w), photoRoom: await this.photoRoom(w.id) };
  }

  /** OW1: the pictures and words that came through the link, each as it arrives (a picture that is still being checked has no address yet). */
  private async giftsOf(w: { id: string; accountId: string }): Promise<GatherGift[]> {
    const rows = await this.db.$queryRaw<{ id: string; kind: string; fromName: string; words: string | null; status: string | null; createdAt: Date }[]>`
      SELECT g.id::text AS id, g.kind, g."fromName", g.words, f.status::text AS status, g."createdAt"
        FROM wish_gather_gift g LEFT JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${w.id}::uuid AND (g.kind = 'words' OR f.status IN ('uploaded', 'screening', 'ready')) ORDER BY g."createdAt", g.id`;
    const out: GatherGift[] = [];
    for (const r of rows) {
      const base = { id: r.id, from: r.fromName, at: toWireInstant(r.createdAt) };
      if (r.kind === "words") {
        out.push({ ...base, kind: "words", words: r.words, state: "ready", url: null, expiresAt: null });
        continue;
      }
      if (r.status !== "ready") {
        out.push({ ...base, kind: "photo", words: null, state: "checking", url: null, expiresAt: null });
        continue;
      }
      const s = await this.reads.signedPhoto({ fileId: r.id }, { type: "owner", accountId: w.accountId });
      out.push({ ...base, kind: "photo", words: null, state: "ready", url: s.read.url, expiresAt: s.read.expiresAt, ...(s.variants ? { variants: s.variants } : {}) });
    }
    return out;
  }

  /** E-292: the owner removes one picture or set of words a friend gave; the row, the name, the words and the stored files go with it, and the room comes back. */
  async removeGift(accountId: string, id: string, giftId: string): Promise<void> {
    const w = await this.owned(accountId, id);
    if (!isUuid(giftId)) throw AppError.notFound("No such gift.");
    const row = await this.db.wishGatherGift.findFirst({ where: { id: giftId, wishId: w.id } });
    if (!row) throw AppError.notFound("No such gift.");
    if (row.kind === "photo") await this.files.remove(this.ownerOf(w.accountId), giftId, {}, { gather: true });
    await this.db.wishGatherGift.deleteMany({ where: { id: giftId } });
  }

  /** E-264: the owner turns the gather link off: a friend's visit finds it closed. Repeating it is 409 with words. */
  async turnOff(accountId: string, id: string): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    const link = await this.linkOf(w.id, true);
    const done = await this.db.wishGather.updateMany({ where: { id: link?.id, active: true }, data: { active: false } });
    if (done.count === 0) throw AppError.conflict("gather_off", "This link is already turned off.");
    return this.ownerView(accountId, id);
  }

  /**
   * E-286 (IF5): the owner turns the same gather link back on: its slug is the one it always had, the voices already given stay, the wish's 12 and the
   * limits of asking count as before. Turning on a link that is on changes nothing and answers the same view (200). Like turning off, it is allowed
   * whatever the wish's state: for a wish that is open the view says `open: false` (a wish takes voices only before its first opening).
   */
  async turnOn(accountId: string, id: string): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    const link = await this.linkOf(w.id, true);
    if (link && !link.active) await this.db.wishGather.updateMany({ where: { id: link.id, active: false }, data: { active: true } });
    return this.ownerView(accountId, id);
  }

  /** E-265: the owner removes one voice that came through the link; the file goes with it and the room comes back. */
  async removeVoice(accountId: string, id: string, voiceId: string): Promise<void> {
    const w = await this.owned(accountId, id);
    if (!isUuid(voiceId)) throw AppError.notFound("No such voice.");
    const row = await this.db.wishGatherVoice.findFirst({ where: { id: voiceId, wishId: w.id } });
    if (!row) throw AppError.notFound("No such voice.");
    await this.files.remove(this.ownerOf(w.accountId), voiceId, {}, { gather: true });
    await this.db.wishGatherVoice.deleteMany({ where: { id: voiceId } });
  }

  private ownerOf(accountId: string): UserPrincipal {
    return { kind: "user", accountId, sides: ["person"] };
  }

  // ---- the friend's side (no account)

  private async friendLink(slug: string, address: string | null) {
    await this.limits.take("gather-look", this.limits.keyOf(address), LOOKS_PER_MINUTE, 60);
    if (!SLUG.test(slug)) throw AppError.notFound("No gather link is here.");
    const link = await this.db.wishGather.findUnique({ where: { slug }, include: { wish: { select: { id: true, accountId: true, status: true, openedAt: true, erasedAt: true, removedAt: true, name: true, kind: true, occasion: true } } } });
    const w = link?.wish;
    if (!link || !w || w.erasedAt || w.removedAt || w.status === "removed") throw AppError.notFound("No gather link is here.");
    return { link, w };
  }

  private async asking(w: { accountId: string; name: string | null; kind: string; occasion: string }): Promise<{ from: string; forName: string }> {
    const a = await this.db.account.findUnique({ where: { id: w.accountId }, select: { name: true, erasedAt: true } });
    return { from: a?.erasedAt ? "" : firstName(a?.name), forName: firstName(w.name) };
  }

  /** E-260: who is asking and for whom (first names only), how many voices there are room for, and what a voice may be. Nothing else of the wish. */
  async friendView(slug: string, address: string | null): Promise<GatherFriendView> {
    const { link, w } = await this.friendLink(slug, address);
    const who = await this.asking(w);
    const count = await this.count(w.id);
    const open = link.active && this.canAdd(w);
    return {
      from: who.from,
      forName: who.forName,
      kind: w.kind,
      occasion: w.occasion,
      open,
      reason: open ? null : !link.active ? "The person who asked has turned this link off." : "This wish is no longer taking voices.",
      count,
      limit: MAX_VOICE_NOTES_PER_WISH,
      full: count >= MAX_VOICE_NOTES_PER_WISH,
      maxSeconds: MAX_VOICE_SECONDS,
      maxBytes: VOICE_MAX_BYTES,
      photosMax: GIFT_PHOTOS_PER_ASK,
      photoRoom: await this.photoRoom(w.id),
      photoMaxBytes: (await readLimits(this.db)).photoMaxBytes,
      wordsMax: GIFT_WORDS_MAX,
    };
  }

  private async openLink(slug: string, address: string | null) {
    const r = await this.friendLink(slug, address);
    if (!r.link.active) throw AppError.conflict("gather_off", "The person who asked has turned this link off.");
    if (!this.canAdd(r.w)) throw AppError.conflict("gather_closed", "This wish is no longer taking voices.");
    return r;
  }

  /** E-261: the friend asks to add one voice with their first name: a signed put (the same checks as any voice upload) and the voice's id. */
  async addVoice(slug: string, body: PostGBySlugVoiceBody, address: string | null): Promise<GatherVoiceAdded> {
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
    if (!name || name.length > NAME_MAX || /[\p{Cc}\p{Cf}<>]/u.test(name)) throw AppError.validation({ name: `Your first name, up to ${NAME_MAX} letters.` });
    const { w } = await this.openLink(slug, address);
    // HU4: asks are limited per address (any link) and per link, whether or not they ever upload
    await this.limits.take("gather-add", this.limits.keyOf(address), GATHER_ASKS_PER_ADDRESS_PER_HOUR, 3600);
    await this.limits.take("gather-add-link", this.limits.keyOf(slug), GATHER_ASKS_PER_LINK_PER_DAY, 86_400);
    await this.lapse(w);
    const ticket: UploadTicket = await this.files.createTicket(this.ownerOf(w.accountId), { purpose: "voice", contentType: body.contentType, bytes: body.bytes, seconds: body.seconds, subjectId: w.id }, { gather: true });
    await this.db.wishGatherVoice.create({ data: { id: ticket.id, wishId: w.id, fromName: firstName(name) || name, createdAt: this.clock.now() } });
    return { id: ticket.id, upload: ticket.upload };
  }

  /** E-262: the friend says the file is up. The file is checked and screened like any other; the answer is its state. */
  async confirmVoice(slug: string, voiceId: string, address: string | null): Promise<{ id: string; state: "ready" | "checking" | "refused"; reason?: string }> {
    const { w } = await this.openLink(slug, address);
    if (!isUuid(voiceId)) throw AppError.notFound("No such voice.");
    const row = await this.db.wishGatherVoice.findFirst({ where: { id: voiceId, wishId: w.id } });
    if (!row) throw AppError.notFound("No such voice.");
    const f = await this.files.confirm(this.ownerOf(w.accountId), voiceId, voiceId).catch(async (e: unknown) => {
      if (e instanceof AppError && e.getStatus() >= 400 && e.getStatus() < 500) await this.db.wishGatherVoice.deleteMany({ where: { id: voiceId } });
      throw e;
    });
    const status = (f as { status?: string }).status;
    if (status === "rejected" || status === "deleted") {
      await this.db.wishGatherVoice.deleteMany({ where: { id: voiceId } });
      return { id: voiceId, state: "refused", reason: (f as { reason?: string }).reason ?? "This voice could not be taken." };
    }
    return { id: voiceId, state: status === "ready" ? "ready" : "checking" };
  }

  /**
   * E-290 (OW1): the friend asks to give words and/or up to 3 pictures with their first name: the words are kept at once (up to 280 characters) and each picture
   * is a signed put made by the owner's own photo path (kinds without HEIC, the size limit, screening, the clean copy and the sizes at confirm). Pictures
   * count against the wish's photo limit once they have arrived (HU4); an ask that never uploads holds no place. Limited per address and per link as a voice is.
   */
  async addGift(slug: string, body: PostGBySlugGiftBody, address: string | null): Promise<GatherGiftAdded> {
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
    if (!name || name.length > NAME_MAX || /[\p{Cc}\p{Cf}<>]/u.test(name)) throw AppError.validation({ name: `Your first name, up to ${NAME_MAX} letters.` });
    const words = typeof body.words === "string" ? body.words.replace(/\r\n?/g, "\n").trim() : "";
    if ([...words].length > GIFT_WORDS_MAX) throw AppError.validation({ words: `Up to ${GIFT_WORDS_MAX} characters. Yours is ${[...words].length}.` });
    if (/[\p{Cc}\p{Cf}]/u.test(words.replace(/\n/g, " "))) throw AppError.validation({ words: "Words only, please: no hidden or control characters." });
    const photos = Array.isArray(body.photos) ? body.photos : [];
    if (photos.length > GIFT_PHOTOS_PER_ASK) throw AppError.validation({ photos: `Up to ${GIFT_PHOTOS_PER_ASK} pictures at a time. You sent ${photos.length}.` });
    if (!words && photos.length === 0) throw AppError.validation({ words: "Add a few words or a picture." });
    const { w } = await this.openLink(slug, address);
    await this.limits.take("gather-add", this.limits.keyOf(address), GATHER_ASKS_PER_ADDRESS_PER_HOUR, 3600);
    await this.limits.take("gather-add-link", this.limits.keyOf(slug), GATHER_ASKS_PER_LINK_PER_DAY, 86_400);
    await this.lapse(w);
    if (photos.length > 0) {
      const room = await this.photoRoom(w.id);
      if (photos.length > room) throw AppError.conflict("photos_full", room === 0 ? "This wish has no room for more pictures." : `This wish has room for ${room} more ${room === 1 ? "picture" : "pictures"}. You sent ${photos.length}.`);
    }
    const from = firstName(name) || name;
    const made: string[] = [];
    const out: GatherGiftAdded = { id: "", photos: [] };
    try {
      for (const p of photos) {
        const ticket: UploadTicket = await this.files.createTicket(this.ownerOf(w.accountId), { purpose: "photo", contentType: p.contentType, bytes: p.bytes, subjectId: w.id }, { gather: true });
        made.push(ticket.id);
        await this.db.wishGatherGift.create({ data: { id: ticket.id, wishId: w.id, kind: "photo", fromName: from, words: null, createdAt: this.clock.now() } });
        out.photos.push({ id: ticket.id, upload: ticket.upload });
      }
      if (words) {
        const id = this.ids.id();
        // the wish's row is locked while the sets are counted and the new one is kept, so parallel asks cannot pass the cap
        await this.db.$transaction(async (tx) => {
          await tx.$queryRaw`SELECT id FROM wish WHERE id = ${w.id}::uuid FOR UPDATE`;
          const [n] = await tx.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS n FROM wish_gather_gift WHERE "wishId" = ${w.id}::uuid AND kind = 'words'`;
          if ((n?.n ?? 0) >= GIFT_WORDS_PER_WISH) throw AppError.conflict("words_full", `This wish holds at most ${GIFT_WORDS_PER_WISH} sets of words from friends.`);
          await tx.wishGatherGift.create({ data: { id, wishId: w.id, kind: "words", fromName: from, words, createdAt: this.clock.now() } });
        });
        made.push(id);
      }
    } catch (e) {
      // one picture refused: nothing of this ask is kept
      for (const id of made) {
        await this.files.remove(this.ownerOf(w.accountId), id, {}, { gather: true }).catch(() => undefined);
        await this.db.wishGatherGift.deleteMany({ where: { id } });
      }
      throw e;
    }
    out.id = words ? (made[made.length - 1]) : (out.photos[0] as { id: string }).id;
    return out;
  }

  /** E-291 (OW1): the friend says a picture is up. It is checked, made clean, screened and sized like any photo; the answer is its state. */
  async confirmPhoto(slug: string, photoId: string, address: string | null): Promise<{ id: string; state: "ready" | "checking" | "refused"; reason?: string }> {
    const { w } = await this.openLink(slug, address);
    if (!isUuid(photoId)) throw AppError.notFound("No such picture.");
    const row = await this.db.wishGatherGift.findFirst({ where: { id: photoId, wishId: w.id, kind: "photo" } });
    if (!row) throw AppError.notFound("No such picture.");
    const f = await this.files.confirm(this.ownerOf(w.accountId), photoId, photoId).catch(async (e: unknown) => {
      if (e instanceof AppError && e.getStatus() >= 400 && e.getStatus() < 500) await this.db.wishGatherGift.deleteMany({ where: { id: photoId } });
      throw e;
    });
    const status = (f as { status?: string }).status;
    if (status === "rejected" || status === "deleted") {
      await this.db.wishGatherGift.deleteMany({ where: { id: photoId } });
      return { id: photoId, state: "refused", reason: (f as { reason?: string }).reason ?? "This picture could not be taken." };
    }
    return { id: photoId, state: status === "ready" ? "ready" : "checking" };
  }
}
