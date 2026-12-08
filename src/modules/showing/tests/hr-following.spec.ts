import { account, B12App, b13App, bearer, liveWish, staffOf } from "./b13-kit";

describe("HOME-RESTORE: GET /v1/showing?following=true answers the wishes of the creators the viewer follows (DEC-357)", () => {
  let t: B12App;
  let mod: { id: string; token: string };
  beforeAll(async () => {
    t = await b13App();
    mod = await staffOf(t, "moderator");
  });
  afterAll(() => t.close());

  /** A creator with a handle whose wish is on Now Showing; answers the handle and the id of its feed row. */
  async function shown(): Promise<{ handle: string; row: string }> {
    const owner = await account(t, ["creator"]);
    const handle = `hr${owner.accountId.replace(/-/g, "").slice(-10)}`;
    await t.db.account.update({ where: { id: owner.accountId }, data: { handle } });
    await t.db.creator.create({ data: { id: t.id(), accountId: owner.accountId, name: handle } });
    const w = await liveWish(t, owner, {});
    expect((await t.http().post(`/v1/wishes/${w.id}/publish-requests`).set(bearer(owner.token)).send({ consent: true })).status).toBe(201);
    const req = await t.db.publishRequest.findFirstOrThrow({ where: { wishId: w.id, status: "waiting" } });
    expect((await t.http().post(`/v1/admin/showing/requests/${req.id}/decide`).set(bearer(mod.token)).send({ decision: "approve", reason: "Looks lovely" })).status).toBe(200);
    const row = await t.db.publishedWish.findFirstOrThrow({ where: { wishId: w.id } });
    return { handle, row: row.id };
  }
  const following = (token: string | null, q = "") => {
    const r = t.http().get(`/v1/showing?following=true${q}`);
    return token ? r.set(bearer(token)) : r;
  };
  const ids = (b: { items: { id: string }[] }) => b.items.map((i) => i.id);

  it("lists only the wishes of followed creators, newest first, paged by cursor", async () => {
    const me = await account(t);
    const [a, b, c] = [await shown(), await shown(), await shown()];
    expect(ids((await following(me.token)).body)).toEqual([]);
    expect((await t.http().put(`/v1/creators/${a.handle}/follow`).set(bearer(me.token)).send({})).status).toBe(200);
    expect((await t.http().put(`/v1/creators/${c.handle}/follow`).set(bearer(me.token)).send({})).status).toBe(200);
    const all = await following(me.token);
    expect(all.status).toBe(200);
    expect(ids(all.body)).toEqual([c.row, a.row]);
    const p1 = await following(me.token, "&limit=1");
    expect(ids(p1.body)).toEqual([c.row]);
    const p2 = await following(me.token, `&limit=1&cursor=${p1.body.nextCursor as string}`);
    expect(ids(p2.body)).toEqual([a.row]);
    expect(p2.body.nextCursor).toBeNull();
    expect((await t.http().delete(`/v1/creators/${a.handle}/follow`).set(bearer(me.token)).send({})).status).toBe(200);
    expect(ids((await following(me.token)).body)).toEqual([c.row]);
    // without the query the public list is unchanged: b is in it
    const plain = await t.http().get("/v1/showing?limit=50").set(bearer(me.token));
    expect(ids(plain.body)).toContain(b.row);
  });

  it("is one person's own: another account sees nothing of it; a visitor gets an empty page; a bad value is refused", async () => {
    const me = await account(t);
    const other = await account(t);
    const a = await shown();
    await t.http().put(`/v1/creators/${a.handle}/follow`).set(bearer(me.token)).send({});
    expect(ids((await following(other.token)).body)).toEqual([]);
    expect((await following(null)).body).toEqual({ items: [], nextCursor: null });
    expect((await t.http().get("/v1/showing?following=maybe")).status).toBe(422);
    expect(ids((await t.http().get("/v1/showing?following=false").set(bearer(other.token))).body).length).toBeGreaterThan(0);
  });
});
