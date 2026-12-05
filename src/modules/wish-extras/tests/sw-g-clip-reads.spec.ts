import { fillClipLengths, forgetClipReads } from "../wish-clips";

/** A100: an old clip with no stored length is read once for parallel readers, and a file with no length is not read again. */
describe("A100: fillClipLengths reads an old clip once", () => {
  beforeEach(() => forgetClipReads());
  const row = { id: "11111111-1111-4111-8111-111111111111", objectKey: "video-clip/x", contentType: "video/mp4" };
  const fakeDb = (): { $queryRaw: jest.Mock } => ({ $queryRaw: jest.fn((s: TemplateStringsArray) => Promise.resolve(String(s[0]).includes("SELECT") ? [row] : 1)) });

  it("ten readers at once cause one read of the file", async () => {
    const port = { lengthMs: jest.fn(async () => { await new Promise((r) => setTimeout(r, 20)); return 9000; }) };
    const db = fakeDb();
    await Promise.all(Array.from({ length: 10 }, () => fillClipLengths(db as never, port as never, "w1")));
    expect(port.lengthMs).toHaveBeenCalledTimes(1);
  });

  it("an unreadable file (no length) is not probed again by the next reader", async () => {
    const port = { lengthMs: jest.fn(() => Promise.resolve(null)) };
    const db = fakeDb();
    await fillClipLengths(db as never, port, "w1");
    await fillClipLengths(db as never, port, "w1");
    expect(port.lengthMs).toHaveBeenCalledTimes(1);
  });

  it("a tool that is down is not remembered as unreadable", async () => {
    const { ClipToolUnavailable } = await import("../../../common/ports/clip-length.port");
    const port = { lengthMs: jest.fn().mockRejectedValueOnce(new ClipToolUnavailable("down")).mockResolvedValueOnce(8000) };
    const db = fakeDb();
    await expect(fillClipLengths(db as never, port as never, "w1")).rejects.toMatchObject({ status: 503 });
    await fillClipLengths(db as never, port, "w1");
    expect(port.lengthMs).toHaveBeenCalledTimes(2);
  });
});
