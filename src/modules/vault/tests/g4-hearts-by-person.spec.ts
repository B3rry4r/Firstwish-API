import { uniqueAddress } from "../../../../test/kit/app";
import { useKit } from "./ab9-kit";

/* G4: a Couple or Family reveal names its people; each person hearts on their own and the creative reads the list per person. */
describe("G4: favourites split by person", () => {
  const k = useKit();
  const setup = async (people?: unknown, n = 3) => {
    const o = await k.owner();
    const s = await k.shootWith(o, "proofs", n);
    const wish = await k.clientWish(o);
    const sent = await k.post(`/v1/business/client-wishes/${wish}/send-reveal`, o.token, { shoot: s.shoot, set: "proofs", reveal: k.revealBody(people === undefined ? {} : { people }) });
    const [link] = await k.db.$queryRaw<{ id: string; code: string }[]>`SELECT "linkId"::text AS id, code FROM reveal_access WHERE "wishId" = ${wish}::uuid`;
    return { o, ...s, wish, sent, ...link };
  };
  const mark = (code: string, position: number, marked: boolean, person?: string) =>
    k.t.http().post(`/v1/r/${code}/favourites`).set("x-forwarded-for", uniqueAddress()).send({ position, marked, ...(person === undefined ? {} : { person }) });
  const play = (code: string) => k.t.http().get(`/v1/r/${code}`).set("x-forwarded-for", uniqueAddress());

  it("the reveal names its people; each mark is kept under one person, the flat list is everyone's together", async () => {
    const x = await setup(["Ada", "Bola"]);
    expect(x.sent.status).toBe(200);
    const open = (await play(x.code)).body;
    expect(open.people).toEqual(["Ada", "Bola"]);
    expect(open.heartsBy).toEqual([{ person: "Ada", hearts: [] }, { person: "Bola", hearts: [] }]);
    expect((await mark(x.code, 0, true, "Ada")).body).toEqual({ hearts: [0], people: ["Ada", "Bola"], heartsBy: [{ person: "Ada", hearts: [0] }, { person: "Bola", hearts: [] }] });
    // a name is matched without case or extra spaces; the same photo can be hearted by both
    const b = await mark(x.code, 0, true, "  bola ");
    expect(b.body.heartsBy).toEqual([{ person: "Ada", hearts: [0] }, { person: "Bola", hearts: [0] }]);
    expect((await mark(x.code, 2, true, "Bola")).body.hearts).toEqual([0, 2]);
    // the creative reads it per person: on the shoot (file ids), the link and the client wish
    const shoot = (await k.get(`/v1/business/shoots/${x.shoot}`, x.o.token)).body;
    expect(shoot.heartsBy).toEqual([{ person: "Ada", files: [x.files[0]] }, { person: "Bola", files: [x.files[0], x.files[2]].sort() }]);
    expect(shoot.hearts).toEqual([x.files[0], x.files[2]].sort());
    const link = (await k.get(`/v1/business/reveal-links/${x.id}`, x.o.token)).body;
    expect(link.people).toEqual(["Ada", "Bola"]);
    expect(link.heartsBy).toEqual([{ person: "Ada", hearts: [0] }, { person: "Bola", hearts: [0, 2] }]);
    // one person unmarks: the other's mark stays
    const off = await mark(x.code, 0, false, "Ada");
    expect(off.body.heartsBy).toEqual([{ person: "Ada", hearts: [] }, { person: "Bola", hearts: [0, 2] }]);
    expect(off.body.hearts).toEqual([0, 2]);
    expect((await k.t.http().get(`/v1/r/${x.code}/favourites`).set("x-forwarded-for", uniqueAddress())).body.heartsBy).toEqual(off.body.heartsBy);
  });

  it("with people named, a mark must say who: no name or a name not on the reveal is 422 in words, nothing stored", async () => {
    const x = await setup(["Ada", "Bola"]);
    for (const person of [undefined, "Chidi", ""]) {
      const r = await mark(x.code, 0, true, person);
      expect(r.status).toBe(422);
      expect(r.body.error.fields.person).toMatch(/Ada, Bola/);
    }
    expect((await k.db.$queryRaw<{ n: number }[]>`SELECT cardinality(hearts)::int AS n FROM reveal_access WHERE "linkId" = ${x.id}::uuid`)[0].n).toBe(0);
  });

  it("a reveal that names no one marks as before and refuses a name; its answers carry no people", async () => {
    const x = await setup();
    const open = (await play(x.code)).body;
    expect(open.people).toBeUndefined();
    expect(open.heartsBy).toBeUndefined();
    expect((await mark(x.code, 1, true)).body).toEqual({ hearts: [1] });
    const r = await mark(x.code, 0, true, "Ada");
    expect(r.status).toBe(422);
    expect(r.body.error.fields.person).toMatch(/no named people/);
    expect((await k.get(`/v1/business/shoots/${x.shoot}`, x.o.token)).body.heartsBy).toBeUndefined();
  });

  it("the people are checked when the reveal is sent: up to 6, 40 characters, each once", async () => {
    for (const people of [["A", "B", "C", "D", "E", "F", "G"], ["Ada", "ada"], ["x".repeat(41)], "Ada", [4]]) {
      const x = await setup(people);
      expect(x.sent.status).toBe(422);
      expect(x.sent.body.error.fields["reveal.people"]).toBeDefined();
    }
  });

  it("a removed file leaves every person's list; a re-send keeps the marks of the people who stay, for the files that stay", async () => {
    const x = await setup(["Ada", "Bola"]);
    await mark(x.code, 0, true, "Ada");
    await mark(x.code, 1, true, "Ada");
    await mark(x.code, 1, true, "Bola");
    const gone = await k.t.http().delete(`/v1/uploads/${x.files[1]}`).set("authorization", `Bearer ${x.o.token}`).send({});
    expect(gone.status).toBeLessThan(300);
    const after = await k.get(`/v1/business/shoots/${x.shoot}`, x.o.token);
    expect(after.body.heartsBy).toEqual([{ person: "Ada", files: [x.files[0]] }, { person: "Bola", files: [] }]);
    // re-sent with Bola replaced by Chidi: Ada keeps her mark, Chidi starts empty, Bola's marks go
    const again = await k.post(`/v1/business/client-wishes/${x.wish}/send-reveal`, x.o.token, { shoot: x.shoot, set: "proofs", again: true, reveal: k.revealBody({ people: ["Ada", "Chidi"] }) });
    expect(again.status).toBe(200);
    const link = (await k.get(`/v1/business/reveal-links/${x.id}`, x.o.token)).body;
    expect(link.heartsBy).toEqual([{ person: "Ada", hearts: [0] }, { person: "Chidi", hearts: [] }]);
    expect(link.hearts).toEqual([0]);
    // re-sent with no people: per-person marks are cleared, the flat list stays
    const flat = await k.post(`/v1/business/client-wishes/${x.wish}/send-reveal`, x.o.token, { shoot: x.shoot, set: "proofs", again: true, reveal: k.revealBody() });
    expect(flat.status).toBe(200);
    const plain = (await k.get(`/v1/business/reveal-links/${x.id}`, x.o.token)).body;
    expect(plain.heartsBy).toBeUndefined();
    expect(plain.hearts).toEqual([0]);
  });
});
