import { boot } from "../../concierge/tests/kit";
import { WishesService } from "../../wishes/wishes.service";
import { WishLifecycleService } from "../../wishes/wish-lifecycle.service";
import { JobsService } from "../../jobs/jobs.service";
import { NoticesService } from "../notices.service";
import { TEMPLATES, TEMPLATE_KEYS, fill, fillSubject } from "../catalog";
import { renderEmailHtml } from "../email-layout";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const DAY = 86_400_000;
const NOW = new Date("2030-03-10T08:00:00.000Z");
const SITE = "https://site.example";
const rows = (JSON.parse(readFileSync(join(__dirname, "../../../../prisma/seed-data/MessageTemplate.json"), "utf8")) as { rows: { key: keyof typeof TEMPLATES; subject: string; body: string }[] }).rows;
const SAMPLE: Record<string, string> = {
  name: "Ada", for: "Tunde", date: "14 March 2031", link: `${SITE}/w/abc`, code: "482915", business: "Studio", allowed: "3", used: "5", month: "December 2026", last4: "4821",
  bank: "Bank", count: "4", subject: "Hello", text: "Thanks.", amount: "NGN 100", items: "A wish", reference: "R1", what: "birthday", days: "7 days", lead: "Start:", years: "2 years", plan: "starter",
  video: "A video file is ready.", ask: "A question", when: "Soon", from: "Ada", wish_link: `${SITE}/w/abc`, take_down_link: `${SITE}/receiver/t?choice=take-down`,
};
const html = (k: keyof typeof TEMPLATES, over: Record<string, string> = {}) => {
  const data = { ...Object.fromEntries(TEMPLATES[k].allowed.map((n) => [n, SAMPLE[n]])), ...over };
  const r = rows.find((x) => x.key === k)!;
  return renderEmailHtml({ template: k, subject: fillSubject(r.subject, data), text: fill(r.body, data), data, siteUrl: SITE });
};
const visible = (h: string) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

describe("FB08 emails", () => {
  let k: Awaited<ReturnType<typeof boot>>;
  beforeAll(async () => {
    k = await boot("fb08", NOW);
    k.t.app.get(NoticesService).registerAll();
  });
  afterAll(() => k.t.close());
  beforeEach(() => k.t.clock.set(NOW));

  async function sealed(opensAt: Date, ticket: "moment" | "keepsake" = "moment") {
    const u = await k.account();
    await k.db.account.update({ where: { id: u.id }, data: { name: "Ada" } });
    const wishes = k.t.app.get(WishesService);
    const d = await k.t.http().post("/v1/wishes").set("Authorization", u.auth).send({ from: "Ada", kind: "love", name: "Chidi", occasion: "birthday", studio: "", style: "noir" });
    expect(d.status).toBe(201);
    const s = await k.t.http().patch(`/v1/wishes/${d.body.id}`).set("Authorization", u.auth).send({ version: d.body.version, content: { letter: { paras: ["Happy birthday."] } } });
    expect(s.status).toBe(200);
    await wishes.fulfilTicket(d.body.id, ticket);
    const v = (await k.db.wish.findUniqueOrThrow({ where: { id: d.body.id } })).version;
    const r = await k.t.http().post(`/v1/wishes/${d.body.id}/seal`).set("Authorization", u.auth).send({ version: v, opensAt: opensAt.toISOString() });
    expect(r.status).toBe(200);
    return { u, id: d.body.id as string };
  }
  const rowsOf = (id: string, tpl: string) => k.db.messageDelivery.findMany({ where: { templateKey: tpl, idempotencyKey: { contains: id } } });

  it("sealed, opens, opened are queued: one outbox row after each step, once only", async () => {
    const jobs = k.t.app.get(JobsService);
    const life = k.t.app.get(WishLifecycleService);
    const open = new Date(NOW.getTime() + DAY);
    const { u, id } = await sealed(open);
    expect(await rowsOf(id, "sealed")).toHaveLength(1);
    expect(await rowsOf(id, "opens")).toHaveLength(0);
    k.t.clock.set(new Date(open.getTime() + 60_000));
    await jobs.runDue(100, [id]);
    await jobs.runDue(100, [id]);
    const opens = await rowsOf(id, "opens");
    expect(opens).toHaveLength(1);
    expect(JSON.stringify(opens[0].vars)).toMatch(/\/w\//);
    expect(await rowsOf(id, "opened")).toHaveLength(0);
    for (let i = 0; i < 3; i++) await k.db.$transaction((tx) => life.markOpened(tx, id, k.t.clock.now()));
    expect(await rowsOf(id, "opened")).toHaveLength(1);
    expect(await rowsOf(id, "sealed")).toHaveLength(1);
    expect(await rowsOf(id, "opens")).toHaveLength(1);
    const notices = k.t.app.get(NoticesService);
    const all = [...(await rowsOf(id, "sealed")), ...opens, ...(await rowsOf(id, "opened"))];
    for (const r of all) await notices.deliverNow(r.id);
    const acct = await k.db.account.findUniqueOrThrow({ where: { id: u.id }, select: { contact: true } });
    expect(k.t.email.sent.filter((e) => e.to === acct.contact)).toHaveLength(3);
    expect(await k.db.messageDelivery.count({ where: { id: { in: all.map((r) => r.id) }, status: { notIn: ["queued", "failed"] } } })).toBe(3);
  }, 60_000);

  it("an open by the wish's own sender is a preview; an anonymous or other signed-in open counts", async () => {
    const open = new Date(NOW.getTime() + DAY);
    const mine = async () => {
      k.t.clock.set(NOW);
      const w = await sealed(open);
      k.t.clock.set(new Date(open.getTime() + 60_000));
      await k.t.app.get(JobsService).runDue(100, [w.id]);
      const slug = (await k.db.wishLink.findFirstOrThrow({ where: { wishId: w.id } })).slug;
      return { ...w, slug };
    };
    const post = (slug: string, auth?: string) => { const r = k.t.http().post(`/v1/w/${slug}/opens`).send({}); return auth ? r.set("Authorization", auth) : r; };
    // the sender previews: the wish plays, nothing is recorded, no mail, no term
    const a = await mine();
    const prev = await post(a.slug, a.u.auth);
    expect(prev.status).toBe(200);
    expect(prev.body.state).toBe("open");
    expect(prev.body.content).toBeDefined();
    const row = await k.db.wish.findUniqueOrThrow({ where: { id: a.id } });
    expect(row.openedAt).toBeNull();
    expect(row.endsAt).toBeNull();
    expect(row.status).toBe("sealed");
    expect(await k.db.wishOpen.count({ where: { wishId: a.id } })).toBe(0);
    expect(await rowsOf(a.id, "opened")).toHaveLength(0);
    // an anonymous open counts, once
    expect((await post(a.slug)).status).toBe(200);
    expect((await post(a.slug)).status).toBe(200);
    expect(await rowsOf(a.id, "opened")).toHaveLength(1);
    expect((await k.db.wish.findUniqueOrThrow({ where: { id: a.id } })).openedAt).not.toBeNull();
    // the opened mail's button goes to this wish in the app
    expect(((await rowsOf(a.id, "opened"))[0].vars as { data: { link: string } }).data.link).toMatch(new RegExp(`/app/wishes/${a.id}$`));
    // a signed-in person who is not the sender counts as an open
    const b = await mine();
    const other = await k.account();
    expect((await post(b.slug, other.auth)).status).toBe(200);
    expect(await rowsOf(b.id, "opened")).toHaveLength(1);
    expect(await k.db.wishOpen.count({ where: { wishId: b.id } })).toBeGreaterThan(0);
  }, 60_000);

  it("resting link is app wish page: the first link of the resting mail opens the app, the receiver's mail keeps the public page", async () => {
    const jobs = k.t.app.get(JobsService);
    const life = k.t.app.get(WishLifecycleService);
    const open = new Date(NOW.getTime() + DAY);
    const { id } = await sealed(open);
    k.t.clock.set(new Date(open.getTime() + 60_000));
    await jobs.runDue(100, [id]);
    await k.db.$transaction((tx) => life.markOpened(tx, id, k.t.clock.now()));
    const w = await k.db.wish.findUniqueOrThrow({ where: { id } });
    k.t.clock.set(new Date(w.endsAt!.getTime() - 2 * DAY));
    await jobs.runDue(100, [id]);
    const r = (await rowsOf(id, "resting"))[0];
    expect(r).toBeDefined();
    const data = (r.vars as { data: Record<string, string> }).data;
    expect(data.link).toMatch(new RegExp(`/app/wishes/${id}$`));
    expect(data.link).not.toContain("/w/");
  }, 60_000);

  it("quiet templates: no hero banner and no Home / How it works row except the wish-moment mails", () => {
    const loud = ["sealed", "opens", "opened", "reveal"];
    for (const key of TEMPLATE_KEYS) {
      const h = html(key);
      const hasHero = /\/email\/hero-/.test(h);
      const hasNav = h.includes(`href="${SITE}/how"`);
      if (loud.includes(key)) {
        expect(hasHero).toBe(true);
        expect(hasNav).toBe(true);
      } else {
        expect(`${key} ${hasHero}`).toBe(`${key} false`);
        expect(`${key} ${hasNav}`).toBe(`${key} false`);
        expect(h).not.toContain(`>Home</a>`);
      }
    }
  });

  it("action emails have a button: each key's HTML has an app href", () => {
    const want: Record<string, string> = {
      "login-invite": "/sign-in", "pass-ends-soon": "/app/pass", "pass-ended": "/app/pass", "plan-renewal": "/app/pro/plan", "plan-ended": "/app/pro/plan",
      "bank-changed": "/app/pro", "logins-over": "/app/pro", "concierge-delivered": "/app/concierge", opened: "/app/wishes", receipt: "/app",
    };
    for (const [key, path] of Object.entries(want)) {
      const data = key === "receipt" || key === "opened" ? { link: "" } : {};
      const h = renderEmailHtml({ template: key as never, subject: "s", text: "Hi", data: { ...Object.fromEntries(TEMPLATES[key as keyof typeof TEMPLATES].allowed.map((n) => [n, SAMPLE[n]])), ...data, ...(key === "receipt" || key === "opened" ? { link: undefined } : {}) }, siteUrl: SITE });
      expect(`${key} ${h.includes(`href="${SITE}${path}"`)}`).toBe(`${key} true`);
    }
  });

  it("receiver-notice buttons: both links are anchors with labels, no raw URL text", () => {
    const keep = `${SITE}/receiver/t?choice=keep`;
    const h = html("receiver-notice", { link: keep });
    expect(h).toMatch(/<a href="https:\/\/site\.example\/receiver\/t\?choice=keep"[^>]*>Keep it showing<\/a>/);
    expect(h).toMatch(/<a href="https:\/\/site\.example\/receiver\/t\?choice=take-down"[^>]*>Take it down<\/a>/);
    expect(h).toMatch(/<a [^>]*href="https:\/\/site\.example\/w\/abc"[^>]*>Open the wish<\/a>/);
    expect(visible(h)).not.toMatch(/https?:\/\//);
  });
});
