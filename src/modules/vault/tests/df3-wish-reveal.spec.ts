import { useKit } from "./ab9-kit";

/* DF3: the business's one-wish read gives the frames total and the Vault shoot, only to the business that owns both. */
describe("DF3: client wish read: frames and the Vault shoot", () => {
  const k = useKit();
  const send = async () => {
    const o = await k.owner();
    const s = await k.shootWith(o, "proofs", 3);
    const wish = await k.clientWish(o);
    const sent = await k.post(`/v1/business/client-wishes/${wish}/send-reveal`, o.token, { shoot: s.shoot, set: "proofs", reveal: k.revealBody() });
    expect(sent.status).toBe(200);
    return { o, wish, ...s };
  };

  it("a reveal wish: frames equals the files sent, vaultShoot is its shoot, hearts count of frames", async () => {
    const x = await send();
    const r = await k.get(`/v1/business/client-wishes/${x.wish}`, x.o.token);
    expect(r.status).toBe(200);
    expect(r.body.frames).toBe(3);
    expect(r.body.vaultShoot).toBe(x.shoot);
    const [link] = await k.db.$queryRaw<{ code: string }[]>`SELECT code FROM reveal_access WHERE "wishId" = ${x.wish}::uuid`;
    const mark = (position: number) => k.t.http().post(`/v1/r/${link.code}/favourites`).set("x-forwarded-for", `10.3.${position}.${Date.now() % 250}`).send({ position, marked: true });
    expect((await mark(0)).status).toBe(200);
    expect((await mark(2)).status).toBe(200);
    const again = await k.get(`/v1/business/client-wishes/${x.wish}`, x.o.token);
    expect(again.body.hearts.length).toBe(2);
    expect(again.body.frames).toBe(3);
  });

  it("M is what the client was sent: a proof added to the shoot afterwards changes neither the one-wish read nor the list", async () => {
    const x = await send();
    const extra = await k.vaultFile(x.o);
    expect((await k.post(`/v1/business/shoots/${x.shoot}/files`, x.o.token, { files: [extra], set: "proofs", shoot: x.shoot })).status).toBe(201);
    expect((await k.get(`/v1/business/shoots/${x.shoot}`, x.o.token)).body.proofs).toHaveLength(4);
    expect((await k.get(`/v1/business/client-wishes/${x.wish}`, x.o.token)).body.frames).toBe(3);
    const list = await k.get("/v1/business/client-wishes?limit=50", x.o.token);
    expect((list.body.items as { id: string; frames?: number }[]).find((w) => w.id === x.wish)?.frames).toBe(3);
  });

  it("a login of the same business reads the same; a plain wish carries neither field", async () => {
    const x = await send();
    const member = await k.login(x.o);
    expect((await k.get(`/v1/business/client-wishes/${x.wish}`, member.token)).body).toMatchObject({ frames: 3, vaultShoot: x.shoot });
    const plain = await k.clientWish(x.o, "No Reveal");
    const r = await k.get(`/v1/business/client-wishes/${plain}`, x.o.token);
    expect(r.status).toBe(200);
    expect(r.body.frames).toBeUndefined();
    expect(r.body.vaultShoot).toBeUndefined();
  });

  it("another business's member gets 404 and never sees a shoot id", async () => {
    const x = await send();
    const other = await k.owner();
    const r = await k.get(`/v1/business/client-wishes/${x.wish}`, other.token);
    expect(r.status).toBe(404);
    expect(JSON.stringify(r.body)).not.toContain(x.shoot);
  });

  it("a shoot that no longer exists is not named (no link the Vault would refuse)", async () => {
    const x = await send();
    await k.db.$executeRaw`UPDATE reveal_access SET "shootId" = "shootId" WHERE "wishId" = ${x.wish}::uuid`;
    await k.db.$executeRaw`UPDATE client_wish SET shoot = ${"00000000-0000-7000-8000-000000000000"} WHERE id = ${x.wish}::uuid`;
    const r = await k.get(`/v1/business/client-wishes/${x.wish}`, x.o.token);
    expect(r.status).toBe(200);
    expect(r.body.vaultShoot).toBeNull();
  });
});
