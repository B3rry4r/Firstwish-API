import { accountIsLive } from "../../common/db/wish-guard";
import { randomBytes } from "node:crypto";
import { Inject, Injectable, Logger, OnApplicationBootstrap, OnModuleInit } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../common/db/prisma.service";
import { ENV } from "../../common/env/env.module";
import type { Env } from "../../common/env/env";
import { AppError } from "../../common/errors/app-error";
import { Clock } from "../../common/ports/clock.port";
import { IdGenerator } from "../../common/ports/ids.port";
import { daysInMonth } from "../../common/time/time";
import type { TeamDateLinkView, TeamDateMessageAdded } from "../../contracts";
import { occurrenceIn, todayIn } from "../dates/calendar";
import { GIFT_WORDS_MAX, GIFT_WORDS_PER_WISH } from "../gather/gift-rules";
import { JobContext, JobResult, JobsService } from "../jobs/jobs.service";
import { NoticesService } from "../notices/notices.service";
import { dayText } from "../notices/zoned";
import { GATHER_ASKS_PER_LINK_PER_DAY, LinkLimits } from "../public-wishes/link-limits";

const ZONE = "Africa/Lagos";
const DAY = 86_400_000;
/** The hour (Lagos) from which the day's team mails go. */
export const TEAM_HOUR = 9;
/** The one job row that carries the sweep (jobs.registerSubject on send-notice, so the kind's other handlers stay). */
export const TEAM_SWEEP_KEY = "g9-team:daily";
/** A team link opens this many days before the date; the owner is asked to approve one day before. */
export const TEAM_DAYS_AHEAD = 7;
const SLUG = /^t[A-Za-z0-9_-]{8,30}$/;
const NAME_MAX = 40;
/** A link holds 12 colleagues, so an office on one address adds up to 30 an hour to one link (and 120 an hour over all links). */
export const TEAM_ADDS_PER_LINK_PER_ADDRESS_PER_HOUR = 30;
export const TEAM_ADDS_PER_ADDRESS_PER_HOUR = 120;

const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);

/** The [month, day] pairs a date can be kept under: 28 February in a year with no 29 February also catches 29 February. */
function monthDays(day: string): [number, number][] {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const d = Number(day.slice(8, 10));
  const out: [number, number][] = [[m, d]];
  if (m === 2 && d === 28 && daysInMonth(y, 2) === 28) out.push([2, 29]);
  return out;
}
const pairs = (list: [number, number][]) => Prisma.join(list.map(([m, d]) => Prisma.sql`(${m}::int, ${d}::int)`));

interface DateRow {
  personId: string;
  name: string;
  businessId: string;
  accountId: string;
  business: string;
  kind: "b" | "s";
  date: string;
}

/**
 * G9: the team's one link for each date. Seven days before a person's birthday or work anniversary, the people the business listed
 * (its owner and its active logins) get ONE email with ONE link to add words to that person's wish; the day before, the owner who
 * approves gets the approve step (E-32 approve-date, which copies the words into the wish it makes). One sweep runs every hour and
 * acts from 09:00 in Lagos. A date has one link row (unique on business and key) and each email has a key that names the link and
 * the person who gets it, so a second run, a replay or a late run sends nothing twice.
 */
@Injectable()
export class TeamDatesService implements OnModuleInit, OnApplicationBootstrap {
  private readonly log = new Logger("team-dates");

  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly jobs: JobsService,
    private readonly notices: NoticesService,
    private readonly limits: LinkLimits,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onModuleInit(): void {
    if (process.env.NODE_ENV === "test") return;
    this.registerAll();
  }

  registerAll(): void {
    this.jobs.registerSubject("send-notice", "g9-team:", (c) => this.sweepJob(c));
  }

  onApplicationBootstrap(): void {
    if (process.env.NODE_ENV === "test") return;
    this.jobs.schedule("send-notice", this.clock.now(), TEAM_SWEEP_KEY).catch((e: unknown) => this.log.error(`could not schedule the team sweep: ${String(e)}`));
  }

  private early(now: Date): boolean {
    return Number(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", hourCycle: "h23" }).format(now)) < TEAM_HOUR;
  }

  async sweepJob(c: JobContext): Promise<JobResult> {
    const again = new Date(c.now.getTime() + 3_600_000);
    if (this.early(c.now)) return { skipped: true, again };
    const links = await this.openLinks(c.now);
    const approvals = await this.askApprovers(c.now);
    return { changed: { links, approvals }, again };
  }

  private site(): string {
    return this.env.PUBLIC_SITE_URL.replace(/\/+$/, "");
  }

  /** The people of every business whose birthday or start date falls on `target` (its anniversary in the target's year). */
  private async dates(target: string): Promise<DateRow[]> {
    const year = Number(target.slice(0, 4));
    const rows = await this.prisma.$queryRaw<{ id: string; name: string | null; businessId: string; accountId: string; business: string | null; bname: string | null; b: string | null; s: string | null }[]>`
      SELECT p.id::text AS id, p.name, p."businessId"::text AS "businessId", b."accountId"::text AS "accountId", b.business, b.name AS bname, p.birthday::text AS b, p.start::text AS s
        FROM person p JOIN business b ON b.id = p."businessId" JOIN account a ON a.id = b."accountId" AND a."erasedAt" IS NULL
       WHERE p."businessId" IS NOT NULL AND (
             (p.birthday IS NOT NULL AND (extract(month FROM p.birthday)::int, extract(day FROM p.birthday)::int) IN (${pairs(monthDays(target))}))
          OR (p.start IS NOT NULL AND (extract(month FROM p.start)::int, extract(day FROM p.start)::int) IN (${pairs(monthDays(target))})))`;
    const out: DateRow[] = [];
    for (const r of rows) {
      const name = (r.name ?? "").trim();
      if (!name) continue;
      const base = { personId: r.id, name, businessId: r.businessId, accountId: r.accountId, business: (r.business ?? r.bname ?? "").trim() || "Your business" };
      if (r.b && occurrenceIn(r.b, year) === target) out.push({ ...base, kind: "b", date: target });
      // an anniversary needs a year behind it
      if (r.s && Number(r.s.slice(0, 4)) < year && occurrenceIn(r.s, year) === target) out.push({ ...base, kind: "s", date: target });
    }
    return out;
  }

  /** 7 days ahead: makes the date's link (once) and sends it to the team (each address once). Answers how many emails were queued. */
  async openLinks(now: Date): Promise<number> {
    const today = todayIn(now, ZONE);
    let queued = 0;
    // a missed day is caught up: every date 1 to 7 days ahead that has no link yet gets one (a date with a link is left alone)
    for (let ahead = TEAM_DAYS_AHEAD; ahead >= 1; ahead--) {
      for (const d of await this.dates(addDays(today, ahead))) {
        const link = await this.linkFor(d);
        if (!link || link.sentAt) continue;
        queued += await this.sendLink(link, d);
        await this.prisma.teamDateLink.updateMany({ where: { id: link.id, sentAt: null }, data: { sentAt: this.clock.now() } });
      }
    }
    return queued;
  }

  /** One row for a business and date key: a second call finds the first (the unique index decides when two arrive at once). */
  private async linkFor(d: DateRow): Promise<{ id: string; slug: string; sentAt: Date | null; approverAt: Date | null } | null> {
    const key = `${d.personId}:${d.kind}:${d.date.slice(0, 4)}`;
    const found = await this.prisma.teamDateLink.findUnique({ where: { businessId_key: { businessId: d.businessId, key } } });
    if (found) return found;
    const row = { id: this.ids.id(), businessId: d.businessId, key, slug: `t${randomBytes(9).toString("base64url")}`, day: new Date(`${d.date}T00:00:00Z`), forName: d.name, createdAt: this.clock.now() };
    // ERASE-LATE: the row (it names the date person) is written under the owner account's share lock: an erase either sees it (and deletes it)
    // or has committed already, and nothing is written for an erased owner.
    // The row is read back in the same transaction: an erase that commits right after would delete it before a later read.
    return this.prisma.$transaction(async (tx) => {
      if (!(await accountIsLive(tx, d.accountId))) return null;
      await tx.teamDateLink.createMany({ data: [row], skipDuplicates: true });
      return tx.teamDateLink.findUniqueOrThrow({ where: { businessId_key: { businessId: d.businessId, key } } });
    });
  }

  /** The team: the owner and each active login that has an address. The key of an email names the link and the member (never the address). */
  private async team(businessId: string, accountId: string): Promise<{ who: string; to: { toAccountId: string } | { toEmail: string } }[]> {
    const logins = await this.prisma.login.findMany({ where: { businessId, status: "active" }, select: { id: true, contact: true }, orderBy: { id: "asc" } });
    const out: { who: string; to: { toAccountId: string } | { toEmail: string } }[] = [{ who: "owner", to: { toAccountId: accountId } }];
    const owner = await this.prisma.account.findUnique({ where: { id: accountId }, select: { contact: true } });
    const seen = new Set<string>([(owner?.contact ?? "").trim().toLowerCase()]);
    for (const l of logins) {
      const a = (l.contact ?? "").trim().toLowerCase();
      if (!a.includes("@") || seen.has(a)) continue;
      seen.add(a);
      out.push({ who: l.id, to: { toEmail: l.contact as string } });
    }
    return out;
  }

  private async sendLink(link: { id: string; slug: string }, d: DateRow): Promise<number> {
    let n = 0;
    for (const m of await this.team(d.businessId, d.accountId)) {
      const out = await this.notices.send(undefined, {
        template: "team-date", ...m.to, ownerAccountId: d.accountId, key: `team-date:${link.id}:${m.who}`,
        data: { name: "there", for: d.name, date: dayText(new Date(`${d.date}T12:00:00Z`), "UTC"), business: d.business, link: `${this.site()}/t/${link.slug}` },
      }).catch((e: unknown) => { this.log.error(`team link mail failed: ${String(e)}`); return null; });
      if (out?.status === "queued") n++;
    }
    return n;
  }

  /** The day before: the owner is asked to approve, once for each date, unless it is approved already. Answers how many were queued. */
  async askApprovers(now: Date): Promise<number> {
    const target = addDays(todayIn(now, ZONE), 1);
    let queued = 0;
    for (const d of await this.dates(target)) {
      const link = await this.linkFor(d);
      if (!link || link.approverAt) continue;
      const key = `${d.personId}:${d.kind}:${d.date.slice(0, 4)}`;
      const done = await this.prisma.approvedDate.findFirst({ where: { businessId: d.businessId, key }, select: { id: true } });
      if (!done) {
        const owner = await this.notices.send(undefined, {
          template: "team-approve", toAccountId: d.accountId, ownerAccountId: d.accountId, key: `team-approve:${link.id}`,
          data: {
            name: "there", for: d.name, date: dayText(new Date(`${d.date}T12:00:00Z`), "UTC"), business: d.business, link: `${this.site()}/app/pro/people`,
          },
        }).catch((e: unknown) => { this.log.error(`team approve mail failed: ${String(e)}`); return null; });
        if (owner?.status === "queued") queued++;
      }
      await this.prisma.teamDateLink.updateMany({ where: { id: link.id, approverAt: null }, data: { approverAt: this.clock.now() } });
    }
    return queued;
  }

  // ---- the colleague's side: no account

  private async open(slug: string, address: string | null) {
    if (!SLUG.test(slug)) throw AppError.notFound("No such link.");
    await this.limits.take("team-look", this.limits.keyOf(address), 60, 60);
    const link = await this.prisma.teamDateLink.findUnique({ where: { slug }, include: { business: { select: { business: true, name: true } } } });
    if (!link) throw AppError.notFound("No such link.");
    const wish = await this.prisma.approvedDate.findFirst({ where: { businessId: link.businessId, key: link.key }, select: { id: true } });
    const today = todayIn(this.clock.now(), ZONE);
    const day = link.day.toISOString().slice(0, 10);
    return { link, open: !wish && today < day };
  }

  /** E-302: who the words are for, whose business asks, the day, and whether the link still takes words (it closes when the date is approved or reached). */
  async view(slug: string, address: string | null): Promise<TeamDateLinkView> {
    const { link, open } = await this.open(slug, address);
    const [n] = await this.prisma.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS n FROM team_date_message WHERE "linkId" = ${link.id}::uuid`;
    const first = (link.forName.trim().split(/\s+/)[0] ?? "").trim();
    return { forName: first || link.forName, business: (link.business.business ?? link.business.name ?? "").trim(), day: link.day.toISOString().slice(0, 10), open, count: n?.n ?? 0 };
  }

  /** E-303: one set of words from a colleague (first name and up to 280 characters). The link holds at most 12; nothing else of the wish is shown. */
  async add(slug: string, body: { name: unknown; words: unknown }, address: string | null): Promise<TeamDateMessageAdded> {
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
    if (!name || name.length > NAME_MAX || /[\p{Cc}\p{Cf}<>]/u.test(name)) throw AppError.validation({ name: `Your first name, up to ${NAME_MAX} letters.` });
    const words = typeof body.words === "string" ? body.words.replace(/\r\n?/g, "\n").trim() : "";
    if (!words) throw AppError.validation({ words: "Add a few words." });
    if ([...words].length > GIFT_WORDS_MAX) throw AppError.validation({ words: `Up to ${GIFT_WORDS_MAX} characters. Yours is ${[...words].length}.` });
    if (/[\p{Cc}\p{Cf}]/u.test(words.replace(/\n/g, " "))) throw AppError.validation({ words: "Words only, please: no hidden or control characters." });
    const { link, open } = await this.open(slug, address);
    if (!open) throw AppError.conflict("link_closed", "This link has closed. The wish is made or its day has come.");
    // a full link answers 409 before any limit is counted
    const [held] = await this.prisma.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS n FROM team_date_message WHERE "linkId" = ${link.id}::uuid`;
    if ((held?.n ?? 0) >= GIFT_WORDS_PER_WISH) throw AppError.conflict("words_full", `This wish holds at most ${GIFT_WORDS_PER_WISH} sets of words from the team.`);
    await this.limits.take("team-add", this.limits.keyOf(address), TEAM_ADDS_PER_ADDRESS_PER_HOUR, 3600);
    await this.limits.take("team-add-addr-link", this.limits.keyOf(address, slug), TEAM_ADDS_PER_LINK_PER_ADDRESS_PER_HOUR, 3600);
    await this.limits.take("team-add-link", this.limits.keyOf(slug), GATHER_ASKS_PER_LINK_PER_DAY, 86_400);
    const id = this.ids.id();
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM team_date_link WHERE id = ${link.id}::uuid FOR UPDATE`;
      const [n] = await tx.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS n FROM team_date_message WHERE "linkId" = ${link.id}::uuid`;
      if ((n?.n ?? 0) >= GIFT_WORDS_PER_WISH) throw AppError.conflict("words_full", `This wish holds at most ${GIFT_WORDS_PER_WISH} sets of words from the team.`);
      await tx.teamDateMessage.create({ data: { id, linkId: link.id, fromName: name.split(/\s+/)[0] ?? name, words, createdAt: this.clock.now() } });
    });
    return { id };
  }
}
