import { Inject, Injectable } from "@nestjs/common";
import { lockAccountsThenWish } from "../../common/db/lock-order";
import { retryOnDeadlock } from "../../common/db/retry-deadlock";
import { PrismaService } from "../../common/db/prisma.service";
import type { Env } from "../../common/env/env";
import { ENV } from "../../common/env/env.module";
import { AppError } from "../../common/errors/app-error";
import { Clock } from "../../common/ports/clock.port";
import { NoticesService } from "../notices/notices.service";
import { readReceiverToken } from "../showing/receiver-token";
import { ShowingService } from "../showing/showing.service";
import { ReportLimits } from "./report-limits";

/** Link answers per address in 24 hours (PROVISIONAL). High enough for many phones behind one carrier address; a guesser of signed links is still stopped by the signature. */
export const LINK_ANSWERS_PER_DAY = 200;
const NONE = "This link does not work any more.";

interface Ask {
  id: string;
  wishId: string;
  accountId: string;
  refusedAt: Date | null;
  forName: string | null;
  from: string | null;
  slug: string | null;
  showing: boolean;
  live: boolean;
}

/**
 * G1: what the receiver can do from the link in their email, with no account. The link names one publish ask and nothing else (a signed,
 * single-purpose token). "Keep it showing" changes nothing; "Take it down" stops the showing at once and tells the sender.
 * A link that is forged, cut, past its date, for a wish that is gone or no longer public, or for an ask that was dropped, is one 404.
 */
@Injectable()
export class ReceiverNoticeService {
  constructor(
    private readonly db: PrismaService,
    private readonly clock: Clock,
    private readonly limits: ReportLimits,
    private readonly showing: ShowingService,
    private readonly notices: NoticesService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** What the page shows: the wish and whether it is showing or was taken down. */
  async view(token: string, address: string | null): Promise<Record<string, unknown>> {
    const a = await this.ask(token, address);
    return this.wire(a);
  }

  /** "Keep it showing": the wish stays where it is. Nothing is written; a wish already taken down is not put back by this. */
  async keep(token: string, address: string | null): Promise<Record<string, unknown>> {
    const a = await this.ask(token, address);
    if (a.refusedAt) throw AppError.conflict("already_taken_down", "This wish was taken down. It is not shown.");
    return this.wire(a);
  }

  /** "Take it down": hides the wish from every public list in this same transaction, remembers when, tells the sender. Asking twice is the same answer. */
  async takeDown(token: string, address: string | null): Promise<Record<string, unknown>> {
    const first = await this.ask(token, address);
    if (first.refusedAt) return this.wire(first);
    const now = this.clock.now();
    let tell: string | null = null;
    // LOCK-ORDER: the owner's account first, then the wish (the order an account erase takes), then the ask; a lost deadlock runs the whole answer again
    await retryOnDeadlock(() => this.db.$transaction(async (tx) => {
      tell = null;
      await lockAccountsThenWish(tx, first.wishId, { allowErased: true });
      const locked = await tx.$queryRaw<{ refused: Date | null }[]>`SELECT "receiverRefusedAt" AS refused FROM publish_request WHERE id = ${first.id}::uuid FOR UPDATE`;
      if (!locked.length) throw AppError.notFound(NONE);
      if (locked[0].refused) return;
      await tx.publishRequest.update({ where: { id: first.id }, data: { receiverRefusedAt: now, status: "refused" } });
      // the marker lives on the wish itself (no email or name): nothing that happens to the ask or the listing clears it
      await tx.wish.update({ where: { id: first.wishId }, data: { receiverRefusedAt: now } });
      await this.showing.dropForWishes(tx, [first.wishId], { keepAsks: true });
      const acct = await tx.account.findUniqueOrThrow({ where: { id: first.accountId }, select: { name: true } });
      const sent = await this.notices.send(tx, {
        template: "receiver-refused", toAccountId: first.accountId, wishId: first.wishId, key: `receiver-refused:${first.id}`,
        data: { name: (acct.name ?? "").trim() || "there", for: (first.forName ?? "").trim() || "them" },
      });
      tell = sent.deliveryId;
    }));
    await this.notices.deliverNow(tell);
    return this.wire(await this.ask(token, null));
  }

  private wire(a: Ask): Record<string, unknown> {
    const site = this.env.PUBLIC_SITE_URL.replace(/\/+$/, "");
    return { state: a.refusedAt ? "taken-down" : "showing", forName: a.forName ?? "", from: a.from ?? "", href: a.refusedAt || !a.slug ? null : `${site}/w/${a.slug}` };
  }

  /** The ask a link names, read fresh. */
  private async ask(token: string, address: string | null): Promise<Ask> {
    if (address !== null) await this.limits.take("receiver-link", address, LINK_ANSWERS_PER_DAY);
    const now = this.clock.now();
    const id = readReceiverToken(this.env.AUTH_CODE_PEPPER, token, now);
    if (!id) throw AppError.notFound(NONE);
    const rows = await this.db.$queryRaw<{ id: string; wishId: string; accountId: string; refusedAt: Date | null; forName: string | null; from: string | null; slug: string | null; showing: boolean; live: boolean }[]>`
      SELECT pr.id::text AS id, pr."wishId"::text AS "wishId", w."accountId"::text AS "accountId", pr."receiverRefusedAt" AS "refusedAt", w.name AS "forName", a.name AS "from",
             (SELECT slug FROM wish_link WHERE "wishId" = w.id AND active ORDER BY "createdAt" DESC LIMIT 1) AS slug,
             EXISTS (SELECT 1 FROM published_wish pw WHERE pw."wishId" = w.id) AS showing,
             (w.status IN ('live', 'resting') AND w."erasedAt" IS NULL AND w."removedAt" IS NULL AND w."passcodeHash" IS NULL AND a."erasedAt" IS NULL) AS live
        FROM publish_request pr JOIN wish w ON w.id = pr."wishId" JOIN account a ON a.id = w."accountId" WHERE pr.id = ${id}::uuid`;
    const r = rows[0];
    // The wish is gone, or no longer public: the link ends with it. A taken-down answer stays readable while the wish lives.
    if (!r || !r.live || (!r.showing && !r.refusedAt)) throw AppError.notFound(NONE);
    return r;
  }
}
