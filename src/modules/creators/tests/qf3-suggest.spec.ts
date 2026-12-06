import { ownDatabase } from "../../../../test/kit/own-db";
import { testSlug } from "../../../../test/kit/unique";
import { uniqueHandle } from "../../accounts/tests/sides.kit";
import { account, B12App, b13App } from "../../showing/tests/b13-kit";

/** QF3 (MED2): the creators list suggests only the house and creators with a live style or a wish showing; the house is first. */
describe("QF3 creators to follow", () => {
  let t: B12App;
  const own = ownDatabase("qf3c");
  beforeAll(async () => {
    own.use();
    t = await b13App();
  });
  afterAll(async () => {
    await t.close();
    own.drop();
  });

  async function creator(): Promise<{ handle: string; creatorId: string }> {
    const who = await account(t, ["creator"]);
    const handle = uniqueHandle("q");
    await t.db.account.update({ where: { id: who.accountId }, data: { handle, name: "Q" } });
    const c = await t.db.creator.create({ data: { id: t.id(), accountId: who.accountId, name: "Q" } });
    return { handle, creatorId: c.id };
  }
  async function handles(): Promise<string[]> {
    const out: string[] = [];
    let cursor: string | undefined;
    do {
      const r = await t.http().get(`/v1/creators?limit=2${cursor ? `&cursor=${cursor}` : ""}`);
      const body = r.body as { items: { handle: string }[]; nextCursor: string | null };
      out.push(...body.items.map((c) => c.handle));
      cursor = body.nextCursor ?? undefined;
    } while (cursor);
    return out;
  }

  it("leaves out a creator with nothing live, lists one with a live style, and puts the house first", async () => {
    if (!(await t.db.creator.findFirst({ where: { house: true } }))) {
      const houseAcc = await account(t, ["creator"]);
      await t.db.account.update({ where: { id: houseAcc.accountId }, data: { handle: "firstwish", name: "Firstwish" } });
      await t.db.creator.create({ data: { id: t.id(), accountId: houseAcc.accountId, name: "Firstwish", house: true } });
    }
    const empty = await creator();
    const maker = await creator();
    const slug = testSlug("qf3");
    await t.db.style.create({ data: { id: t.id(), slug, name: slug, level: "premium", tier: "premium", house: false, on: true, by: "x", get: "", record: [], creator: { creatorId: maker.creatorId, name: "Q" } } as never });
    const seen = await handles();
    expect(seen[0]).toBe("firstwish");
    expect(seen).toContain(maker.handle);
    expect(seen).not.toContain(empty.handle);
    expect(new Set(seen).size).toBe(seen.length);
    // the empty creator's own page is still there by its handle
    expect((await t.http().get(`/v1/creators/${empty.handle}`)).status).toBe(200);
  });
});
