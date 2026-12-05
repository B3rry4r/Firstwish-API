import { AiWritingService } from "../../src/modules/ai-writing/ai-writing.service";
import { maskSecrets, reasonOf } from "../../src/modules/studio/studio-ai.service";
import { RenderReadService } from "../../src/modules/render-jobs/render-read.service";
import { PortTimeoutError } from "../../src/common/ports/time-limit";

describe("sw-l unit fixes (no database)", () => {
  it("A132: a bare hex string is masked, and a non-JSON provider body is not kept in the reason", () => {
    expect(maskSecrets("id 0123456789abcdef0123456789abcdef01 end")).toBe("id [hidden] end");
    expect(maskSecrets("a short ab12cd34 stays")).toBe("a short ab12cd34 stays");
    const html = reasonOf(new Error("anthropic answered 500: <html>upstream 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b internal</html>"), []);
    expect(html.reason).toBe("provider error: anthropic answered 500");
    expect(reasonOf(new Error("anthropic answered 400: invalid_request_error: tool_choice is not allowed."), []).reason).toContain("(invalid_request_error: tool_choice");
  });

  it("A133: the adapter's own 45 s fetch limit is a timeout answer, not a generic 502", async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const svc = Object.create(AiWritingService.prototype) as { db: unknown; finish: (...a: unknown[]) => Promise<unknown> };
    svc.db = { aiRequest: { updateMany } };
    const slow = Object.assign(new Error("The operation was aborted due to timeout"), { name: "TimeoutError" });
    await expect(svc.finish("id", {}, new Date(), { value: null, model: "", failure: slow })).rejects.toBeInstanceOf(PortTimeoutError);
    expect(updateMany).toHaveBeenCalled();
    await expect(svc.finish("id", {}, new Date(), { value: null, model: "", failure: new Error("boom") })).rejects.toMatchObject({ code: "ai_failed" });
  });

  it("A117: the address is limited before the token is looked up", async () => {
    const order: string[] = [];
    const svc = Object.create(RenderReadService.prototype) as { tokens: unknown; limits: unknown; read: (t: string, a: string | null) => Promise<unknown> };
    svc.limits = { keyOf: (...p: string[]) => p.join("|"), take: (b: string) => { order.push(`take:${b}`); return Promise.resolve(); } };
    svc.tokens = { isKnown: () => { order.push("isKnown"); return Promise.resolve(false); }, consume: () => Promise.reject(new Error("stop")), hashOf: () => "h" };
    await expect(svc.read("x", "1.2.3.4")).rejects.toThrow("stop");
    expect(order).toEqual(["take:render-probe", "isKnown", "take:read"]);
  });
});
