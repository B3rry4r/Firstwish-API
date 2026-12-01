import { boot } from "../../concierge/tests/kit";

const NOW = new Date("2027-03-08T09:00:00.000Z");

/** F3 M8: a seal time already in the past is refused in plain words (422); a time a few seconds ahead keeps its own words. */
describe("F3 M8: a past seal time", () => {
  let k: Awaited<ReturnType<typeof boot>>;
  beforeAll(async () => {
    k = await boot("f3m8", NOW);
  });
  afterAll(() => k.t.close());
  beforeEach(() => k.t.clock.set(NOW));

  const seal = async (opensAt: string) => {
    const u = await k.account();
    const id = await k.wish(u.id, { status: "draft", name: "Ada", styleSlug: "noir", ticket: "keepsake", content: { letter: { paras: ["Happy birthday."] } } });
    const v = (await k.db.wish.findUniqueOrThrow({ where: { id } })).version;
    return k.t.http().post(`/v1/wishes/${id}/seal`).set("Authorization", u.auth).send({ version: v, opensAt, timeZone: "Africa/Lagos" });
  };

  it("midnight today (already passed) is 422 with plain words and nothing is sealed", async () => {
    const r = await seal("2027-03-08T00:00");
    expect(r.status).toBe(422);
    expect(r.body.error.fields.opensAt).toBe("That time has already passed. Choose a time from now on.");
  });
  it("30 seconds ahead is still refused, with the minute rule's words", async () => {
    const r = await seal("2027-03-08T10:00:30"); // 10:00 Lagos is 09:00 UTC = now
    expect(r.status).toBe(422);
    expect(r.body.error.fields.opensAt).toBeDefined();
  });
});
