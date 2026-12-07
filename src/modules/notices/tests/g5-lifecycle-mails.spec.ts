import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { PrismaService } from "../../../common/db/prisma.service";
import { UuidV7Maker } from "../../../common/ids/uuidv7";
import { createTestApp, TestApp } from "../../../../test/kit/app";
import { RUN, testSlug } from "../../../../test/kit/unique";
import { JobsService } from "../../jobs/jobs.service";
import { LifecycleMailsService, SWEEP_KEY } from "../lifecycle-mails.service";
import { NoticesService } from "../notices.service";

const ROOT = join(__dirname, "../../../..");
const ids = new UuidV7Maker();
const H = 3_600_000;
const D = 24 * H;
/** 09:00 in Lagos on 10 March 2030. */
const NOW = new Date("2030-03-10T08:00:00.000Z");
let n = 0;
const address = () => `g5-${RUN}-${Date.now()}-${++n}@example.test`;

/** G5: the mails that follow time and state fire once, at the right time, never twice, never to an erased account. */
describe("G5 lifecycle mails", () => {
  let t: TestApp;
  let db: PrismaService;
  let mails: LifecycleMailsService;
  let notices: NoticesService;
  let jobs: JobsService;

  beforeAll(async () => {
    t = await createTestApp({ now: NOW });
    db = t.app.get(PrismaService);
    mails = t.app.get(LifecycleMailsService);
    notices = t.app.get(NoticesService);
    jobs = t.app.get(JobsService);
    notices.registerAll();
    mails.registerAll();
    const r = spawnSync(process.execPath, [join(ROOT, "scripts/seed.mjs")], { cwd: ROOT, env: process.env, encoding: "utf8" });
    if (r.status !== 0) throw new Error(`seed failed: ${r.stderr}`);
  });
  afterAll(() => t.close());
  beforeEach(() => t.clock.set(NOW));

  async function account(over: { name?: string; erased?: boolean } = {}) {
    const id = ids.next();
    const email = address();
    await db.account.create({ data: { id, sides: ["person"], lastSide: "person", name: over.name ?? "Ada", contact: email, ...(over.erased ? { erasedAt: NOW } : {}) } });
    return { id, email };
  }
  async function pass(accountId: string, from: Date, until: Date, state: "active" | "refunded" = "active") {
    const payId = ids.next();
    await db.payment.create({
      data: { id: payId, accountId, purpose: "pass", lines: [], amountKobo: 1n, currency: "NGN", priceBookVersion: 1, status: "succeeded", provider: "paystack", providerReference: `fw-${payId}`, idempotencyKey: `k-${payId}`, options: {} },
    });
    await db.passMembership.create({ data: { id: ids.next(), accountId, paymentId: payId, state, since: from, validUntil: until.toISOString() } });
  }
  const date = (accountId: string, name: string, day: string) => db.dateRow.create({ data: { id: ids.next(), accountId, name, who: "Family", what: "Birthday", date: new Date(`${day}T00:00:00Z`) } });
  /** Sends every queued delivery whose key starts with the prefix, and answers the emails that went to the address. */
  async function flush(prefix: string, to: string) {
    const rows = await db.messageDelivery.findMany({ where: { idempotencyKey: { startsWith: prefix }, status: "queued" } });
    for (const r of rows) await notices.deliverNow(r.id);
    return t.email.sent.filter((e) => e.to === to);
  }

  describe("date reminders (Pass)", () => {
    it("7 days and 1 day before, once each, with a notice on the date row that the dates page reads", async () => {
      const a = await account();
      await pass(a.id, new Date(NOW.getTime() - D), new Date(NOW.getTime() + 60 * D));
      const row = await date(a.id, "Tunde", "1990-03-17");
      expect(await mails.dateReminders(NOW)).toBe(1);
      expect(await mails.dateReminders(NOW)).toBe(0); // a second run the same day sends nothing more
      let got = await flush(`date-reminder:${row.id}`, a.email);
      expect(got).toHaveLength(1);
      expect(got[0].subject).toBe("Tunde's birthday is in 7 days");
      expect(got[0].text).toContain("Start the wish for Tunde here:");
      expect(got[0].text).toContain("/app/new?for=Tunde");
      expect(got[0].listUnsubscribe).toBeTruthy(); // a mutable message
      const notice = await db.notice.findMany({ where: { dateRowId: row.id } });
      expect(notice).toHaveLength(1);
      expect(notice[0]).toMatchObject({ kind: "date_reminder_7d", accountId: a.id, status: "sent" });
      // six days later: nothing is due; the next day, the 1-day reminder
      t.clock.set(new Date(NOW.getTime() + 5 * D));
      expect(await mails.dateReminders(t.clock.now())).toBe(0);
      t.clock.set(new Date(NOW.getTime() + 6 * D));
      expect(await mails.dateReminders(t.clock.now())).toBe(1);
      expect(await mails.dateReminders(t.clock.now())).toBe(0);
      got = await flush(`date-reminder:${row.id}`, a.email);
      expect(got).toHaveLength(2);
      expect(got[1].subject).toBe("Tunde's birthday is in 1 day");
      expect((await db.notice.findMany({ where: { dateRowId: row.id }, orderBy: { id: "asc" } })).map((x) => x.kind)).toEqual(["date_reminder_7d", "date_reminder_1d"]);
    });

    it("says so, and links it, when a wish for that person is already started", async () => {
      const a = await account();
      await pass(a.id, new Date(NOW.getTime() - D), new Date(NOW.getTime() + 60 * D));
      const row = await date(a.id, "Kemi", "1985-03-17");
      const wishId = ids.next();
      await db.wish.create({ data: { id: wishId, accountId: a.id, status: "draft", kind: "birthday", occasion: "birthday", styleSlug: "golden", timeZone: "Africa/Lagos", name: "kemi" } as never });
      await mails.dateReminders(NOW);
      const got = await flush(`date-reminder:${row.id}`, a.email);
      expect(got).toHaveLength(1);
      expect(got[0].text).toContain("You have already started a wish for Kemi. Open it here:");
      expect(got[0].text).toContain(`/app/wishes/${wishId}`);
    });

    it("none without a live Pass, after the Pass ends, for a refunded Pass or an erased account", async () => {
      const none = await account();
      const ended = await account();
      await pass(ended.id, new Date(NOW.getTime() - 40 * D), new Date(NOW.getTime() - D));
      const refunded = await account();
      await pass(refunded.id, new Date(NOW.getTime() - D), new Date(NOW.getTime() + 60 * D), "refunded");
      const erased = await account({ erased: true });
      await pass(erased.id, new Date(NOW.getTime() - D), new Date(NOW.getTime() + 60 * D));
      const rows = [];
      for (const a of [none, ended, refunded, erased]) rows.push(await date(a.id, "Zed", "1990-03-17"));
      expect(await mails.dateReminders(NOW)).toBe(0);
      expect(await db.messageDelivery.count({ where: { OR: rows.map((r) => ({ idempotencyKey: { startsWith: `date-reminder:${r.id}` } })) } })).toBe(0);
    });

    it("the hourly job waits for 09:00 in Lagos, and only then sends", async () => {
      const a = await account();
      await pass(a.id, new Date(NOW.getTime() - D), new Date(NOW.getTime() + 60 * D));
      const row = await date(a.id, "Early", "1990-03-17");
      await mails.scheduleSweeps();
      t.clock.set(new Date("2030-03-10T07:00:00.000Z")); // 08:00 in Lagos
      await jobs.runDue(100, [SWEEP_KEY]);
      expect(await db.messageDelivery.count({ where: { idempotencyKey: { startsWith: `date-reminder:${row.id}` } } })).toBe(0);
      t.clock.set(new Date("2030-03-10T09:30:00.000Z"));
      await jobs.runDue(100, [SWEEP_KEY]);
      t.clock.set(new Date("2030-03-10T10:30:00.000Z"));
      await jobs.runDue(100, [SWEEP_KEY]);
      expect(await db.messageDelivery.count({ where: { idempotencyKey: { startsWith: `date-reminder:${row.id}` } } })).toBe(1);
    });

    it("a 29 February date is reminded 7 days before 28 February in a year with none", async () => {
      const a = await account();
      await pass(a.id, new Date("2031-02-01T00:00:00Z"), new Date("2032-02-01T00:00:00Z"));
      const row = await date(a.id, "Leap", "2000-02-29");
      expect(await mails.dateReminders(new Date("2031-02-21T08:00:00.000Z"))).toBe(1);
      expect(await db.messageDelivery.count({ where: { idempotencyKey: { startsWith: `date-reminder:${row.id}:7:2031-02-28` } } })).toBe(1);
    });
  });

  describe("anniversary of a resting wish", () => {
    it("sends the sender the wake link once a year; none for a wish that is not resting", async () => {
      const a = await account();
      const mk = async (status: string, name: string) => {
        const id = ids.next();
        await db.wish.create({
          data: { id, accountId: a.id, status, kind: "birthday", occasion: "birthday", styleSlug: "golden", timeZone: "Africa/Lagos", name, openedAt: new Date("2028-03-10T10:00:00Z"), endsAt: new Date("2028-03-17T10:00:00Z") } as never,
        });
        await db.wishLink.create({ data: { id: ids.next(), slug: testSlug(), wishId: id, active: true } });
        return id;
      };
      const resting = await mk("resting", "Tunde");
      await mk("live", "Live one");
      expect(await mails.anniversaries(NOW)).toBe(1);
      expect(await mails.anniversaries(NOW)).toBe(0);
      const got = await flush(`anniversary:${resting}`, a.email);
      expect(got).toHaveLength(1);
      expect(got[0].subject).toBe("The wish for Tunde has an anniversary");
      expect(got[0].text).toContain("first opened 2 years ago today");
      expect(got[0].text).toMatch(/\/w\/[A-Za-z0-9_-]+/);
      expect(await db.notice.count({ where: { wishId: resting, kind: "anniversary" } })).toBe(1);
      t.clock.set(new Date(NOW.getTime() + 365 * D));
      expect(await mails.anniversaries(t.clock.now())).toBe(1); // the next year is a new mail
    });
  });

  describe("Pass ends soon and ended", () => {
    it("one mail each, once, for the last Pass of an account; a refunded Pass and an erased account get none", async () => {
      const a = await account();
      await pass(a.id, new Date(NOW.getTime() - 300 * D), new Date(NOW.getTime() + 6 * D));
      const far = await account();
      await pass(far.id, new Date(NOW.getTime() - D), new Date(NOW.getTime() + 60 * D));
      const refunded = await account();
      await pass(refunded.id, new Date(NOW.getTime() - 300 * D), new Date(NOW.getTime() + 6 * D), "refunded");
      const erased = await account({ erased: true });
      await pass(erased.id, new Date(NOW.getTime() - 300 * D), new Date(NOW.getTime() + 6 * D));
      const first = await mails.passNotices(NOW);
      expect(first.passSoon).toBe(1);
      expect((await mails.passNotices(NOW)).passSoon).toBe(0);
      let got = await flush(`pass-ends-soon:${a.id}`, a.email);
      expect(got).toHaveLength(1);
      expect(got[0].subject).toMatch(/^Your Pass ends on /);
      expect(await db.notice.count({ where: { accountId: a.id, kind: "pass_ends_soon" } })).toBe(1);
      expect(await db.messageDelivery.count({ where: { idempotencyKey: { startsWith: `pass-ends-soon:${far.id}` } } })).toBe(0);
      expect(await db.messageDelivery.count({ where: { idempotencyKey: { in: [`pass-ends-soon:${refunded.id}`, `pass-ends-soon:${erased.id}`] } } })).toBe(0);
      t.clock.set(new Date(NOW.getTime() + 8 * D));
      expect((await mails.passNotices(t.clock.now())).passEnded).toBe(1);
      expect((await mails.passNotices(t.clock.now())).passEnded).toBe(0);
      got = await flush(`pass-ended:${a.id}`, a.email);
      expect(got.map((e) => e.subject)).toContain("Your Pass has ended");
      expect(await db.notice.count({ where: { accountId: a.id, kind: "pass_ended" } })).toBe(1);
    });
  });

  describe("plan renews soon and lapsed", () => {
    it("one mail each for a monthly plan; none for a plan with a long way to run", async () => {
      const a = await account({ name: "Owner" });
      const b = await db.business.create({ data: { id: ids.next(), accountId: a.id, name: "Studio G5", plan: "starter", renews: new Date(NOW.getTime() + 5 * D), allowance: 10 } });
      const farAcct = await account();
      await db.business.create({ data: { id: ids.next(), accountId: farAcct.id, name: "Far", plan: "studio", renews: new Date(NOW.getTime() + 25 * D), allowance: 10 } });
      expect((await mails.planNotices(NOW)).planSoon).toBe(1);
      expect((await mails.planNotices(NOW)).planSoon).toBe(0);
      let got = await flush(`plan-renewal:${b.id}`, a.email);
      expect(got).toHaveLength(1);
      expect(got[0].text).toContain("Your plan for Studio G5 runs out on");
      t.clock.set(new Date(NOW.getTime() + 6 * D));
      expect((await mails.planNotices(t.clock.now())).planEnded).toBe(1);
      expect((await mails.planNotices(t.clock.now())).planEnded).toBe(0);
      got = await flush(`plan-ended:${b.id}`, a.email);
      expect(got.map((e) => e.subject)).toContain("Your plan has ended");
      expect(await db.notice.count({ where: { accountId: a.id, kind: { in: ["plan_renewal", "plan_ended"] } } })).toBe(2);
      expect(await db.messageDelivery.count({ where: { idempotencyKey: { startsWith: `plan-renewal:` }, vars: { path: ["data", "business"], equals: "Far" } } })).toBe(0);
    });
  });

  describe("before a wish rests: the video offer to both people", () => {
    const wish = async (accountId: string, over: Record<string, unknown> = {}) => {
      const id = ids.next();
      await db.wish.create({
        data: { id, accountId, status: "live", kind: "birthday", occasion: "birthday", styleSlug: "golden", timeZone: "Africa/Lagos", name: "Tunde", openedAt: new Date(NOW.getTime() - 4 * D), endsAt: new Date(NOW.getTime() + 2 * D), ...over } as never,
      });
      await db.wishLink.create({ data: { id: ids.next(), slug: testSlug(), wishId: id, active: true } });
      return id;
    };
    const rest = async (wishId: string) => {
      await jobs.schedule("send-notice", NOW, wishId);
      await jobs.runDue(100, [wishId]);
    };

    it("the resting mail offers to make the video file, and the receiver (when the sender gave an address) is told too", async () => {
      const a = await account();
      const wid = await wish(a.id);
      const receiver = address();
      await db.publishRequest.create({ data: { id: ids.next(), wishId: wid, level: "now_showing", consentConfirmed: true, screening: "pass", status: "approved", receiverEmail: receiver } as never });
      await rest(wid);
      const sender = await flush(`resting:${wid}`, a.email);
      expect(sender).toHaveLength(1);
      expect(sender[0].text).toContain("make the wish into a video file");
      expect(sender[0].text).toContain(`/app/wishes/${wid}`);
      const theirs = await flush(`resting-receiver:${wid}`, receiver);
      expect(theirs).toHaveLength(1);
      expect(theirs[0].text).toMatch(/rests on/);
      expect(theirs[0].text).toMatch(/\/w\//);
    });

    it("says the video is ready to download when the wish has one", async () => {
      const a = await account();
      const wid = await wish(a.id);
      const fileId = ids.next();
      await db.storedFile.create({ data: { id: fileId, ownerAccountId: a.id, purpose: "render", status: "ready", contentType: "video/mp4", bytes: 10n, objectKey: `g5/${fileId}`, variants: [], driver: "r2" } as never });
      await db.renderJob.create({ data: { id: ids.next(), wishId: wid, kind: "keepsake_export", status: "done", outputFileId: fileId, width: 1080, height: 1920, seconds: 10 } });
      await rest(wid);
      const sender = await flush(`resting:${wid}`, a.email);
      expect(sender[0].text).toContain("The wish is ready as a video file");
    });
  });

  describe("the receipt is a plain record", () => {
    it("has the lockup, the details and the total, no hero picture, no link row and no List-Unsubscribe", async () => {
      const a = await account();
      const r = await notices.send(undefined, {
        template: "receipt", toAccountId: a.id, key: `g5-receipt-${ids.next()}`,
        data: { name: "Ada", amount: "NGN 12,500.00", items: "Moment ticket: NGN 11,628.00\nVAT included in this amount: NGN 872.00", reference: "fw-g5-ref", when: "10 March 2030, 09:00", method: "Card" },
      });
      if (r.status !== "queued") throw new Error("not queued");
      await notices.deliverNow(r.deliveryId);
      const m = t.email.lastTo(a.email)!;
      expect(m.html).toContain("Total paid");
      expect(m.html).toContain("₦12,500");
      expect(m.html).toContain("fw-g5-ref");
      expect(m.html).toContain("VAT included in this amount");
      expect(m.html).not.toContain("/email/hero-receipt.png");
      expect(m.html).not.toContain("/how");
      expect(m.html).toContain("/email/lockup.png");
      expect(m.listUnsubscribe).toBeUndefined();
    });
  });
});
