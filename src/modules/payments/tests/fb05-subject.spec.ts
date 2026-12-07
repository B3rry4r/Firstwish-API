import { boot, ids } from "../../concierge/tests/kit";
import { testWishNo } from "../../../../test/kit/unique";

const NOW = new Date("2027-06-07T09:00:00.000Z");
type Kit = Awaited<ReturnType<typeof boot>>;

/** FB05: a payment's subject is the payer's own: a wish for a wish purpose, a style of theirs for the Studio's, none for the rest. */
describe("FB05: the subject of a payment start", () => {
  let k: Kit;
  let n = 0;
  beforeAll(async () => { k = await boot("fb05s", NOW); });
  afterAll(() => k.t.close());
  const post = (auth: string, body: Record<string, unknown>) => k.t.http().post("/v1/payments").set("Authorization", auth).set("Idempotency-Key", `fb05-${++n}-subject-key`).send(body);
  const style = async (accountId: string) => {
    const id = ids.next();
    await k.db.studioStyle.create({ data: { id, accountId, status: "draft", document: { id, name: "Style" }, version: 0 } });
    return id;
  };

  it("a wish that is not the payer's is 422; a style that is not the payer's is 422; their own style is 201; the Pass takes no subject", async () => {
    const a = await k.account();
    const b = await k.account();
    const theirWish = await k.wish(b.id, { status: "draft", no: testWishNo() });
    const theirStyle = await style(b.id);
    const myStyle = await style(a.id);
    expect((await post(a.auth, { purpose: "ticket", ticket: "keepsake", subjectId: theirWish })).status).toBe(422);
    expect((await post(a.auth, { purpose: "extra", key: "five-photos", subjectId: theirWish })).status).toBe(422);
    for (const [purpose, extra] of [["creator-plan", {}], ["signed", {}], ["credit-pack", { packs: 1 }], ["extra-review", {}]] as const) {
      const foreign = await post(a.auth, { purpose, ...extra, subjectId: theirStyle });
      expect([purpose, foreign.status]).toEqual([purpose, 422]);
      const own = await post(a.auth, { purpose, ...extra, subjectId: myStyle, returnPath: `/app/creator/studio/${myStyle}` });
      expect([purpose, own.status]).toEqual([purpose, 201]);
    }
    expect((await post(a.auth, { purpose: "pass", subjectId: theirWish })).status).toBe(422);
    expect((await post(a.auth, { purpose: "pass" })).status).toBe(201);
    expect(await k.db.payment.count({ where: { subjectId: { in: [theirWish, theirStyle] } } })).toBe(0);
  });
});
