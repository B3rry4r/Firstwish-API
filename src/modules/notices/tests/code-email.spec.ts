import { ResendEmail } from "../../../common/ports/adapters/resend.adapter";
import { LISTED_KEYS, TEMPLATE_KEYS } from "../catalog";
import { codeMessage } from "../code-email";
import { renderEmailHtml, whyLine } from "../email-layout";
import { unsubscribable } from "../notices.service";

function page(key: "code" | "invite", data: Record<string, unknown>) {
  const m = codeMessage(key, "ada@example.com", data, "https://site.example", whyLine(key));
  return { ...m, html: renderEmailHtml({ template: key, subject: m.subject, text: m.text, data, siteUrl: "https://site.example" }) };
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
    expect(invite.text.startsWith("Hi,\n\nYou are invited")).toBe(true);
    const down = page("code", { code: "482913", audience: "takedown" });
    expect(down.subject).toBe("Firstwish take-down code: 482913");
    expect(down.text).toContain("for ada@example.com");
    expect(down.text).toContain("confirms your take-down request");
    expect(down.text).toContain("opens nothing else");
    expect(invite.text).toContain("for ada@example.com");
    expect(invite.text).toContain("team dashboard");
  });
  it("the html keeps the branded look, in a quieter form", () => {
    for (const p of [page("code", { code: "482913" }), page("code", { code: "482913", audience: "team" }), page("invite", { code: "482913" })]) {
      expect(p.html).toContain("max-width:600px");
      expect(p.html).toContain("Bebas Neue");
      expect(p.html).toMatch(/<img class="fw-lt" src="[^"]+\/email\/lockup\.png"/);
      expect(p.html).toContain("/email/lockup-dark.png");
      expect(p.html).toContain((p.subject.includes("invited") ? "Your place on the team is ready." : "One step, and you are in."));
      expect(p.html).toMatch(/font-size:34px[^>]*>482913<\/td>/);
      expect(p.html).toContain("border-bottom:3px solid #c8693a");
      expect(p.html).toContain("/email/mark.png");
      expect(p.html).not.toContain("hero-");
      expect(p.html).not.toMatch(/>(Home|How it works|Privacy|Terms)</);
      expect(p.html).toContain(">Your sign-in code is 482913&nbsp;");
      expect(p.html.replace(/<style[\s\S]*?<\/style>|<[^>]*>/g, " ")).not.toMatch(/\b(offer|new|discover)\b/i);
      expect(p.text).not.toMatch(/\b(offer|new|discover)\b/i);
      expect(p.text).toContain("Write to us at https://site.example/contact");
      expect(p.text).toContain(whyLine(p.subject.includes("invited") ? "invite" : "code"));
    }
  });
  it("every other template keeps the branded layout", () => {
    for (const k of TEMPLATE_KEYS.filter((x) => x !== "code" && x !== "invite")) {
      expect(renderEmailHtml({ template: k, subject: "s", text: "x", data: {} })).toContain("prefers-color-scheme: dark");
    }
  });
  it("the admin message list does not offer the fixed code and invite wording", () => {
    expect(LISTED_KEYS).not.toContain("code");
    expect(LISTED_KEYS).not.toContain("invite");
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
