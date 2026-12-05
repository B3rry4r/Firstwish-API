import { boot } from "../../concierge/tests/kit";
import { RUN } from "../../../../test/kit/unique";

const NOW = new Date("2027-04-05T09:00:00.000Z");
type Kit = Awaited<ReturnType<typeof boot>>;

/** SWEEP B03: A018 a failed payment's reason, A066 a non-id subject is 422, A067 reads and drops by an upper-case reference. */
describe("payments sweep B03", () => {
  let k: Kit;
  beforeAll(async () => {
    k = await boot("swb03", NOW);
  });
  afterAll(() => k.t.close());
  let n = 0;
  const start = (auth: string, body: object) => k.t.http().post("/v1/payments").set("Authorization", auth).set("Idempotency-Key", `swb03-${RUN}-${++n}-key`).send(body);

  it("A066: a subjectId that is not an id answers 422 in words, never 500", async () => {
    const a = await k.account();
    for (const subjectId of ["not-a-uuid", "12345", "../etc", "0192f5a0-1c2b-7000-8000-0123456789a"]) {
      const r = await start(a.auth, { purpose: "ticket", ticket: "moment", subjectId });
      expect(r.status).toBe(422);
      expect(r.body.error.fields.subjectId).toBeTruthy();
    }
    const r = await start(a.auth, { purpose: "ticket", ticket: "moment", subjectId: 5 });
    expect(r.status).toBe(422);
  });

  it("A067: a payment is read and dropped by its reference in any case", async () => {
    const a = await k.account();
    const w = await k.wish(a.id, { status: "draft" });
    const s = await start(a.auth, { purpose: "ticket", ticket: "moment", subjectId: w });
    expect(s.status).toBe(201);
    const ref = s.body.payment.reference as string;
    for (const spelling of [ref.toUpperCase(), ` ${ref.toUpperCase()} `]) {
      const r = await k.t.http().get(`/v1/payments/${encodeURIComponent(spelling)}`).set("Authorization", a.auth);
      expect(r.status).toBe(200);
      expect(r.body.reference).toBe(ref);
    }
    const d = await k.t.http().post(`/v1/payments/${ref.toUpperCase()}/drop`).set("Authorization", a.auth);
    expect(d.status).toBe(200);
    expect(d.body.reference).toBe(ref);
    const up = await k.t.http().get(`/v1/wishes/${w.toUpperCase()}`).set("Authorization", a.auth);
    expect(up.status).toBe(200);
  });

  it("A018: a payment that failed carries its reason on the read", async () => {
    const a = await k.account();
    const w = await k.wish(a.id, { status: "draft" });
    const s = await start(a.auth, { purpose: "ticket", ticket: "moment", subjectId: w });
    const ref = s.body.payment.reference as string;
    await k.db.payment.update({ where: { providerReference: ref }, data: { status: "failed" } });
    const r = await k.t.http().get(`/v1/payments/${ref}`).set("Authorization", a.auth);
    expect(r.status).toBe(200);
    expect(r.body.state).toBe("failed");
    expect(typeof r.body.reason).toBe("string");
    expect(r.body.reason.length).toBeGreaterThan(0);
  });
});
