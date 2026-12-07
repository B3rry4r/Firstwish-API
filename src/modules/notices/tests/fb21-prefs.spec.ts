import { account, B12App, b13App, bearer } from "../../showing/tests/b13-kit";
import { MUTABLE_KEYS, TEMPLATES } from "../catalog";
import { NOTICE_SETTINGS_PATH, renderEmailHtml } from "../email-layout";

describe("FB21: the notice settings read (YOU-A4, YOU-E2)", () => {
  let t: B12App;
  beforeAll(async () => { t = await b13App(); });
  afterAll(() => t.close());
  const send = (token: string, body: Record<string, unknown>) => t.http().patch("/v1/me/notice-prefs").set(bearer(token)).send(body);

  it("a body with no list reads the choices and lists every kind the catalog lets a person turn off, never the sign-in code", async () => {
    const me = await account(t);
    expect((await t.http().patch("/v1/me/notice-prefs").send({})).status).toBe(401);
    const r = await send(me.token, {});
    expect(r.status).toBe(200);
    expect(r.body.muted).toEqual([]);
    const keys = (r.body.kinds as { key: string }[]).map((k) => k.key);
    expect(keys).toEqual([...MUTABLE_KEYS]);
    for (const k of ["sealed", "opens", "opened", "date-reminder"]) expect(keys).toContain(k);
    for (const k of ["code", "receipt", "invite"]) expect(keys).not.toContain(k);
    for (const k of r.body.kinds as { when: string }[]) expect(k.when).not.toMatch(/\([A-Z]{1,3}\d+\)/); // no staff ticket codes in words a person reads
    for (const k of r.body.kinds as { key: keyof typeof TEMPLATES; label: string }[]) expect(k.label).toBe(TEMPLATES[k.key].label);
  });

  it("GET /v1/me/notice-prefs reads the same choices (401 signed out) and changes nothing", async () => {
    const me = await account(t);
    expect((await t.http().get("/v1/me/notice-prefs")).status).toBe(401);
    await send(me.token, { muted: ["opened"] });
    const g = await t.http().get("/v1/me/notice-prefs").set(bearer(me.token));
    expect(g.status).toBe(200);
    expect(g.body).toEqual((await send(me.token, {})).body);
    expect(g.body.muted).toEqual(["opened"]);
  });

  it("muted null or a non-list is 422 with words, never 500; an empty body is still the read", async () => {
    const me = await account(t);
    for (const bad of [null, "opened", 5, {}, [1]]) {
      const r = await send(me.token, { muted: bad });
      expect(r.status).toBe(422);
      expect(r.body.error.fields.muted).toBeTruthy();
    }
    expect((await send(me.token, {})).status).toBe(200);
  });

  it("turning one off persists and a read after shows it; reading again changes nothing; another account is untouched", async () => {
    const me = await account(t);
    const other = await account(t);
    expect((await send(me.token, { muted: ["opened"] })).body.muted).toEqual(["opened"]);
    expect((await send(me.token, {})).body.muted).toEqual(["opened"]);
    expect((await send(other.token, {})).body.muted).toEqual([]);
    expect((await send(me.token, { muted: ["receipt"] })).status).toBe(422);
  });

  it("the footer of a message a person can turn off links 'notice settings' to the settings screen; one they cannot says so", () => {
    const data = { name: "Ada", for: "Tunde", date: "14 March 2031" };
    const html = renderEmailHtml({ template: "sealed", subject: "s", text: "t", data, siteUrl: "https://site.example" });
    expect(html).toContain(`<a class="fw-a" href="https://site.example${NOTICE_SETTINGS_PATH}"`);
    expect(html).toMatch(/turn this message off in your <a[^>]*>notice settings<\/a>/);
    const code = renderEmailHtml({ template: "code", subject: "s", text: "t", data: { code: "123456" }, siteUrl: "https://site.example" });
    expect(code).not.toContain(NOTICE_SETTINGS_PATH);
    expect(code).toContain("cannot be turned off");
  });
});
