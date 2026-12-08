import { account, B12App, b13App, bearer, liveWish, staffOf } from "./b13-kit";

describe("FB09: GET /v1/me/saved lists the wishes an account saved (E-308)", () => {
  let t: B12App;
  let mod: { id: string; token: string };
  beforeAll(async () => {
    t = await b13App();
    mod = await staffOf(t, "moderator");
  });
  afterAll(() => t.close());

  /** A wish on Now Showing; answers the id of its feed row. */
  async function shown(): Promise<{ row: string; wish: string }> {
    const owner = await account(t, ["creator"]);
    const w = await liveWish(t, owner, {});
    expect((await t.http().post(`/v1/wishes/${w.id}/publish-requests`).set(bearer(owner.token)).send({ consent: true })).status).toBe(201);
    const req = await t.db.publishRequest.findFirstOrThrow({ where: { wishId: w.id, status: "waiting" } });
    expect((await t.http().post(`/v1/admin/showing/requests/${req.id}/decide`).set(bearer(mod.token)).send({ decision: "approve", reason: "Looks lovely" })).status).toBe(200);
    const row = await t.db.publishedWish.findFirstOrThrow({ where: { wishId: w.id } });
    return { row: row.id, wish: w.id };
  }
  const save = (token: string, id: string) => t.http().put(`/v1/feed/wishes/${id}/save`).set(bearer(token)).send({ wish: id });
  const saved = (token: string, q = "") => t.http().get(`/v1/me/saved${q}`).set(bearer(token));

  it("GET /me/saved lists in order: newest save first, marked saved, paged by cursor", async () => {
    const me = await account(t);
    const other = await account(t);
    const [a, b, c] = [await shown(), await shown(), await shown()];
    expect((await saved(me.token)).body).toEqual({ items: [], nextCursor: null });
    for (const x of [a, c, b]) expect((await save(me.token, x.row)).status).toBe(200);
    expect((await save(other.token, a.row)).status).toBe(200);
    const all = await saved(me.token);
    expect(all.status).toBe(200);
    expect((all.body.items as { id: string }[]).map((i) => i.id)).toEqual([b.row, c.row, a.row]);
    expect((all.body.items as { mine: { saved: boolean } }[]).every((i) => i.mine.saved)).toBe(true);
    const p1 = await saved(me.token, "?limit=2");
    expect((p1.body.items as { id: string }[]).map((i) => i.id)).toEqual([b.row, c.row]);
    const p2 = await saved(me.token, `?limit=2&cursor=${p1.body.nextCursor as string}`);
    expect((p2.body.items as { id: string }[]).map((i) => i.id)).toEqual([a.row]);
    expect(p2.body.nextCursor).toBeNull();
    expect((await saved(me.token, "?cursor=zzz")).status).toBe(422);
    // V-FB09: a /v1/showing cursor (it carries a time) is not this list's cursor
    const showing = await t.http().get("/v1/showing?limit=1").set(bearer(me.token));
    expect(typeof showing.body.nextCursor).toBe("string");
    expect((await saved(me.token, `?cursor=${showing.body.nextCursor as string}`)).status).toBe(422);
  });

  it("leaves out a wish taken off Now Showing and what another account saved; needs a sign-in", async () => {
    const me = await account(t);
    const a = await shown();
    const b = await shown();
    await save(me.token, a.row);
    await save(me.token, b.row);
    await t.http().delete(`/v1/feed/wishes/${a.row}/save`).set(bearer(me.token)).send({ wish: a.row });
    expect(((await saved(me.token)).body.items as { id: string }[]).map((i) => i.id)).toEqual([b.row]);
    await t.db.publishedWish.update({ where: { id: b.row }, data: { hiddenAt: new Date() } });
    expect((await saved(me.token)).body.items).toEqual([]);
    expect((await t.http().get("/v1/me/saved")).status).toBe(401);
  });
});
