import { Inject, Injectable, Logger, OnApplicationBootstrap, OnModuleInit } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../common/db/prisma.service";
import { ENV } from "../../common/env/env.module";
import type { Env } from "../../common/env/env";
import { Clock } from "../../common/ports/clock.port";
import { daysInMonth } from "../../common/time/time";
import { nextOccurrence, todayIn } from "../dates/calendar";
import { JobContext, JobResult, JobsService } from "../jobs/jobs.service";
import { NoticesService } from "./notices.service";
import { dayText } from "./zoned";

const ZONE = "Africa/Lagos";
const HOUR = 3_600_000;
const DAY = 24 * HOUR;
/** The hour (Lagos) from which the day's lifecycle mails go. */
export const MAILS_HOUR = 9;
/** How far back an "ended" mail still goes (an end long before the first run is old news). */
const ENDED_WINDOW = 30 * DAY;
const SOON = 7 * DAY;
/** The one job row of each kind that carries the sweep (jobs.registerSubject, so a bundle that registers the kind itself is not replaced). */
export const SWEEP_KEY = "g5-mails:daily";
const MONTHLY = ["starter", "studio"];

/** The calendar day n days after a "YYYY-MM-DD" day. */
function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}

/** The [month, day] pairs a day of the year can be kept under: 28 February in a year with no 29 February also catches 29 February. */
function monthDays(day: string): [number, number][] {
  const y = Number(day.slice(0, 4));
  const m = Number(day.slice(5, 7));
  const d = Number(day.slice(8, 10));
  const out: [number, number][] = [[m, d]];
  if (m === 2 && d === 28 && daysInMonth(y, 2) === 28) out.push([2, 29]);
  return out;
}

const pairs = (list: [number, number][]) => Prisma.join(list.map(([m, d]) => Prisma.sql`(${m}::int, ${d}::int)`));

/**
 * G5: the mails that follow time and state, sent by one sweep that runs every hour and acts from 09:00 in Lagos:
 *  - date reminders: for each date in People and dates of an account that holds a Pass, a notice and an email 7 days and 1 day before;
 *  - the anniversary of a resting wish (the day it first opened, each year), with the link that wakes it;
 *  - Pass ends soon (7 days) and Pass ended; Pro plan runs out soon (7 days) and plan ended.
 * Every mail has a key that names what it is about (the date row and day, the wish and year, the Pass end, the plan's renewal), so a
 * second run, a replay or a late run sends nothing twice. An erased account gets nothing (notices.send skips it).
 */
@Injectable()
export class LifecycleMailsService implements OnModuleInit, OnApplicationBootstrap {
  private readonly log = new Logger("lifecycle-mails");

  constructor(
    private readonly prisma: PrismaService,
    private readonly clock: Clock,
    private readonly jobs: JobsService,
    private readonly notices: NoticesService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  onModuleInit(): void {
    if (process.env.NODE_ENV === "test") return;
    this.registerAll();
  }

  registerAll(): void {
    this.jobs.registerSubject("pass-period", "g5-mails:", (c) => this.passJob(c));
    this.jobs.registerSubject("plan-period", "g5-mails:", (c) => this.planJob(c));
  }

  async scheduleSweeps(): Promise<void> {
    const now = this.clock.now();
    await this.jobs.schedule("pass-period", now, SWEEP_KEY);
    await this.jobs.schedule("plan-period", now, SWEEP_KEY);
  }

  onApplicationBootstrap(): void {
    if (process.env.NODE_ENV === "test") return;
    this.scheduleSweeps().catch((e: unknown) => this.log.error(`could not schedule the lifecycle mails: ${String(e)}`));
  }

  private early(now: Date): boolean {
    const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", hourCycle: "h23" }).format(now));
    return h < MAILS_HOUR;
  }

  async passJob(c: JobContext): Promise<JobResult> {
    const again = new Date(c.now.getTime() + HOUR);
    if (this.early(c.now)) return { skipped: true, again };
    const reminders = await this.dateReminders(c.now);
    const anniversaries = await this.anniversaries(c.now);
    const pass = await this.passNotices(c.now);
    return { changed: { reminders, anniversaries, ...pass }, again };
  }

  async planJob(c: JobContext): Promise<JobResult> {
    const again = new Date(c.now.getTime() + HOUR);
    if (this.early(c.now)) return { skipped: true, again };
    return { changed: await this.planNotices(c.now), again };
  }

  private site(): string {
    return this.env.PUBLIC_SITE_URL.replace(/\/+$/, "");
  }

  /** The date reminders due today: 7 days and 1 day before, for accounts whose Pass is live now. Answers how many were queued. */
  async dateReminders(now: Date): Promise<number> {
    const today = todayIn(now, ZONE);
    let queued = 0;
    for (const n of [7, 1] as const) {
      const target = addDays(today, n);
      const rows = await this.prisma.$queryRaw<{ id: string; accountId: string; name: string | null; what: string | null; d: string; an: string | null }[]>`
        SELECT r.id::text AS id, r."accountId"::text AS "accountId", r.name, r.what, r.date::text AS d, a.name AS an
          FROM date_row r JOIN account a ON a.id = r."accountId" AND a."erasedAt" IS NULL
         WHERE r.date IS NOT NULL AND (r.date <= ${today}::date OR r.date = ${target}::date)
           AND (extract(month FROM r.date)::int, extract(day FROM r.date)::int) IN (${pairs(monthDays(target))})
           AND EXISTS (SELECT 1 FROM pass_membership pm WHERE pm."accountId" = r."accountId" AND pm.state = 'active' AND pm.since <= ${now}
                          AND (pm."validUntil" #>> '{}')::timestamptz > ${now})`;
      for (const r of rows) {
        if (nextOccurrence(r.d, today).days !== n) continue;
        const who = r.name?.trim();
        if (!who) continue;
        const start = await this.prisma.wish.findFirst({
          where: { accountId: r.accountId, erasedAt: null, status: { in: ["draft", "sealed"] }, name: { equals: who, mode: "insensitive" } },
          orderBy: { createdAt: "desc" }, select: { id: true },
        });
        const link = start ? `${this.site()}/app/wishes/${start.id}` : `${this.site()}/app/new?for=${encodeURIComponent(who)}&what=${encodeURIComponent(r.what ?? "")}`;
        const out = await this.notices.send(undefined, {
          template: "date-reminder", toAccountId: r.accountId, key: `date-reminder:${r.id}:${n}:${target}`,
          data: {
            name: r.an?.trim() || "there", for: who, what: r.what?.trim().toLowerCase() || "day", days: n === 1 ? "1 day" : "7 days", date: dayText(new Date(`${target}T12:00:00Z`), "UTC"), link,
            lead: start ? `You have already started a wish for ${who}. Open it here:` : `Start the wish for ${who} here:`,
          },
          notice: { kind: n === 7 ? "date_reminder_7d" : "date_reminder_1d", dateRowId: r.id },
        });
        if (out.status === "queued") queued++;
      }
    }
    return queued;
  }

  /** The anniversary of every resting wish whose first opening fell on today's day of the year, a year or more ago. */
  async anniversaries(now: Date): Promise<number> {
    const today = todayIn(now, ZONE);
    const year = Number(today.slice(0, 4));
    const rows = await this.prisma.$queryRaw<{ id: string; accountId: string; name: string | null; an: string | null; oy: number; slug: string | null }[]>`
      SELECT w.id::text AS id, w."accountId"::text AS "accountId", w.name, a.name AS an, extract(year FROM w."openedAt" AT TIME ZONE ${ZONE})::int AS oy,
             (SELECT l.slug FROM wish_link l WHERE l."wishId" = w.id ORDER BY l.active DESC, l."createdAt" DESC LIMIT 1) AS slug
        FROM wish w JOIN account a ON a.id = w."accountId" AND a."erasedAt" IS NULL
       WHERE w.status = 'resting' AND w."erasedAt" IS NULL AND w."openedAt" IS NOT NULL
         AND (extract(month FROM w."openedAt" AT TIME ZONE ${ZONE})::int, extract(day FROM w."openedAt" AT TIME ZONE ${ZONE})::int) IN (${pairs(monthDays(today))})
         AND extract(year FROM w."openedAt" AT TIME ZONE ${ZONE})::int < ${year}::int`;
    let queued = 0;
    for (const w of rows) {
      if (!w.slug) continue;
      const years = year - w.oy;
      const out = await this.notices.send(undefined, {
        template: "anniversary", toAccountId: w.accountId, wishId: w.id, key: `anniversary:${w.id}:${year}`,
        data: { name: w.an?.trim() || "there", for: w.name?.trim() || "them", years: years === 1 ? "1 year" : `${years} years`, link: `${this.site()}/w/${w.slug}` },
        notice: { kind: "anniversary" },
      });
      if (out.status === "queued") queued++;
    }
    return queued;
  }

  /** Pass ends soon (the last Pass of the account ends within 7 days) and Pass ended (it ended in the last 30 days), once for each end. */
  async passNotices(now: Date): Promise<{ passSoon: number; passEnded: number }> {
    const rows = await this.prisma.$queryRaw<{ accountId: string; last: Date; an: string | null }[]>`
      SELECT pm."accountId"::text AS "accountId", max((pm."validUntil" #>> '{}')::timestamptz) AS last, max(a.name) AS an
        FROM pass_membership pm JOIN account a ON a.id = pm."accountId" AND a."erasedAt" IS NULL
       WHERE pm.state = 'active' AND pm."accountId" IS NOT NULL AND pm."validUntil" IS NOT NULL
       GROUP BY pm."accountId"
      HAVING max((pm."validUntil" #>> '{}')::timestamptz) > ${new Date(now.getTime() - ENDED_WINDOW)}
         AND max((pm."validUntil" #>> '{}')::timestamptz) <= ${new Date(now.getTime() + SOON)}`;
    let passSoon = 0;
    let passEnded = 0;
    for (const r of rows) {
      const over = r.last.getTime() <= now.getTime();
      const out = await this.notices.send(undefined, {
        template: over ? "pass-ended" : "pass-ends-soon", toAccountId: r.accountId, key: `${over ? "pass-ended" : "pass-ends-soon"}:${r.accountId}:${r.last.toISOString()}`,
        data: { name: r.an?.trim() || "there", date: dayText(r.last, ZONE) },
        notice: { kind: over ? "pass_ended" : "pass_ends_soon" },
      });
      if (out.status === "queued") { if (over) passEnded++; else passSoon++; }
    }
    return { passSoon, passEnded };
  }

  /** Plan runs out soon (a monthly plan's end is within 7 days) and plan ended (it ran out in the last 30 days), once for each month. */
  async planNotices(now: Date): Promise<{ planSoon: number; planEnded: number }> {
    const rows = await this.prisma.business.findMany({
      where: {
        plan: { in: MONTHLY }, accountId: { not: null },
        renews: { gt: new Date(now.getTime() - ENDED_WINDOW), lte: new Date(now.getTime() + SOON) },
      },
      select: { id: true, accountId: true, name: true, business: true, plan: true, renews: true, account: { select: { name: true } } },
    });
    let planSoon = 0;
    let planEnded = 0;
    for (const b of rows) {
      if (!b.accountId || !b.renews) continue;
      const over = b.renews.getTime() <= now.getTime();
      const template = over ? "plan-ended" : "plan-renewal";
      const out = await this.notices.send(undefined, {
        template, toAccountId: b.accountId, key: `${template}:${b.id}:${b.renews.toISOString()}`,
        data: { name: b.account?.name?.trim() || "there", business: b.name?.trim() || b.business?.trim() || "your business", plan: b.plan ?? "", date: dayText(b.renews, ZONE) },
        notice: { kind: over ? "plan_ended" : "plan_renewal" },
      });
      if (out.status === "queued") { if (over) planEnded++; else planSoon++; }
    }
    return { planSoon, planEnded };
  }
}
