import { randomBytes } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { UserPrincipal } from "../../common/auth/principal";
import { PrismaService } from "../../common/db/prisma.service";
import { wishIsLive } from "../../common/db/wish-guard";
import { AppError } from "../../common/errors/app-error";
import { Clock } from "../../common/ports/clock.port";
import { IdGenerator } from "../../common/ports/ids.port";
import { toWireInstant } from "../../common/time/time";
import type { GatherFriendView, GatherGift, GatherGiftAdded, GatherNamedFriend, GatherNudged, GatherNudgeResult, GatherOwnerView, GatherVoiceAdded, PostGBySlugGiftBody, PostGBySlugVoiceBody, PostWishesByIdGatherNudgeBody, PutWishesByIdGatherSettingsBody, UploadTicket } from "../../contracts";
import type { Env } from "../../common/env/env";
import { ENV } from "../../common/env/env.module";
import { normaliseEmail } from "../../common/normalise/email";
import { normalisePhone } from "../../common/normalise/phone";
import { NoticesService } from "../notices/notices.service";
import { dayText } from "../notices/zoned";
import { pieceRows } from "./gather-pieces";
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
/** G8: the one question is a line; a nudge names a few dozen friends at most; a wish keeps a few dozen waiting emails. */
export const QUESTION_MAX = 140;
const NUDGE_FRIENDS_MAX = 40;
const NOTIFY_PER_WISH = 30;
const NOTIFY_PER_ADDRESS_PER_HOUR = 5;
const NOTIFY_PER_LINK_PER_DAY = 60;
/** A first name as a friend would type it, for telling who already added (case and accents do not matter). */
const plain = (s: string): string => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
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
    private readonly notices: NoticesService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  // ---- the owner's side

  private async owned(accountId: string, id: string) {
    if (!isUuid(id)) throw AppError.notFound("No such wish.");
    const biz = await this.business.find(accountId);
    const w = await this.db.wish.findFirst({ where: { AND: [{ id }, biz ? { OR: [{ accountId }, { businessId: biz }] } : { accountId }, SHOWN_TO_BUYER] }, select: { id: true, accountId: true, status: true, openedAt: true, opensAt: true, erasedAt: true, removedAt: true, name: true, timeZone: true } });
    if (!w || w.erasedAt || w.removedAt || w.status === "removed") throw AppError.notFound("No such wish.");
    return w;
  }

  private async linkOf(wishId: string, make: boolean): Promise<{ id: string; slug: string; active: boolean; question: string | null; deadline: Date | null } | null> {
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

  private canAdd(w: { status: string; openedAt: Date | null; opensAt?: Date | null }): boolean {
    // E11: a wish whose opening time has come is open already, even before the job writes openedAt: no more voices, and no nudge
    // a draft is not a promise yet: its date may be past and it still takes voices (the owner is still making it)
    if (w.status !== "draft" && w.opensAt && w.opensAt.getTime() <= this.clock.now().getTime()) return false;
    return (w.status === "draft" || w.status === "sealed") && !w.openedAt;
  }

  /** G8: the deadline has come (the link closes at that instant). */
  private late(link: { deadline: Date | null }): boolean {
    return link.deadline !== null && this.clock.now().getTime() >= link.deadline.getTime();
  }

  /** G8: why a friend cannot add now, in words, or null while the link takes things. The deadline says its day. */
  private closedWords(link: { active: boolean; deadline: Date | null }, w: { status: string; openedAt: Date | null; opensAt?: Date | null; timeZone: string }): string | null {
    if (!link.active) return "The person who asked has turned this link off.";
    if (!this.canAdd(w)) return "This wish is no longer taking voices.";
    if (this.late(link)) return `This link closed on ${dayText(link.deadline as Date, w.timeZone)}. Ask the person who sent it if there is still room.`;
    return null;
  }

  /** E-263: the owner reads the gather link (made at the first read, also for a draft) and the voices that came through it, each as it arrives. */
  async ownerView(accountId: string, id: string): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    await this.lapse(w);
    const link = (await this.linkOf(w.id, true)) as { id: string; slug: string; active: boolean; question: string | null; deadline: Date | null };
    const rows = await this.db.$queryRaw<{ id: string; fromName: string; seconds: number | null; status: string; createdAt: Date; hidden: boolean }[]>`
      SELECT g.id::text AS id, g."fromName", v.seconds, f.status::text AS status, g."createdAt", g.hidden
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
      voices.push({ id: r.id, from: r.fromName, seconds: r.seconds ?? 0, state: r.status === "ready" ? "ready" : "checking", at: toWireInstant(r.createdAt), url, expiresAt, hidden: r.hidden });
    }
    const count = await this.count(w.id);
    const pieces = await pieceRows(this.db, w.id);
    return {
      slug: link.slug, link: `/g/${link.slug}`, active: link.active, open: this.closedWords(link, w) === null, count, limit: MAX_VOICE_NOTES_PER_WISH, voices, gifts: await this.giftsOf(w), photoRoom: await this.photoRoom(w.id),
      question: link.question, deadline: link.deadline ? toWireInstant(link.deadline) : null, order: pieces.map((p) => p.id), friends: await this.namedFriends(w.id, pieces.map((p) => p.fromName), w.timeZone),
    };
  }

  /** OW1: the pictures and words that came through the link, each as it arrives (a picture that is still being checked has no address yet). */
  private async giftsOf(w: { id: string; accountId: string }): Promise<GatherGift[]> {
    const rows = await this.db.$queryRaw<{ id: string; kind: string; fromName: string; words: string | null; status: string | null; createdAt: Date; hidden: boolean }[]>`
      SELECT g.id::text AS id, g.kind, g."fromName", g.words, f.status::text AS status, g."createdAt", g.hidden
        FROM wish_gather_gift g LEFT JOIN stored_file f ON f.id = g.id
       WHERE g."wishId" = ${w.id}::uuid AND (g.kind = 'words' OR f.status IN ('uploaded', 'screening', 'ready')) ORDER BY g."createdAt", g.id`;
    const out: GatherGift[] = [];
    for (const r of rows) {
      const base = { id: r.id, from: r.fromName, at: toWireInstant(r.createdAt), hidden: r.hidden };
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

  // ---- G8: the owner sets the question and the deadline, hides and orders pieces, nudges the late

  /** E-307: the one question friends are asked and the time the link closes. Each is left as it is when not sent; null clears it. */
  async settings(accountId: string, id: string, body: PutWishesByIdGatherSettingsBody): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    const link = (await this.linkOf(w.id, true)) as { id: string };
    const data: { question?: string | null; deadline?: Date | null } = {};
    if (body.question !== undefined) {
      const q = body.question === null ? "" : body.question.replace(/\s+/g, " ").trim();
      if ([...q].length > QUESTION_MAX) throw AppError.validation({ question: `One question, up to ${QUESTION_MAX} characters. Yours is ${[...q].length}.` });
      if (/[\p{Cc}\p{Cf}<>]/u.test(q)) throw AppError.validation({ question: "Words only, please: no hidden or control characters." });
      data.question = q || null;
    }
    if (body.deadline !== undefined) {
      if (body.deadline === null) data.deadline = null;
      else {
        const at = new Date(body.deadline);
        if (Number.isNaN(at.getTime())) throw AppError.validation({ deadline: "Pick a day and a time." });
        if (at.getTime() <= this.clock.now().getTime()) throw AppError.validation({ deadline: "Pick a time that has not passed." });
        data.deadline = at;
      }
    }
    if (Object.keys(data).length) await this.db.wishGather.update({ where: { id: link.id }, data });
    return this.ownerView(accountId, id);
  }

  /** E-306: hide a piece (kept, never in the wish) or show it again. A stranger's id or a missing one is the same 404. */
  async hide(accountId: string, id: string, pieceId: string, hidden: boolean): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    if (!isUuid(pieceId)) throw AppError.notFound("No such piece.");
    const v = await this.db.wishGatherVoice.updateMany({ where: { id: pieceId, wishId: w.id }, data: { hidden } });
    const g = v.count ? { count: 0 } : await this.db.wishGatherGift.updateMany({ where: { id: pieceId, wishId: w.id }, data: { hidden } });
    if (v.count + g.count === 0) throw AppError.notFound("No such piece.");
    return this.ownerView(accountId, id);
  }

  /** E-305: the pieces in the order the wish plays them. The ids named go first, in that order; any not named follow in the order they came. */
  async reorder(accountId: string, id: string, ids: string[]): Promise<GatherOwnerView> {
    const w = await this.owned(accountId, id);
    if (new Set(ids).size !== ids.length) throw AppError.validation({ ids: "Each piece once." });
    const mine = new Set((await pieceRows(this.db, w.id)).map((p) => p.id));
    if (ids.some((x) => !mine.has(x))) throw AppError.notFound("No such piece.");
    await this.db.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT id FROM wish WHERE id = ${w.id}::uuid FOR UPDATE`;
      await tx.wishGatherVoice.updateMany({ where: { wishId: w.id }, data: { position: null } });
      await tx.wishGatherGift.updateMany({ where: { wishId: w.id }, data: { position: null } });
      for (const [i, pid] of ids.entries()) {
        const v = await tx.wishGatherVoice.updateMany({ where: { id: pid, wishId: w.id }, data: { position: i + 1 } });
        if (!v.count) await tx.wishGatherGift.updateMany({ where: { id: pid, wishId: w.id }, data: { position: i + 1 } });
      }
    });
    return this.ownerView(accountId, id);
  }

  /** The friends the owner named, with what a nudge would do now (the contact itself is not read back). */
  private async namedFriends(wishId: string, added: string[], zone: string): Promise<GatherNamedFriend[]> {
    const rows = await this.db.wishGatherFriend.findMany({ where: { wishId }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
    const done = new Set(added.map(plain));
    const today = this.dayOf(zone);
    return rows.map((r) => ({ id: r.id, name: r.name, how: r.email ? ("email" as const) : ("phone" as const), state: done.has(plain(firstName(r.name))) ? ("added" as const) : r.lastNudgeOn === today ? ("nudged-today" as const) : ("waiting" as const) }));
  }

  /** The calendar day now, in the wish's own zone ("2026-12-06"): a nudge is once for each of these. */
  private dayOf(zone: string): string {
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(this.clock.now());
    return p;
  }

  /**
   * E-304: the owner names the friends who were sent the link (a name and an email or a phone) and taps Nudge. Each friend with an email who has not
   * added yet gets one reminder, and no friend more than one a day (counted in the database, so two taps at once send one). A friend whose first name is
   * already among the givers is not nudged. Firstwish sends email only (R11): a friend with only a phone is named in the answer, and the owner sends them the link.
   */
  async nudge(accountId: string, id: string, body: PostWishesByIdGatherNudgeBody): Promise<GatherNudged> {
    const w = await this.owned(accountId, id);
    const link = (await this.linkOf(w.id, true)) as { id: string; slug: string; active: boolean; question: string | null; deadline: Date | null };
    const closed = this.closedWords(link, w);
    if (closed) throw AppError.conflict("gather_closed", closed);
    // no one named this time: the friends named before are nudged again (the contact is never read back to the page)
    let list: { name: string; email?: string; phone?: string }[] = Array.isArray(body.friends) ? body.friends : [];
    if (list.length === 0) list = (await this.db.wishGatherFriend.findMany({ where: { wishId: w.id }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] })).map((r) => ({ name: r.name, ...(r.email ? { email: r.email } : {}), ...(r.phone ? { phone: r.phone } : {}) }));
    if (list.length === 0) throw AppError.validation({ friends: "Name at least one friend." });
    if (list.length > NUDGE_FRIENDS_MAX) throw AppError.validation({ friends: `Up to ${NUDGE_FRIENDS_MAX} friends at a time.` });
    const clean: { name: string; email: string | null; phone: string | null }[] = [];
    for (const f of list) {
      const name = typeof f.name === "string" ? f.name.trim().replace(/\s+/g, " ") : "";
      if (!name || name.length > 80 || /[\p{Cc}\p{Cf}<>]/u.test(name)) throw AppError.validation({ friends: "Each friend needs a name, up to 80 letters." });
      const email = f.email ? normaliseEmail(f.email) : null;
      const phone = f.phone ? normalisePhone(f.phone) : null;
      if ((f.email && !email) || (f.phone && !phone) || (!email && !phone)) throw AppError.validation({ friends: `Give ${firstName(name)}'s email or phone, written right.` });
      clean.push({ name, email, phone });
    }
    const pieces = await pieceRows(this.db, w.id);
    const added = new Set(pieces.map((p) => plain(p.fromName)));
    const today = this.dayOf(w.timeZone);
    const owner = await this.asking(w);
    const site = this.env.PUBLIC_SITE_URL.replace(/\/+$/, "");
    const ask = link.question ? `The question: ${link.question}` : "Add a voice note, a few words or a picture.";
    const when = link.deadline ? `Please add yours before ${dayText(link.deadline, w.timeZone)}.` : "There is time, but do not leave it too long.";
    const results: GatherNudgeResult[] = [];
    const seen = new Set<string>();
    const deliveries: (string | null)[] = [];
    for (const f of clean) {
      const dup = `${f.email ?? ""}|${f.phone ?? ""}`;
      if (seen.has(dup)) continue;
      seen.add(dup);
      const where = { wishId: w.id, OR: [...(f.email ? [{ email: f.email }] : []), ...(f.phone ? [{ phone: f.phone }] : [])] };
      const keep = { name: f.name, ...(f.email ? { email: f.email } : {}), ...(f.phone ? { phone: f.phone } : {}) };
      // ERASE-LATE: the friend's row (name, email, phone) is written under the wish guard: a wish erased since the owner tapped keeps none of it.
      const make = () => this.db.$transaction(async (tx) => {
        if (!(await wishIsLive(tx, w.id))) throw AppError.notFound("This wish was erased.");
        const hits = await tx.wishGatherFriend.findMany({ where, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
        if (hits.length === 0) return tx.wishGatherFriend.create({ data: { id: this.ids.id(), wishId: w.id, name: f.name, email: f.email, phone: f.phone, createdAt: this.clock.now() } });
        if (hits.length === 1) return tx.wishGatherFriend.update({ where: { id: hits[0].id }, data: keep });
        // two earlier rows split this friend's email and phone: the older stays, takes what the other held, and the other goes (one transaction)
        const [first, second] = hits;
        await tx.wishGatherFriend.delete({ where: { id: second.id } });
        return tx.wishGatherFriend.update({ where: { id: first.id }, data: { ...keep, lastNudgeOn: first.lastNudgeOn ?? second.lastNudgeOn } });
      });
      let row;
      try {
        row = await make();
      } catch (e) {
        // a tap at the same moment made or merged the row first (unique on wish + email, wish + phone): look again
        if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
        row = await make();
      }
      if (added.has(plain(firstName(f.name)))) { results.push({ name: f.name, state: "added" }); continue; }
      if (!row.email) { results.push({ name: f.name, state: "no-email" }); continue; }
      let delivery: string | null = null;
      const took = await this.db.$transaction(async (tx) => {
        const n = await tx.wishGatherFriend.updateMany({ where: { id: row.id, OR: [{ lastNudgeOn: null }, { lastNudgeOn: { not: today } }] }, data: { lastNudgeOn: today } });
        if (n.count === 0) return false;
        const sent = await this.notices.send(tx, {
          template: "gather-nudge", toEmail: row.email as string, wishId: w.id, key: `gather-nudge:${row.id}:${today}`,
          data: { name: firstName(f.name) || f.name, from: owner.from || "A friend", for: owner.forName || "someone", link: `${site}/g/${link.slug}`, ask, when },
        });
        delivery = sent.deliveryId;
        return true;
      });
      if (took) { deliveries.push(delivery); results.push({ name: f.name, state: "sent" }); } else results.push({ name: f.name, state: "already-today" });
    }
    for (const d of deliveries) await this.notices.deliverNow(d);
    return { sent: results.filter((r) => r.state === "sent").length, results, view: await this.ownerView(accountId, id) };
  }

  // ---- the friend's side (no account)

  private async friendLink(slug: string, address: string | null) {
    await this.limits.take("gather-look", this.limits.keyOf(address), LOOKS_PER_MINUTE, 60);
    if (!SLUG.test(slug)) throw AppError.notFound("No gather link is here.");
    const link = await this.db.wishGather.findUnique({ where: { slug }, include: { wish: { select: { id: true, accountId: true, status: true, openedAt: true, opensAt: true, erasedAt: true, removedAt: true, name: true, kind: true, occasion: true, timeZone: true } } } });
    const w = link?.wish;
    if (!link || !w || w.erasedAt || w.removedAt || w.status === "removed") throw AppError.notFound("No gather link is here.");
    return { link, w };
  }

  private async asking(w: { accountId: string; name: string | null }): Promise<{ from: string; forName: string }> {
    const a = await this.db.account.findUnique({ where: { id: w.accountId }, select: { name: true, erasedAt: true } });
    return { from: a?.erasedAt ? "" : firstName(a?.name), forName: firstName(w.name) };
  }

  /** E-260: who is asking and for whom (first names only), how many voices there are room for, and what a voice may be. Nothing else of the wish. */
  async friendView(slug: string, address: string | null): Promise<GatherFriendView> {
    const { link, w } = await this.friendLink(slug, address);
    const who = await this.asking(w);
    const count = await this.count(w.id);
    const reason = this.closedWords(link, w);
    const open = reason === null;
    return {
      from: who.from,
      forName: who.forName,
      kind: w.kind,
      occasion: w.occasion,
      open,
      reason,
      count,
      limit: MAX_VOICE_NOTES_PER_WISH,
      full: count >= MAX_VOICE_NOTES_PER_WISH,
      maxSeconds: MAX_VOICE_SECONDS,
      maxBytes: VOICE_MAX_BYTES,
      photosMax: GIFT_PHOTOS_PER_ASK,
      photoRoom: await this.photoRoom(w.id),
      photoMaxBytes: (await readLimits(this.db)).photoMaxBytes,
      wordsMax: GIFT_WORDS_MAX,
      question: link.question,
      deadline: link.deadline ? toWireInstant(link.deadline) : null,
    };
  }

  private async openLink(slug: string, address: string | null) {
    const r = await this.friendLink(slug, address);
    if (!r.link.active) throw AppError.conflict("gather_off", "The person who asked has turned this link off.");
    const closed = this.closedWords(r.link, r.w);
    if (closed) throw AppError.conflict("gather_closed", closed);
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

  /** E-301 (G8): a friend leaves an email on the friend page to be told once when the receiver first opens the wish. Leaving the same email again changes nothing. */
  async notify(slug: string, body: { email: string }, address: string | null): Promise<{ saved: true }> {
    const email = typeof body.email === "string" ? normaliseEmail(body.email) : null;
    if (!email) throw AppError.validation({ email: "Give an email address, written right." });
    const { link, w } = await this.friendLink(slug, address);
    if (!link.active) throw AppError.conflict("gather_off", "The person who asked has turned this link off.");
    if (!this.canAdd(w)) throw AppError.conflict("gather_closed", "This wish has been opened already.");
    await this.limits.take("gather-notify", this.limits.keyOf(address), NOTIFY_PER_ADDRESS_PER_HOUR, 3600);
    await this.limits.take("gather-notify-link", this.limits.keyOf(slug), NOTIFY_PER_LINK_PER_DAY, 86_400);
    const have = await this.db.wishGatherNotify.findUnique({ where: { wishId_email: { wishId: w.id, email } } });
    if (have) return { saved: true };
    if ((await this.db.wishGatherNotify.count({ where: { wishId: w.id } })) >= NOTIFY_PER_WISH) throw AppError.conflict("notify_full", "Enough friends are already waiting to be told.");
    await this.db.wishGatherNotify.createMany({ data: [{ id: this.ids.id(), wishId: w.id, email, createdAt: this.clock.now() }], skipDuplicates: true });
    return { saved: true };
  }

  /**
   * G8: the receiver has opened the wish for the first time (inside the opening's own transaction): each friend who asked to be told gets one mail, once
   * (the key names the row; the row keeps the time it went). Returns the deliveries to send at once after the commit.
   */
  async openedMails(tx: Prisma.TransactionClient, wishId: string, at: Date): Promise<string[]> {
    const rows = await tx.wishGatherNotify.findMany({ where: { wishId, notifiedAt: null }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] });
    if (!rows.length) return [];
    const w = await tx.wish.findUnique({ where: { id: wishId }, select: { accountId: true, name: true, kind: true, occasion: true } });
    if (!w) return [];
    const who = await this.asking(w);
    const out: string[] = [];
    for (const r of rows) {
      const sent = await this.notices.send(tx, { template: "gather-opened", toEmail: r.email, wishId, key: `gather-opened:${r.id}`, data: { from: who.from || "a friend", for: who.forName || "the receiver" } });
      await tx.wishGatherNotify.update({ where: { id: r.id }, data: { notifiedAt: at } });
      if (sent.deliveryId) out.push(sent.deliveryId);
    }
    return out;
  }
}
