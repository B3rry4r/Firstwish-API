import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StandinVideoRenderer } from "../video-renderer";

const dir = mkdtempSync(join(tmpdir(), "swi-tok-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const req = (jobId: string) => ({ wishId: "w-1", jobId, kind: "status-video" as const, width: 1080, height: 1920, seconds: 60, token: "tok-" + jobId });

describe("A102: the stand-in's token file", () => {
  it("a file that already exists with a loose mode is made 0600 before a token goes in", async () => {
    const file = join(dir, "loose.jsonl");
    writeFileSync(file, "");
    chmodSync(file, 0o644);
    const r = new StandinVideoRenderer();
    r.tokenFile = file;
    rmSync((await r.render(req("a1"))).path);
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(readFileSync(file, "utf8")).toContain("tok-a1");
  });

  it("a link at the path is not followed: the render fails and the target gets nothing", async () => {
    const target = join(dir, "target.txt");
    writeFileSync(target, "");
    const link = join(dir, "link.jsonl");
    symlinkSync(target, link);
    const r = new StandinVideoRenderer();
    r.tokenFile = link;
    await expect(r.render(req("b1"))).rejects.toThrow();
    expect(readFileSync(target, "utf8")).toBe("");
    expect(existsSync(link)).toBe(true);
  });
});
