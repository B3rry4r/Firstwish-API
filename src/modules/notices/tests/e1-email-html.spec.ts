import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { ResendEmail, formatFrom } from "../../../common/ports/adapters/resend.adapter";
import { TEMPLATES, TEMPLATE_KEYS, fill, fillSubject } from "../catalog";
import { escapeHtml, renderEmailHtml } from "../email-layout";

const ROOT = join(__dirname, "../../../..");
const rows = (JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/MessageTemplate.json"), "utf8")) as { rows: { key: keyof typeof TEMPLATES; subject: string; body: string }[] }).rows;
const SAMPLE: Record<string, string> = {
  name: "Ada", for: "Tunde", date: "14 March 2031", link: "https://firstwish.example/w/abc", code: "482915", business: "Studio", allowed: "3", used: "5",
  month: "December 2026", last4: "4821", bank: "Bank", count: "4", subject: "Hello", text: "Thanks.", amount: "NGN 100", items: "A wish", reference: "R1",
  days: "7 days", lead: "Start the wish here:", years: "2 years", plan: "starter", video: "A video file is ready.",
  what: "birthday", ask: "The question: What do you love most about her?", when: "Please add yours before 14 March 2031.",
  from: "Ada", wish_link: "https://firstwish.example/w/abc", take_down_link: "https://firstwish.example/receiver/t?choice=take-down",
};
const dataFor = (k: keyof typeof TEMPLATES) => Object.fromEntries(TEMPLATES[k].allowed.map((n) => [n, SAMPLE[n]]));

describe("ME1 email html", () => {
  it("every template has an html part beside its text, in the shared layout", () => {
    expect(rows.map((r) => r.key).sort()).toEqual([...TEMPLATE_KEYS].sort());
    for (const r of rows) {
      const data = dataFor(r.key);
      const html = renderEmailHtml({ template: r.key, subject: fillSubject(r.subject, data), text: fill(r.body, data), data, siteUrl: "https://site.example" });
      expect(html).toMatch(/^<!doctype html>/);
      expect(html).toContain("max-width:600px");
      const lean = !["sealed", "opens", "opened", "reveal"].includes(r.key); // MAIL1B / FB08 (E3): every mail but the wish-moment ones is quiet (no hero, no link row); code-email.spec.ts checks the code form
      expect(html).toMatch(/<img class="fw-lt" src="https:\/\/[^"]+\/email\/lockup\.png" width="168" height="45" alt="firstwish"/);
      expect(html).toMatch(/<img class="fw-dk" src="https:\/\/[^"]+\/email\/lockup-dark\.png"/);
      expect(html).toContain("prefers-color-scheme: dark");
      expect(html).toMatch(/<h1[^>]*>[^<]*<\/h1>/);
      expect(html).not.toMatch(new RegExp(`<h1[^>]*>[^<]*${data.code ? String(data.code) : "\\u0000"}`));
      expect(html).not.toMatch(/FIRSTWISH|&#9679;|<script|url\(/);
      expect(html.match(/<img/g)).toHaveLength(["sealed", "opens", "opened", "reveal"].includes(r.key) ? 4 : 3);
      expect(html).toMatch(/<div style="display:none[^>]*>[^<]+/);
      expect(html).toContain("Need help?");
      for (const path of lean ? ["/contact"] : ["/contact", "/how", "/privacy", "/terms"]) expect(html).toContain(`href="https://site.example${path}"`);
      expect(html).toContain("/email/mark.png");
      expect(html).toContain("You are getting this because");
      expect(html).toContain(TEMPLATES[r.key].mutable ? "turn this message off" : "cannot be turned off");
    }
  });
  it("E3: the preheader and the details come from the notice's own data, escaped", () => {
    const d = { for: "<b>Tunde</b>", date: "14 March 2031", name: "Ada" };
    const html = renderEmailHtml({ template: "sealed", subject: "s", text: "Hi", data: d });
    expect(html).toContain("Your wish for &lt;b&gt;Tunde&lt;/b&gt; is sealed. It opens on 14 March 2031.");
    expect(html).toContain(">Opens on</td>");
    const rec = renderEmailHtml({ template: "receipt", subject: "s", text: "Hi", data: { amount: "NGN 1", items: "A wish", reference: "R9" } });
    expect(rec).toContain(">R9</td>");
    const bare = renderEmailHtml({ template: "sealed", subject: "s", text: "Hi", data: {} });
    expect(bare).not.toContain(`class="fw-det"`);
  });
  it("E3 patch 2: a receipt and a refund keep a details table with a total, even when the body says the same", () => {
    const text = "We received your payment of NGN 12,500.00.\n\nOne wish\n\nReference: R9";
    const data = { amount: "NGN 12,500.00", items: "One wish: NGN 12,500.00\nVAT included in this amount: NGN 875.00", reference: "R9", when: "14 March 2031, 15:42", method: "Card" };
    const rec = renderEmailHtml({ template: "receipt", subject: "s", text, data });
    expect(rec).toContain(`class="fw-det"`);
    for (const cell of [">R9</td>", ">14 March 2031, 15:42</td>", ">Card</td>", ">Total paid</td>", ">₦12,500</td>", "One wish: ₦12,500<br>VAT included in this amount: ₦875"]) expect(rec).toContain(cell);
    const ref = renderEmailHtml({ template: "refund", subject: "s", text: "Hi", data: { amount: "NGN 1,500.50", reference: "R9" } });
    expect(ref).toContain(">Total refunded</td>");
    expect(ref).toContain(">₦1,500.50</td>");
    expect(ref).not.toContain("Card");
  });
  it("the lockup comes from the configured site address", () => {
    const html = renderEmailHtml({ template: "sealed", subject: "s", text: "x", data: {}, siteUrl: "https://site.example/" });
    expect(html).toContain('src="https://site.example/email/lockup.png"');
  });
  it("a code stands out; a link becomes a button", () => {
    const code = renderEmailHtml({ template: "code", subject: "s", text: "Your code is 482915.", data: { code: "482915" } });
    expect(code).toMatch(/font-size:34px[^>]*>482915<\/td>/);
    const reveal = renderEmailHtml({ template: "reveal", subject: "s", text: "Open them here:\nhttps://x.example/w/a\n\nBye", data: { link: "https://x.example/w/a", business: "B" } });
    expect(reveal).toContain(">See your photos</a>");
    expect(reveal.match(/href="https:\/\/x\.example\/w\/a"/g)).toHaveLength(2);
    expect(reveal).toContain("If the button does not work");
    expect(reveal).toContain("background-color:#ad5830"); // SW4 E13: white on #ad5830 is 4.98:1, on the old copper 3.79
    expect(reveal).not.toMatch(/color:#ffffff;background-color:#c8693a/);
  });
  it("escapes every filled value: a name with a tag stays text", () => {
    const evil = `<script>alert("x")</script> & 'q'`;
    const html = renderEmailHtml({ template: "sealed", subject: evil, text: `Hi ${evil},\n\nbody`, data: { name: evil, code: evil } });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;q&#39;");
    const bad = renderEmailHtml({ template: "reveal", subject: "s", text: "x", data: { link: `javascript:alert(1)` } });
    expect(bad).not.toContain("javascript:");
    expect(escapeHtml("<>&\"'")).toBe("&lt;&gt;&amp;&quot;&#39;");
    const q = renderEmailHtml({ template: "opens", subject: "s", text: `see https://x.example/a"onmouseover="y`, data: {} });
    expect(q).not.toContain(`"onmouseover`);
  });
  it("the sender shows the name before the bare address", () => {
    expect(formatFrom("Firstwish", "wishes@example.test")).toBe(`"Firstwish" <wishes@example.test>`);
    expect(formatFrom('Fi"rst\r\nwish', "a@b.test")).toBe(`"First wish" <a@b.test>`.replace("First wish", "Firstwish"));
    expect(formatFrom("Firstwish", "Other <a@b.test>")).toBe("Other <a@b.test>");
  });
  it("Resend sends the From with the name and the html", async () => {
    const bodies: Record<string, unknown>[] = [];
    const srv: Server = createServer((req, res) => {
      let b = "";
      req.on("data", (c) => (b += c));
      req.on("end", () => {
        bodies.push(JSON.parse(b));
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify({ id: "m1" }));
      });
    });
    await new Promise<void>((r) => srv.listen(0, "127.0.0.1", r));
    try {
      const base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
      const msg = { to: "a@example.com", subject: "S", text: "T", html: "<p>T</p>" };
      await new ResendEmail("k", "wishes@example.test", base).send(msg);
      await new ResendEmail("k", "wishes@example.test", base, "Wish House").send(msg);
      expect(bodies[0].from).toBe(`"Firstwish" <wishes@example.test>`);
      expect(bodies[1].from).toBe(`"Wish House" <wishes@example.test>`);
      expect(bodies[0].html).toBe("<p>T</p>");
    } finally {
      await new Promise((r) => srv.close(r));
    }
  });
});
