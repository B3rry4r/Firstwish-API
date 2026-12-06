import { ResendEmail } from "../../../common/ports/adapters/resend.adapter";
import { TEMPLATE_KEYS } from "../catalog";
import { codeMessage } from "../code-email";
import { renderEmailHtml } from "../email-layout";
import { unsubscribable } from "../notices.service";

function page(key: "code" | "invite", data: Record<string, unknown>) {
  const m = codeMessage(key, "ada@example.com", data);
  return { ...m, html: renderEmailHtml({ template: key, subject: m.subject, text: m.text, data }) };
}

describe("MAIL1 code emails", () => {
  it("subjects say what the code is for, the body names the address and what it opens", () => {
    const user = page("code", { code: "482913" });
    expect(user.subject).toBe("Firstwish sign-in code: 482913");
    expect(user.text).toContain("for ada@example.com");
    expect(user.text).toContain("opens the Firstwish app");
    const staff = page("code", { code: "482913", audience: "team" });
    expect(staff.subject).toBe("Firstwish team sign-in code: 482913");
    expect(staff.text).toContain("opens the team dashboard");
    const invite = page("invite", { code: "482913" });
    expect(invite.subject).toBe("You are invited to the Firstwish team");
    expect(invite.text).toContain("for ada@example.com");
    expect(invite.text).toContain("team dashboard");
  });
  it("the html is plain and under 3 KB: no images, fonts, links, scripts or banner", () => {
    for (const p of [page("code", { code: "482913" }), page("code", { code: "482913", audience: "team" }), page("invite", { code: "482913" })]) {
      expect(Buffer.byteLength(p.html)).toBeLessThan(3072);
      expect(p.html).toContain("482913");
      expect(p.html).not.toMatch(/<img|<link|<script|<a |url\(|@font-face|googleapis|<style|http/i);
    }
  });
  it("every other template keeps the branded layout", () => {
    for (const k of TEMPLATE_KEYS.filter((x) => x !== "code" && x !== "invite")) {
      expect(renderEmailHtml({ template: k, subject: "s", text: "x", data: {} })).toContain("prefers-color-scheme: dark");
    }
  });
  it("List-Unsubscribe only on mail a person may turn off, never a code, invite or receipt", () => {
    expect(unsubscribable("code")).toBe(false);
    expect(unsubscribable("invite")).toBe(false);
    expect(unsubscribable("receipt")).toBe(false);
    expect(unsubscribable("sealed")).toBe(true);
  });
  it("the provider call: a stable From, Reply-To when given, no tracking fields, the header only when given", async () => {
    const bodies: Record<string, unknown>[] = [];
    const realFetch = global.fetch;
    global.fetch = ((_u: unknown, init?: { body?: string }) => {
      bodies.push(JSON.parse(String(init?.body)));
      return Promise.resolve(new Response(JSON.stringify({ id: "m1" }), { status: 200, headers: { "content-type": "application/json" } }));
    }) as typeof fetch;
    try {
      const r = new ResendEmail("k", "hello@moxnafrica.com", "http://resend.invalid");
      await r.send({ to: "a@example.com", subject: "s", text: "t", html: "<p>t</p>" });
      await r.send({ to: "a@example.com", subject: "s", text: "t", replyTo: "reply+x@moxnafrica.com", listUnsubscribe: "<mailto:hello@moxnafrica.com?subject=unsubscribe>" });
    } finally {
      global.fetch = realFetch;
    }
    expect(bodies[0].from).toBe('"Firstwish" <hello@moxnafrica.com>');
    expect(JSON.stringify(bodies[0])).not.toMatch(/track|headers|reply_to/i);
    expect(bodies[1].reply_to).toEqual(["reply+x@moxnafrica.com"]);
    expect(bodies[1].headers).toEqual({ "List-Unsubscribe": "<mailto:hello@moxnafrica.com?subject=unsubscribe>" });
  });
});
