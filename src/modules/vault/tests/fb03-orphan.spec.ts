import { FileJobs } from "../../stored-files/file-jobs";
import { auth, useKit } from "./ab9-kit";

describe("FB03 PRO-02: orphan vault files released", () => {
  const k = useKit();
  const space = async (token: string) => (await k.get("/v1/business/vault/space", token)).body as { used: number };

  it("orphan vault files released: an unattached file older than the limit stops counting; a fresh one and a shoot's file stay", async () => {
    const o = await k.owner();
    const { files } = await k.shootWith(o, "proofs", 1);
    const orphan = await k.vaultFile(o, 5000);
    const fresh = await k.vaultFile(o, 700);
    const before = await space(o.token);
    expect(before.used).toBe(1000 + 5000 + 700);
    await k.db.$executeRaw`UPDATE stored_file SET "updatedAt" = ${k.t.clock.now()} WHERE id = ${fresh}::uuid`;
    await k.db.$executeRaw`UPDATE stored_file SET "updatedAt" = ${new Date(k.t.clock.now().getTime() - 3 * 3_600_000)} WHERE id IN (${orphan}::uuid, ${files[0]}::uuid)`;
    expect(await k.t.app.get(FileJobs).sweepOrphanVaultFiles()).toBeGreaterThanOrEqual(1);
    expect(await k.db.storedFile.count({ where: { id: orphan } })).toBe(0);
    expect(await k.db.storedFile.count({ where: { id: files[0] } })).toBe(1);
    expect(await k.db.storedFile.count({ where: { id: fresh } })).toBe(1);
    expect((await space(o.token)).used).toBe(1000 + 700);
    expect(auth).toBeDefined();
  });
});
