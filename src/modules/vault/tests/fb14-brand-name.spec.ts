import { useKit } from "./ab9-kit";

describe("FB14 REV-pro04: reveal and email use brand name", () => {
  const k = useKit();

  it("reveal and email use brand name: the reveal, its email and the account header all say the brand's name, not the account business name", async () => {
    const o = await k.owner({ brand: { business: "Golden Frame" } });
    const s = await k.shootWith(o, "finals", 1);
    const to = `fb14-${Date.now()}@example.com`;
    const r = await k.post("/v1/business/reveals", o.token, { shoot: s.shoot, set: "finals", reveal: k.revealBody({ email: to }) });
    expect(r.status).toBe(200);
    const code = k.codeOf(r.body.link);
    const read = await k.t.http().get(`/v1/r/${code}`);
    expect(read.body.business).toBe("Golden Frame");
    const mail = await k.db.messageDelivery.findFirstOrThrow({ where: { to, templateKey: "reveal" } });
    expect(JSON.stringify(mail.vars)).toContain("Golden Frame");
    expect(JSON.stringify(mail.vars)).not.toContain("Lens House");
    const me = await k.t.http().get("/v1/me").set("authorization", `Bearer ${o.token}`);
    expect(me.body.business).toBe("Golden Frame");
    expect(me.body.businesses[0].name).toBe("Golden Frame");
  });

  it("a business with no brand name keeps its business name", async () => {
    const o = await k.owner();
    const s = await k.shootWith(o, "proofs", 1);
    const r = await k.post("/v1/business/reveals", o.token, { shoot: s.shoot, set: "proofs", reveal: k.revealBody() });
    expect((await k.t.http().get(`/v1/r/${k.codeOf(r.body.link)}`)).body.business).toBe("Lens House");
    const me = await k.t.http().get("/v1/me").set("authorization", `Bearer ${o.token}`);
    expect(me.body.businesses[0].name).toBe("Lens House");
  });
});
