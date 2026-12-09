/** A deadlock (40P01) or serialization failure (40001) as Prisma or the driver word it. */
export function isRetryableDbError(e: unknown): boolean {
  const x = e as { code?: string; message?: string; meta?: { code?: string; message?: string } } | null;
  if (!x) return false;
  if (x.code === "P2034" || x.code === "40P01" || x.code === "40001" || x.meta?.code === "40P01" || x.meta?.code === "40001") return true;
  return /deadlock detected|could not serialize access|40P01|40001/i.test(`${x.message ?? ""} ${x.meta?.message ?? ""}`);
}

/**
 * ERASE-LATE: runs a whole transaction again when the database chose it as the loser of a deadlock or a serialization failure, up to 3
 * runs in all, then fails as before. Only for work that is safe to repeat (an erase is: erasing an erased thing changes nothing).
 */
export async function retryOnDeadlock<T>(run: () => Promise<T>, tries = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try {
      return await run();
    } catch (e) {
      if (i >= tries || !isRetryableDbError(e)) throw e;
      await new Promise((r) => setTimeout(r, 20 * i + Math.floor(Math.random() * 30)));
    }
  }
}
