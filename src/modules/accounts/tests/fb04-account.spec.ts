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
});
