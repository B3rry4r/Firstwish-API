import { PrismaService } from "../../../common/db/prisma.service";
import { LINK_ANSWERS_PER_DAY } from "../../moderation/receiver-notice.service";
import { makeReceiverToken } from "../receiver-token";
import { account, B12App, b13App, bearer, liveWish, NOW, staffOf, uniqueAddress } from "./b13-kit";

/** G1: the receiver is told when a wish is shown, and can keep it or take it down; "This is me" hides a wish at once. */
describe("G1: the receiver of a shown wish", () => {
  let t: B12App;
  let db: PrismaService;
  let mod: { id: string; token: string };
  beforeAll(async () => {
    t = await b13App();
    db = t.db;
    mod = await staffOf(t, "moderator");
  });
  afterAll(() => t.close());

  const secret = () => process.env.AUTH_CODE_PEPPER as string;
  const receiverAddress = () => `rcv-${t.id().replace(/[^a-z0-9]/gi, "").slice(0, 12)}@example.com`;
  const ask = (token: string, id: string, body: Record<string, unknown> = {}) => t.http().post(`/v1/wishes/${id}/publish-requests`).set(bearer(token)).send({ consent: true, ...body });
  const approve = (id: string) => t.http().post(`/v1/admin/showing/requests/${id}/decide`).set(bearer(mod.token)).send({ decision: "approve", reason: "Looks lovely" });
  const page = (token: string, path = "") => t.http().get(`/v1/showing/receiver/${token}${path}`).set("X-Forwarded-For", uniqueAddress());
  const act = (token: string, what: "keep" | "take-down", address = uniqueAddress()) => t.http().post(`/v1/showing/receiver/${token}/${what}`).set("X-Forwarded-For", address);
  const inList = async (wishId: string) => {
    let cursor: string | null = null;
    do {
      const r = await t.http().get(`/v1/showing?limit=50${cursor ? `&cursor=${cursor}` : ""}`);
      if ((r.body.items as { wish: string }[]).some((i) => i.wish === wishId)) return true;
      cursor = r.body.nextCursor as string | null;
    } while (cursor);
    return false;
  };
  /** A shown wish whose receiver was given; returns the link out of the email the receiver got. */
  async function shown(receiverEmail: string | undefined = receiverAddress()) {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    expect((await ask(owner.token, w.id, receiverEmail ? { receiverEmail } : {})).status).toBe(201);
    const req = await db.publishRequest.findFirstOrThrow({ where: { wishId: w.id } });
    expect((await approve(req.id)).status).toBe(200);
    const mail = receiverEmail ? t.email.sent.filter((e) => e.to === receiverEmail.toLowerCase()).at(-1) : undefined;
    const token = mail ? /\/receiver\/([A-Za-z0-9_.-]+)/.exec(mail.text)?.[1] ?? "" : "";
    return { owner, w, req, mail, token, receiverEmail };
  }

  it("approve mails the receiver the wish link and two choices, and writes receiverNotifiedAt", async () => {
    const s = await shown();
    expect(s.mail?.subject).toBe("A wish for you is on Now Showing");
    expect(s.mail?.text).toContain(`/w/${s.w.slug}`);
    expect(s.mail?.text).toMatch(/Keep it showing:\n\S+\/receiver\/\S+\n/);
    expect(s.mail?.text).toMatch(/take it down[^\n]*\n\S+\/receiver\/\S+\?choice=take-down/i);
    expect(s.token).not.toBe("");
    expect((await db.publishRequest.findUniqueOrThrow({ where: { id: s.req.id } })).receiverNotifiedAt).not.toBeNull();
  });

  it("a wish asked for with no receiver address is shown, nobody is mailed and receiverNotifiedAt stays empty", async () => {
    const before = t.email.sent.length;
    const s = await shown("");
    expect(t.email.sent.length).toBe(before);
    expect((await db.publishRequest.findUniqueOrThrow({ where: { id: s.req.id } })).receiverNotifiedAt).toBeNull();
    expect(await inList(s.w.id)).toBe(true);
  });

  it("an address that is not an email is 422 on the ask", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    const r = await ask(owner.token, w.id, { receiverEmail: "not an address" });
    expect(r.status).toBe(422);
    expect(r.body.error?.fields ?? r.body.fields).toHaveProperty("receiverEmail");
  });

  it("the link opens with no sign-in and tells what is showing; Keep it showing changes nothing", async () => {
    const s = await shown();
    const v = await page(s.token);
    expect(v.status).toBe(200);
    expect(v.body).toMatchObject({ state: "showing", forName: "Ada" });
    expect(v.headers["cache-control"]).toBe("no-store");
    expect((await act(s.token, "keep")).body.state).toBe("showing");
    expect(await inList(s.w.id)).toBe(true);
    expect((await db.publishRequest.findUniqueOrThrow({ where: { id: s.req.id } })).receiverRefusedAt).toBeNull();
  });

  it("Take it down hides the wish from every public list at once, writes receiverRefusedAt and tells the sender in words", async () => {
    const s = await shown();
    expect(await inList(s.w.id)).toBe(true);
    const r = await act(s.token, "take-down");
    expect(r.status).toBe(200);
    expect(r.body.state).toBe("taken-down");
    expect(await inList(s.w.id)).toBe(false);
    expect(await db.publishedWish.count({ where: { wishId: s.w.id } })).toBe(0);
    const row = await db.publishRequest.findUniqueOrThrow({ where: { id: s.req.id } });
    expect(row.receiverRefusedAt).not.toBeNull();
    expect(row.status).toBe("refused");
    const told = t.email.sent.filter((e) => e.to === s.owner.email.toLowerCase() && /was taken down/.test(e.subject));
    expect(told).toHaveLength(1);
    expect(told[0].text).toMatch(/chose to take it down/);
    // the owner's own wish detail says so, and the wish itself is untouched
    expect((await t.http().get(`/v1/wishes/${s.w.id}`).set(bearer(s.owner.token))).body.publish).toMatchObject({ status: "refused", listed: false, receiverRefused: true });
    expect((await db.wish.findUniqueOrThrow({ where: { id: s.w.id } })).status).toBe("live");
  });

  it("taking it down twice is the same answer and sends the sender one email; Keep after that is 409 and does not put it back", async () => {
    const s = await shown();
    await act(s.token, "take-down");
    const again = await act(s.token, "take-down");
    expect(again.status).toBe(200);
    expect(again.body.state).toBe("taken-down");
    expect(t.email.sent.filter((e) => e.to === s.owner.email.toLowerCase() && /was taken down/.test(e.subject))).toHaveLength(1);
    const keep = await act(s.token, "keep");
    expect(keep.status).toBe(409);
    expect(await inList(s.w.id)).toBe(false);
    expect((await page(s.token)).body).toMatchObject({ state: "taken-down", href: null });
  });

  it("the owner cannot ask again for a wish whose receiver said no", async () => {
    const s = await shown();
    await act(s.token, "take-down");
    const r = await ask(s.owner.token, s.w.id, { receiverEmail: s.receiverEmail });
    expect(r.status).toBe(409);
    expect(JSON.stringify(r.body)).toContain("receiver_refused");
  });

  it("a forged, cut, wrong-purpose, unknown or expired link is one 404 and changes nothing", async () => {
    const s = await shown();
    const [id, exp, sig] = s.token.split(".");
    const bad = [
      `${id}.${exp}.${sig.slice(0, -2)}xx`, // forged signature
      `${id}.${Number(exp) + 1}.${sig}`, // a changed date
      `${id}.${exp}`, // cut
      "x", `${"a".repeat(40)}.1.2`,
      `${t.id()}.${exp}.${sig}`, // another ask's id with this signature
      makeReceiverToken(`${secret()}x`, id, NOW), // signed with another secret
      makeReceiverToken(secret(), id, new Date(Date.now() - 500 * 86_400_000)), // past its date
    ];
    for (const token of bad) {
      expect((await page(token)).status).toBe(404);
      expect((await act(token, "take-down")).status).toBe(404);
    }
    expect(await inList(s.w.id)).toBe(true);
    expect((await db.publishRequest.findUniqueOrThrow({ where: { id: s.req.id } })).receiverRefusedAt).toBeNull();
  });

  it("a link for someone else's wish only reaches that wish: another ask's link does not touch this one", async () => {
    const a = await shown();
    const b = await shown();
    await act(a.token, "take-down");
    expect(await inList(a.w.id)).toBe(false);
    expect(await inList(b.w.id)).toBe(true);
    expect((await page(b.token)).body.state).toBe("showing");
  });

  it("a wish that was already hidden (unlisted by staff, withdrawn by the owner) has a dead link", async () => {
    const s = await shown();
    const wd = await t.http().delete(`/v1/wishes/${s.w.id}/publish-requests`).set(bearer(s.owner.token)).send({});
    expect(wd.status).toBe(200);
    expect((await page(s.token)).status).toBe(404);
    expect((await act(s.token, "take-down")).status).toBe(404);
  });

  it("the link ends with the wish: a wish that rests, is passcoded or is not live answers 404", async () => {
    const s = await shown();
    await db.wish.update({ where: { id: s.w.id }, data: { passcodeHash: "x" } });
    expect((await page(s.token)).status).toBe(404);
    await db.wish.update({ where: { id: s.w.id }, data: { passcodeHash: null, status: "removed", removedAt: NOW } });
    expect((await page(s.token)).status).toBe(404);
    expect((await act(s.token, "take-down")).status).toBe(404);
  });

  it("a wish that is not public (the ask was only waiting) has no link to use", async () => {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner);
    await ask(owner.token, w.id, { receiverEmail: receiverAddress() });
    const req = await db.publishRequest.findFirstOrThrow({ where: { wishId: w.id } });
    const token = makeReceiverToken(secret(), req.id, new Date());
    expect((await page(token)).status).toBe(404);
    expect((await act(token, "take-down")).status).toBe(404);
    expect((await db.publishRequest.findUniqueOrThrow({ where: { id: req.id } })).receiverRefusedAt).toBeNull();
  });

  it("answers are limited per address: the 201st from one address is 429 with Retry-After", async () => {
    const s = await shown();
    const address = uniqueAddress();
    for (let i = 0; i < LINK_ANSWERS_PER_DAY; i += 1) expect((await t.http().get(`/v1/showing/receiver/${s.token}`).set("X-Forwarded-For", address)).status).toBe(200);
    const last = await t.http().get(`/v1/showing/receiver/${s.token}`).set("X-Forwarded-For", address);
    expect(last.status).toBe(429);
    expect(Number(last.headers["retry-after"])).toBeGreaterThan(0);
    expect((await page(s.token)).status).toBe(200); // another address is not held back
  });

  describe("This is me, take it down", () => {
    it("with the mailed code, hides the wish from Now Showing at once and the staff queue shows the ask with its reason", async () => {
      const s = await shown();
      const contact = receiverAddress();
      const ip = uniqueAddress();
      const ask1 = await t.http().post(`/v1/w/${s.w.slug}/take-down`).set("X-Forwarded-For", ip).send({ contact });
      expect(ask1.status).toBe(200);
      expect(await inList(s.w.id)).toBe(true); // a code asked for is not yet a take-down
      const code = /\b(\d{6})\b/.exec(t.email.sent.filter((e) => e.to === contact).at(-1)?.text ?? "")?.[1];
      expect(code).toBeDefined();
      const wrong = await t.http().post(`/v1/w/${s.w.slug}/take-down`).set("X-Forwarded-For", ip).send({ contact, code: code === "000000" ? "111111" : "000000" });
      expect(wrong.status).toBe(400);
      expect(await inList(s.w.id)).toBe(true);
      const done = await t.http().post(`/v1/w/${s.w.slug}/take-down`).set("X-Forwarded-For", ip).send({ contact, code });
      expect(done.status).toBe(200);
      expect(done.body).toMatchObject({ queue: "takedown", status: "open" });
      expect(await inList(s.w.id)).toBe(false);
      const q = await t.http().get("/v1/admin/moderation?limit=50").set(bearer(mod.token));
      const item = (q.body.items as { id: string; queue: string; note: string; slug: string; contact: string }[]).find((i) => i.id === done.body.id);
      expect(item).toMatchObject({ queue: "takedown", slug: s.w.slug });
      expect(item?.note).toMatch(/hidden from Now Showing at once/);
    });

    it("a wrong code on a wish that is not public, or an unknown link, is the same 404 and nothing is hidden", async () => {
      const owner = await account(t, ["creator"]);
      const draft = await liveWish(t, owner, { status: "draft" });
      expect((await t.http().post(`/v1/w/${draft.slug}/take-down`).set("X-Forwarded-For", uniqueAddress()).send({ contact: receiverAddress() })).status).toBe(404);
      expect((await t.http().post(`/v1/w/nope-nope-nope/take-down`).set("X-Forwarded-For", uniqueAddress()).send({ contact: receiverAddress() })).status).toBe(404);
    });

    it("a code asked for is limited: the 11th ask from one address is 429", async () => {
      const owner = await account(t, ["creator"]);
      const w = await liveWish(t, owner);
      const ip = uniqueAddress();
      let last = 0;
      for (let i = 0; i < 11; i += 1) last = (await t.http().post(`/v1/w/${w.slug}/take-down`).set("X-Forwarded-For", ip).send({ contact: receiverAddress() })).status;
      expect(last).toBe(429);
    });
  });
});
