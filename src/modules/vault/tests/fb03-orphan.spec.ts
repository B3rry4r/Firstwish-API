import { FileJobs, ORPHAN_VAULT_MAX_AGE_MS } from "../../stored-files/file-jobs";
import { vaultLimitBytes } from "../../stored-files/stored-files.service";
import { ShootsService } from "../shoots.service";
import { useKit } from "./ab9-kit";

const DAY = 24 * 3_600_000;

describe("FB03 PRO-02: orphan vault files released", () => {
  const k = useKit();
  const space = async (token: string) => (await k.get("/v1/business/vault/space", token)).body as { used: number };
  const age = (days: number, ...ids: string[]) =>
    k.db.$executeRaw`UPDATE stored_file SET "updatedAt" = ${new Date(k.t.clock.now().getTime() - days * DAY)} WHERE id = ANY(${ids}::uuid[])`;
  const jobs = () => k.t.app.get(FileJobs);
  const ticket = (token: string, bytes: number) => k.post("/v1/uploads", token, { purpose: "vault", contentType: "image/jpeg", bytes });

  it("orphan vault files released: 6 days old survives, 8 days old and unnamed goes, a shoot's file stays", async () => {
    expect(ORPHAN_VAULT_MAX_AGE_MS).toBe(7 * DAY);
    const o = await k.owner();
    const { files } = await k.shootWith(o, "proofs", 1);
    const six = await k.vaultFile(o, 700);
    const eight = await k.vaultFile(o, 5000);
    await age(6, six);
    await age(8, eight, files[0]);
    expect(await jobs().sweepOrphanVaultFiles()).toBeGreaterThanOrEqual(1);
    expect(await k.db.storedFile.count({ where: { id: eight } })).toBe(0);
    expect(await k.db.storedFile.count({ where: { id: six } })).toBe(1);
    expect(await k.db.storedFile.count({ where: { id: files[0] } })).toBe(1);
    expect((await space(o.token)).used).toBe(1000 + 700);
  });

  it("the counter falls and the ticket works again for a business at its limit", async () => {
    const o = await k.owner();
    const biz = await k.db.business.findUniqueOrThrow({ where: { id: o.businessId } });
    const limit = await vaultLimitBytes(k.db, biz, k.t.clock.now());
    const big = await k.vaultFile(o, 4000);
    await k.db.business.update({ where: { id: o.businessId }, data: { vault: BigInt(limit) } });
    expect((await ticket(o.token, 4000)).status).toBe(409);
    await age(8, big);
    await jobs().sweepOrphanVaultFiles();
    const after = await k.db.business.findUniqueOrThrow({ where: { id: o.businessId } });
    expect(after.vault).toBe(BigInt(limit) - 4000n);
    expect((await ticket(o.token, 4000)).status).toBe(201);
  });

  it("the counter never goes below 0", async () => {
    const o = await k.owner();
    const f = await k.vaultFile(o, 4000);
    await k.db.business.update({ where: { id: o.businessId }, data: { vault: 10n } });
    await age(8, f);
    await jobs().sweepOrphanVaultFiles();
    expect((await k.db.business.findUniqueOrThrow({ where: { id: o.businessId } })).vault).toBe(0n);
  });

  it("an attach that lands in the sweep's gap is never followed by a delete: the shoot never names a deleted file", async () => {
    const o = await k.owner();
    const s = await k.t.http().post("/v1/business/shoots").set({ authorization: `Bearer ${o.token}` }).send({ client: "Ada Obi", date: "2027-02-20", title: "Race" });
    const shoot = (s.body as { id: string }).id;
    const f = await k.vaultFile(o, 900);
    await age(8, f);
    // the sweep holds the row lock; the attach waits for it, then finds the file gone and is refused
    let release!: () => void;
    const held = new Promise<void>((r) => (release = r));
    let locked!: () => void;
    const gotLock = new Promise<void>((r) => (locked = r));
    const sweepTx = k.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM stored_file WHERE id = ${f}::uuid FOR UPDATE`;
      locked();
      await held;
      await tx.storedFile.deleteMany({ where: { id: f } });
    });
    await gotLock;
    const attach = k.t.app.get(ShootsService).add(o.businessId, shoot, "proofs", { files: [f], shoot }).then(() => "attached", (e: { status?: number }) => `refused ${e.status}`);
    await new Promise((r) => setTimeout(r, 300));
    release();
    await sweepTx;
    expect(await attach).toBe("refused 422");
    const row = await k.db.shoot.findUniqueOrThrow({ where: { id: shoot } });
    expect(JSON.stringify(row.files)).not.toContain(f);
  });

  it("an attach that commits first keeps the file: the sweep's re-check sees the shoot", async () => {
    const o = await k.owner();
    const s = await k.t.http().post("/v1/business/shoots").set({ authorization: `Bearer ${o.token}` }).send({ client: "Ada Obi", date: "2027-02-20", title: "Race2" });
    const shoot = (s.body as { id: string }).id;
    const f = await k.vaultFile(o, 900);
    await age(8, f);
    // the sweep's candidate list is read, then the attach commits, then the sweep claims the row
    const real = k.db.$transaction.bind(k.db);
    let attached = false;
    const spy = jest.spyOn(k.db, "$transaction").mockImplementation((async (...a: unknown[]) => {
      if (!attached) {
        attached = true;
        await k.t.app.get(ShootsService).add(o.businessId, shoot, "proofs", { files: [f], shoot });
      }
      return (real as (...x: unknown[]) => unknown)(...a);
    }) as never);
    try {
      await jobs().sweepOrphanVaultFiles();
    } finally {
      spy.mockRestore();
    }
    expect(attached).toBe(true);
    expect(await k.db.storedFile.count({ where: { id: f } })).toBe(1);
  });

  it("sweepUnattached: the same pattern: a wish photo 8 days old and unnamed goes, one a shoot names stays", async () => {
    const o = await k.owner();
    const make = async () => {
      const id = k.ids.next();
      await k.db.storedFile.create({ data: { cleanAt: new Date(), id, ownerAccountId: o.accountId, purpose: "wish_photo", objectKey: `wish-photo/${id}/k`, contentType: "image/jpeg", bytes: 10n, status: "ready", variants: [], driver: "r2" } });
      return id;
    };
    const gone = await make();
    const kept = await make();
    await age(8, gone, kept);
    const { shoot } = await k.shootWith(o, "proofs", 1);
    await k.db.$executeRaw`UPDATE shoot SET files = ${JSON.stringify([kept])}::jsonb WHERE id = ${shoot}::uuid`;
    expect(await jobs().sweepUnattached()).toBeGreaterThanOrEqual(1);
    expect(await k.db.storedFile.count({ where: { id: gone } })).toBe(0);
    expect(await k.db.storedFile.count({ where: { id: kept } })).toBe(1);
  });
});
