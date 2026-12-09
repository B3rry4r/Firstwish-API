import { RoleAccessService, accessByRole } from "../../role-access/role-access.service";
import { STAFF_ROLES } from "../staff-view";
import { createStaffApp, StaffApp, tokenFor } from "./staff-kit";

/* DF3: what each role may open, as the Team screen reads it, is the table the guard checks: never a second list. */
describe("DF3: GET /v1/admin/team/access", () => {
  let t: StaffApp;
  let access: RoleAccessService;
  beforeAll(async () => {
    t = await createStaffApp();
    access = t.app.get(RoleAccessService);
  });
  afterAll(() => t.close());

  const read = (token: string) => t.http().get("/v1/admin/team/access").set("authorization", `Bearer ${token}`);

  it("one row per staff role; each row equals what the guard's own check (opens) says, section by section", async () => {
    const { token } = await tokenFor(t, ["owner"]);
    const r = await read(token);
    expect(r.status).toBe(200);
    expect(r.body.nextCursor).toBeNull();
    const rows = r.body.items as { role: string; sections: string[] }[];
    expect(rows.map((x) => x.role)).toEqual([...STAFF_ROLES]);
    const named = new Set((await access.all()).flatMap((x) => x.sections));
    expect(named.size).toBeGreaterThan(5);
    for (const row of rows) {
      for (const section of [...named, ...(row.role === "owner" ? [] : ["/admin/not-a-section"])]) {
        expect([row.role, section, row.sections.includes(section)]).toEqual([row.role, section, await access.opens([row.role as never], section)]);
      }
    }
    // the owner opens every section the table names
    expect(rows.find((x) => x.role === "owner")?.sections).toEqual([...named].sort());
  });

  it("it fails if the read and the table ever differ: a table with a role changed gives that role's new sections, the owner still every one", () => {
    const table = [
      { role: "support", sections: ["/admin", "/admin/support"] },
      { role: "finance", sections: ["/admin", "/admin/payments"] },
    ];
    const rows = accessByRole(table, ["owner", "support", "finance", "maker"]);
    expect(rows).toEqual([
      { role: "owner", sections: ["/admin", "/admin/payments", "/admin/support"] },
      { role: "support", sections: ["/admin", "/admin/support"] },
      { role: "finance", sections: ["/admin", "/admin/payments"] },
      { role: "maker", sections: [] },
    ]);
  });

  it("owner only, as the team read is: another role is refused 403", async () => {
    for (const role of ["ops", "finance", "support"] as const) {
      const { token } = await tokenFor(t, [role]);
      expect((await read(token)).status).toBe(403);
    }
    expect((await t.http().get("/v1/admin/team/access")).status).toBe(401);
  });
});
