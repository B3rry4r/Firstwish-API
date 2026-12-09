import { WishLifecycleService } from "../wish-lifecycle.service";
import { boot } from "../../concierge/tests/kit";

const NOW = new Date("2027-03-08T09:00:00.000Z");
const ROUNDS = 20;
/** the other side starts i x 4 ms after the edit, so the rounds cover the edit first, both at once and the other side first */
const later = async <T>(i: number, run: () => Promise<T>): Promise<T> => {
  await new Promise((r) => setTimeout(r, i * 4));
  return run();
};

/** DRIFT-FIX-2A + LOCK-ORDER: a sealed edit racing the receiver's open, an owner erase and a take-down answers cleanly every time (the lock watch is on in tests). */
describe("DF2A: a sealed edit racing an open, an erase and a take-down", () => {
  let k: Awaited<ReturnType<typeof boot>>;
  let life: WishLifecycleService;
  beforeAll(async () => {
    k = await boot("df2a", NOW);
    life = k.t.app.get(WishLifecycleService);
  });
  afterAll(() => k.t.close());
  beforeEach(() => k.t.clock.set(NOW));

  const make = async () => {
    const u = await k.account();
    const id = await k.wish(u.id, {
      status: "sealed", name: "Ada", styleSlug: "noir", ticket: "keepsake", opensAt: new Date(NOW.getTime() - 60_000),
      content: { letter: { paras: ["Happy birthday."] } },
    });
    return { u, id };
  };
  const edit = async (u: { auth: string }, id: string, name: string) => {
    const v = (await k.db.wish.findUniqueOrThrow({ where: { id } })).version;
    return k.t.http().patch(`/v1/wishes/${id}`).set("Authorization", u.auth).send({ version: v, name });
  };

  it("edit against the open: every round one clean outcome, no deadlock", async () => {
    let editWon = 0, openWon = 0;
    for (let i = 0; i < ROUNDS; i++) {
      const { u, id } = await make();
      const [pr, op] = await Promise.all([edit(u, id, `N${i}`), later(i, () => k.db.$transaction((tx) => life.markOpened(tx, id, k.t.clock.now())))]);
      const w = await k.db.wish.findUniqueOrThrow({ where: { id } });
      expect([200, 409]).toContain(pr.status);
      expect(op.opened || w.status === "live").toBe(true);
      if (pr.status === 200) { editWon++; expect(w.name).toBe(`N${i}`); } else { openWon++; expect(w.name).toBe("Ada"); }
      expect(w.status).toBe("live");
    }
    process.stdout.write(`DF2A-RACE open: rounds=${ROUNDS} editWon=${editWon} openWon=${openWon}\n`);
    expect(editWon + openWon).toBe(ROUNDS);
  }, 120_000);

  it("edit against the owner's erase: only 200, 404 or 409", async () => {
    const seen: Record<string, number> = {};
    for (let i = 0; i < ROUNDS; i++) {
      const { u, id } = await make();
      const [pr, er] = await Promise.all([edit(u, id, `E${i}`), later(i, () => k.t.http().post(`/v1/wishes/${id}/erase`).set("Authorization", u.auth).send({}))]);
      seen[pr.status] = (seen[pr.status] ?? 0) + 1;
      expect([200, 404, 409]).toContain(pr.status);
      expect([200, 204]).toContain(er.status);
      expect((await k.db.wish.findUniqueOrThrow({ where: { id } })).erasedAt).not.toBeNull();
    }
    process.stdout.write(`DF2A-RACE erase: ${JSON.stringify(seen)}\n`);
  }, 120_000);

  it("edit against a take-down: only 200, 404 or 409", async () => {
    const seen: Record<string, number> = {};
    for (let i = 0; i < ROUNDS; i++) {
      const { u, id } = await make();
      const [pr, td] = await Promise.allSettled([edit(u, id, `T${i}`), later(i, () => life.takeDown(id, "staff.take_down"))]);
      expect(td.status).toBe("fulfilled");
      expect(pr.status).toBe("fulfilled");
      if (pr.status === "fulfilled") { seen[pr.value.status] = (seen[pr.value.status] ?? 0) + 1; expect([200, 404, 409]).toContain(pr.value.status); }
      expect((await k.db.wish.findUniqueOrThrow({ where: { id } })).status).toBe("removed");
    }
    process.stdout.write(`DF2A-RACE takedown: ${JSON.stringify(seen)}\n`);
  }, 120_000);
});
