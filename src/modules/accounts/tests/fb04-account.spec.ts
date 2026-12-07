import { EmailSuppression } from "../../notices/suppression";
import { NoticesService } from "../../notices/notices.service";
import { bearer, signIn, SignInApp, signInApp, uniqueEmail } from "../../sessions/tests/sign-in.kit";

describe("FB04 account name rule and erase notice", () => {
  let t: SignInApp;
  beforeAll(async () => { t = await signInApp(); });
  afterAll(() => t.close());

  it("name refuses tags", async () => {
    const s = await signIn(t, uniqueEmail("fb04n"));
    const patch = (name: string) => t.http().patch("/v1/me").set(bearer(s.accessToken)).send({ name });
    const tagged = await patch("<b>Qa</b>");
    expect(tagged.status).toBe(422);
    expect(JSON.stringify(tagged.body)).toMatch(/name/);
    expect((await patch("Ada > Bola")).status).toBe(422);
    expect((await patch("x".repeat(81))).status).toBe(422);
    const ok = await patch(`${"x".repeat(79)}y`);
    expect(ok.status).toBe(200);
    expect((await patch("Ada O'Neil-Smith")).body.name).toBe("Ada O'Neil-Smith");
    const side = await t.http().post("/v1/me/business").set(bearer(s.accessToken)).send({ business: "Co", name: "<i>Owner</i>" });
    expect(side.status).toBe(422);
    // a business name is held to the same rule
    const biz = await t.http().post("/v1/me/business").set(bearer(s.accessToken)).send({ business: "<b>Biz</b>" });
    expect(biz.status).toBe(422);
    expect(JSON.stringify(biz.body)).toMatch(/business/);
    const pro = await t.http().post("/v1/me/business").set(bearer(s.accessToken)).send({ pro: { business: "A>B" } });
    expect(pro.status).toBe(422);
    expect((await t.http().post("/v1/me/creator").set(bearer(s.accessToken)).send({ name: "<i>x</i>" })).status).toBe(422);
    expect((await t.http().post("/v1/me/business").set(bearer(s.accessToken)).send({ business: "Biz & Sons" })).status).toBe(200);
  });

  it("erase sends notice", async () => {
    const email = uniqueEmail("fb04e");
    const s = await signIn(t, email);
    const before = t.email.sent.filter((e) => e.to === email).length;
    const res = await t.http().post("/v1/me/erase").set(bearer(s.accessToken)).send({ confirm: "erase" });
    expect(res.status).toBe(204);
    const mails = t.email.sent.filter((e) => e.to === email).slice(before);
    expect(mails).toHaveLength(1);
    expect(mails[0].subject).toBe("Your Firstwish account is erased");
    expect(mails[0].text).toMatch(/erased/);
    expect(mails[0].text).toMatch(/not refund/);
    // the delivery log keeps no address
    const rows = await t.db.messageDelivery.findMany({ where: { templateKey: "erased", idempotencyKey: `account-erased:${s.accountId}` } });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ status: "delivered", to: "" });
    // a second erase sends nothing more
    await t.http().post("/v1/me/erase").set(bearer(s.accessToken)).send({ confirm: "erase" });
    expect(t.email.sent.filter((e) => e.to === email).slice(before)).toHaveLength(1);
  });

  it("brand business name refuses tags", async () => {
    const s = await signIn(t, uniqueEmail("fb04b"));
    await t.http().post("/v1/me/business").set(bearer(s.accessToken)).send({ business: "Biz" });
    const r = await t.http().patch("/v1/business").set(bearer(s.accessToken)).send({ brand: { business: "<b>Biz</b>" } });
    expect(r.status).toBe(422);
    expect(JSON.stringify(r.body)).toMatch(/brand\.business/);
  });

  const erasedRow = (accountId: string) => t.db.messageDelivery.findFirstOrThrow({ where: { templateKey: "erased", idempotencyKey: `account-erased:${accountId}` } });

  it("erase mail keeps no address when the address is suppressed (dropped)", async () => {
    const email = uniqueEmail("fb04s");
    const s = await signIn(t, email);
    await t.app.get(EmailSuppression).add(email, "complained");
    const before = t.email.sent.filter((e) => e.to === email).length;
    expect((await t.http().post("/v1/me/erase").set(bearer(s.accessToken)).send({ confirm: "erase" })).status).toBe(204);
    expect(t.email.sent.filter((e) => e.to === email).length).toBe(before);
    const row = await erasedRow(s.accountId);
    expect(row.status).toBe("dropped");
    expect(row.to).toBe("");
    expect(row.vars).toBeNull();
  });

  it("erase mail keeps no address when the send fails, and is not retried with one", async () => {
    const email = uniqueEmail("fb04f");
    const s = await signIn(t, email);
    const spy = jest.spyOn(t.email, "send").mockRejectedValueOnce(new Error(`provider timeout for ${email}`));
    try {
      expect((await t.http().post("/v1/me/erase").set(bearer(s.accessToken)).send({ confirm: "erase" })).status).toBe(204);
    } finally { spy.mockRestore(); }
    const row = await erasedRow(s.accountId);
    expect(row).toMatchObject({ status: "failed", to: "", vars: null });
    expect(JSON.stringify(row)).not.toContain(email);
    // a later try (the job) finds a blank row and sends nothing
    const n = t.email.sent.filter((e) => e.to === email).length;
    await t.app.get(NoticesService).deliver(row.id);
    expect(t.email.sent.filter((e) => e.to === email).length).toBe(n);
  });

  it("erase mail whose first try never ran is blanked when the job later settles it", async () => {
    const email = uniqueEmail("fb04c");
    const s = await signIn(t, email);
    const svc = t.app.get(NoticesService);
    const spy = jest.spyOn(svc, "deliverNow").mockResolvedValueOnce(undefined); // the process dies before deliverNow
    try {
      await t.http().post("/v1/me/erase").set(bearer(s.accessToken)).send({ confirm: "erase" });
    } finally { spy.mockRestore(); }
    const pending = await erasedRow(s.accountId);
    expect(pending.status).toBe("queued");
    await svc.deliver(pending.id);
    const row = await erasedRow(s.accountId);
    expect(row).toMatchObject({ status: "delivered", to: "", vars: null });
  });

  it("undo of a removed date keeps its id; another account's id is refused", async () => {
    const a = await signIn(t, uniqueEmail("fb04d"));
    const b = await signIn(t, uniqueEmail("fb04e2"));
    const body = { name: "Mum", who: "Mother", what: "Birthday", date: "1960-05-17" };
    const made = await t.http().post("/v1/me/dates").set(bearer(a.accessToken)).send(body);
    expect(made.status).toBe(201);
    expect((await t.http().delete(`/v1/me/dates/${made.body.id}`).set(bearer(a.accessToken))).status).toBe(204);
    const back = await t.http().post("/v1/me/dates").set(bearer(a.accessToken)).send({ ...body, id: made.body.id });
    expect(back.status).toBe(201);
    expect(back.body.id).toBe(made.body.id);
    expect((await t.http().post("/v1/me/dates").set(bearer(b.accessToken)).send({ ...body, id: made.body.id })).status).toBe(404);
  });
});
