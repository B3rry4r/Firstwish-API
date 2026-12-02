import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { chromiumHostRules, plainWords } from "../chromium-video-renderer";

/** VX1: the browser's name rules must leave its own proxy (127.0.0.1) alone, or newer Chromium cannot reach the proxy at all. */
describe("VX1 the browser's name rules", () => {
  it("excludes the allowed hosts and the proxy's own address, and maps everything else to nothing", () => {
    const r = chromiumHostRules(["web.example.test", "api.example.com:443", "*.cdn.example.com"]);
    expect(r.startsWith("MAP * ~NOTFOUND , ")).toBe(true);
    expect(r).toContain("EXCLUDE web.example.test");
    expect(r).toContain("EXCLUDE api.example.com");
    expect(r).not.toContain("cdn.example.com");
    expect(r).toContain("EXCLUDE 127.0.0.1");
  });
  it("says a refused proxy and an unknown name in plain words", () => {
    expect(plainWords("page.goto: net::ERR_PROXY_CONNECTION_FAILED at https://x/render/[token]")).toBe("the browser could not reach the render's own proxy (ERR_PROXY_CONNECTION_FAILED)");
    expect(plainWords("net::ERR_NAME_NOT_RESOLVED")).toContain("address was not found");
    expect(plainWords("net::ERR_CONNECTION_RESET")).toBe("the wish page could not be opened (ERR_CONNECTION_RESET)");
  });
});

const CHROMIUM = process.env.RENDER_CHROMIUM_PATH || "/opt/pw-browsers/chromium";
const PW = process.env.RENDER_PLAYWRIGHT_MODULE || "/opt/node-tools/node_modules/playwright-core";
const real = existsSync(CHROMIUM) && existsSync(PW) ? describe : describe.skip;
real("VX1 a real browser through a loopback proxy with these rules", () => {
  it("reaches an allowed host through the proxy", async () => {
    const proxy = createServer((_q, r) => r.end("through the proxy")).listen(0, "127.0.0.1");
    await new Promise((r) => proxy.once("listening", r));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { chromium } = require(PW) as { chromium: { launch(o: object): Promise<{ newPage(): Promise<{ goto(u: string, o: object): Promise<unknown>; content(): Promise<string> }>; close(): Promise<void> }> } };
    const b = await chromium.launch({
      executablePath: CHROMIUM, headless: true, args: [`--host-resolver-rules=${chromiumHostRules(["wish.test"])}`],
      proxy: { server: `http://127.0.0.1:${(proxy.address() as { port: number }).port}`, bypass: "<-loopback>" },
    });
    try {
      const p = await b.newPage();
      await p.goto("http://wish.test/x", { timeout: 10_000 });
      expect(await p.content()).toContain("through the proxy");
    } finally {
      await b.close();
      proxy.close();
    }
  }, 30_000);
});
