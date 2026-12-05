import { createHash } from "node:crypto";

/** The id rule of scripts/seed.mjs seedId(key), in one place for every test kit (seed-id.spec.ts proves the two agree). */
export function seedId(key: string): string {
  const h = createHash("sha256").update(`firstwish-seed:${key}`).digest();
  const b = Buffer.alloc(16);
  b.writeUIntBE(Date.UTC(2026, 10, 15), 0, 6);
  h.copy(b, 6, 0, 10);
  b[6] = 0x70 | (b[6] & 0x0f);
  b[8] = 0x80 | (b[8] & 0x3f);
  const x = b.toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}
