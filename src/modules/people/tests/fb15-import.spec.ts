import { b12App, B12App, bearer, businessOwner } from "./b12-kit";

/** FB15 PROAPP-A8: the import refuses a date that cannot be read and a name that is too long, each with its field. */
describe("FB15 import refuses 31/02 birthday", () => {
  let t: B12App;
  beforeAll(async () => { t = await b12App(); });
  afterAll(() => t.close());

  it("a birthday that is not a day is refused with its field; a long name is flagged; good lines go in", async () => {
    const o = await businessOwner(t);
    const rows = [
      { name: "Ada Test", birthday: "1994-03-14", start: "2021-06-02" },
      { name: "Bola Test", birthday: "1994-02-31", start: "2021-06-02" },
      { name: "Chi Test", birthday: "1994-03-14", start: "2021-02-30" },
      { name: "N".repeat(81), birthday: "1994-03-14" },
      { name: "Eze Test", team: "T".repeat(81), birthday: "1994-03-14" },
      { name: "Fola Test", birthday: "1994-03-15" },
    ];
    const r = await t.http().post("/v1/business/people/import").set(bearer(o.token)).send({ rows });
    expect(r.status).toBe(200);
    expect(r.body.added).toBe(2);
    expect(r.body.rows).toEqual([
      { row: 1, state: "accepted" },
      { row: 2, state: "refused", field: "birthday", reason: expect.stringMatching(/birthday is not a date/) },
      { row: 3, state: "refused", field: "start", reason: expect.stringMatching(/start date is not a date/) },
      { row: 4, state: "refused", field: "name", reason: expect.stringMatching(/80 characters/) },
      { row: 5, state: "refused", field: "team", reason: expect.stringMatching(/80 characters/) },
      { row: 6, state: "accepted" },
    ]);
    expect(await t.db.person.count({ where: { businessId: o.businessId } })).toBe(2);
  });
});
