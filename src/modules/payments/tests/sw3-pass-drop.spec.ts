import { boot } from "../../concierge/tests/kit";
import { RUN } from "../../../../test/kit/unique";

const NOW = new Date("2027-08-02T09:00:00.000Z");
type Kit = Awaited<ReturnType<typeof boot>>;

/** SW3 A15: "Leave without paying" on the Pass sheet closes the waiting payment, so a second start does not leave two waiting. */
describe("SW3 A15: a waiting Pass payment is dropped by its owner", () => {
  let k: Kit;
  beforeAll(async () => { k = await boot("sw3pd", NOW); });
  afterAll(() => k.t.close());

  it("the owner drops it (abandoned, flagged); another person cannot; a second drop is still 200", async () => {
    const a = await k.account();
    const other = await k.account();
    const start = await k.t.http().post("/v1/payments").set("Authorization", a.auth).set("Idempotency-Key", `sw3pd-${RUN}-1-key`).send({ purpose: "pass", way: "card", returnPath: "/app/pass" });
    expect(start.status).toBe(201);
    const ref = start.body.payment.reference as string;
    expect((await k.t.http().post(`/v1/payments/${ref}/drop`).set("Authorization", other.auth)).status).toBe(404);
    const dropped = await k.t.http().post(`/v1/payments/${ref}/drop`).set("Authorization", a.auth);
    expect(dropped.status).toBe(200);
    expect(dropped.body.status).toBe("abandoned");
    expect((await k.db.payment.findUniqueOrThrow({ where: { providerReference: ref } })).flags).toContain("dropped_by_owner");
    expect((await k.t.http().post(`/v1/payments/${ref}/drop`).set("Authorization", a.auth)).status).toBe(200);
  });
});
