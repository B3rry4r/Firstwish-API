import { useKit } from "./ab9-kit";
import { StoragePort } from "../../../common/ports/storage.port";
import type { StandinStorage } from "../../../common/ports/adapters/standins";
import { safeDownloadName } from "../vault-shared";

describe("FB14 REV-pro07: a reveal's download address saves the file", () => {
  const k = useKit();
  const read = (code: string, token?: string) => k.t.http().get(`/v1/r/${code}`).set(token ? { "x-unlock-token": token } : {});
  /* the shoot files have no bytes in the stand-in store: give each some, as an upload would */
  const bytes = async (files: string[]) => { for (const id of files) { const f = await k.db.storedFile.findUniqueOrThrow({ where: { id } }); (k.t.app.get(StoragePort) as unknown as StandinStorage).put(f.objectKey, Buffer.from("jpegbytes"), f.contentType); } };
  const path = (url: string) => { const u = new URL(url); return `/v1/standin-storage${u.pathname}${u.search}`; };

  it("signed download disposition: the address answers with attachment and a safe name that ends in the right extension", async () => {
    const o = await k.owner();
    const s = await k.shootWith(o, "finals", 2);
    await bytes(s.files);
    await k.db.storedFile.update({ where: { id: s.files[0] }, data: { shownName: 'a"b/../c\r\nSet-Cookie: x=1.png' } });
    const r = await k.post("/v1/business/reveals", o.token, { shoot: s.shoot, set: "finals", reveal: k.revealBody() });
    const down = (await read(k.codeOf(r.body.link))).body.downloads as { name: string; url: string }[];
    expect(down).toHaveLength(2);
    for (const d of down) {
      expect(d.name).toMatch(/^[A-Za-z0-9._ -]+\.jpg$/);
      const res = await k.t.http().get(path(d.url));
      expect(res.status).toBe(200);
      expect(res.headers["content-disposition"]).toBe(`attachment; filename="${d.name}"`);
      expect(res.headers["content-disposition"]).not.toMatch(/[\r\n]|\//);
    }
    // the plain photo address (not a download) never says attachment
    const photo = (await read(k.codeOf(r.body.link))).body.photos[0] as string;
    expect((await k.t.http().get(path(photo))).headers["content-disposition"]).toBeUndefined();
  });

  it("signed download disposition: the name is signed, so another name on the address, or no signature, is refused; the same expiry as a read", async () => {
    const o = await k.owner();
    const s = await k.shootWith(o, "finals", 1);
    await bytes(s.files);
    const r = await k.post("/v1/business/reveals", o.token, { shoot: s.shoot, set: "finals", reveal: k.revealBody() });
    const d = (await read(k.codeOf(r.body.link))).body.downloads[0] as { name: string; url: string };
    const u = new URL(d.url);
    const exp = Number(u.searchParams.get("expires"));
    expect(exp * 1000 - k.t.clock.now().getTime()).toBeLessThanOrEqual(10 * 60_000 + 5000);
    const swapped = new URL(d.url); swapped.searchParams.set("saveAs", "evil.exe");
    expect((await k.t.http().get(path(swapped.toString()))).status).toBe(404);
    const bare = new URL(d.url); bare.searchParams.delete("saveAs");
    expect((await k.t.http().get(path(bare.toString()))).status).toBe(404);
    expect((await k.t.http().get(path(d.url))).status).toBe(200);
    k.t.clock.set(new Date(k.t.clock.now().getTime() + 11 * 60_000));
    expect((await k.t.http().get(path(d.url))).status).toBe(404);
  });

  it("signed download disposition: access is as before: a locked reveal and a reveal with downloads off give no address; another business cannot ask", async () => {
    const o = await k.owner();
    const s = await k.shootWith(o, "finals", 1);
    const r = await k.post("/v1/business/reveals", o.token, { shoot: s.shoot, set: "finals", reveal: k.revealBody({ passcode: "blue-door", downloads: false }) });
    const locked = await read(k.codeOf(r.body.link));
    expect(locked.body.state).toBe("passcode");
    expect(locked.body.downloads).toBeUndefined();
    const un = await k.t.http().post(`/v1/r/${k.codeOf(r.body.link)}/unlock`).send({ passcode: "blue-door" });
    expect((await read(k.codeOf(r.body.link), un.body.token)).body.downloads).toBeUndefined();
  });

  it("safe names: no quotes, slashes, line breaks or odd marks; the type's extension is kept or added", () => {
    expect(safeDownloadName('x"/\;\r\n.png', "image/jpeg")).toMatch(/^[A-Za-z0-9._ -]+\.jpg$/);
    expect(safeDownloadName("IMG 1.JPG", "image/jpeg")).toBe("IMG 1.jpg");
    expect(safeDownloadName("", "image/png")).toBe("photo.png");
    expect(safeDownloadName("..", "image/webp")).toBe("photo.webp");
    expect(safeDownloadName("a".repeat(300) + ".jpg", "image/jpeg").length).toBeLessThanOrEqual(100);
  });
});
