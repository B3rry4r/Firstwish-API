import { StandinClock } from "../../../common/ports/clock.port";
import { type PortPing, pingError } from "../../../common/ports/ping";
import { ProviderStatus } from "../provider-status";
import { SettingsService } from "../settings.service";

const ok = (): { ping: () => Promise<PortPing> } => ({ ping: () => Promise.resolve({ state: "ok" } as PortPing) });
const status = (over: Record<string, { ping: () => Promise<PortPing> }> = {}, video: object = { ...ok(), describe: () => ({ real: true, missing: [] }) }) => {
  const p = { payments: ok(), refunds: ok(), payouts: ok(), email: ok(), storage: ok(), ai: ok(), screening: ok(), imageSizes: ok(), mediaClean: ok(), ...over };
  return new ProviderStatus({ PROVIDERS: "live" } as never, new StandinClock(new Date("2040-01-01T00:00:00Z")), p.payments as never, p.refunds as never, p.payouts as never, p.email as never, p.storage as never, p.ai as never, p.screening as never, video as never, p.imageSizes as never, p.mediaClean as never);
};

describe("F3 H2: the Storage line says which part failed", () => {
  it("the bucket answered and ffmpeg is missing: the line names the cleaner, not the bucket, and says the bucket passed", async () => {
    const s = status({ mediaClean: { ping: () => Promise.resolve(pingError("ffmpeg is not installed on the server, so voices, clips and videos are refused until it is.")) } });
    const r = await s.state("storage");
    expect(r.connected).toBe(false);
    expect(r.line).toContain("Voice and video cleaning: ffmpeg is not installed");
    expect(r.line).toContain("Passed: Storage, Image sizing.");
    expect(r.line).not.toContain("Storage:");
  });
  it("a bucket that does not answer is named Storage", async () => {
    const r = await status({ storage: { ping: () => Promise.resolve(pingError("the bucket refused")) } }).state("storage");
    expect(r.line).toContain("Storage: the bucket refused");
  });
});

describe("F3 H1: the Providers read always has the video maker's line", () => {
  const settings = (rows: { key: string; name: string; who: string }[]) => new SettingsService({ provider: { findMany: () => Promise.resolve(rows), } , renderJob: { findFirst: () => Promise.resolve(null) } } as never, null as never, null as never, {} as never, status());
  it("a database seeded with the four older rows still lists the video maker, working", async () => {
    const list = await settings([{ key: "payments", name: "Payments", who: "Paystack" }, { key: "email", name: "Email", who: "Resend" }, { key: "ai", name: "AI", who: "Anthropic" }, { key: "storage", name: "Storage", who: "" }]).providers();
    expect(list.map((p) => p.key)).toEqual(["payments", "email", "ai", "storage", "video"]);
    expect(list[4].line).toContain("The video maker is working");
  });
  it("no rows at all lists all five; a video row is not listed twice", async () => {
    expect((await settings([]).providers()).map((p) => p.key)).toEqual(["payments", "email", "ai", "storage", "video"]);
    expect((await settings([{ key: "video", name: "Video", who: "" }]).providers()).filter((p) => p.key === "video")).toHaveLength(1);
  });
});
