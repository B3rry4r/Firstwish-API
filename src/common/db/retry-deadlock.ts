/**
 * A deadlock (40P01) or serialization failure (40001), decided by the error's own CODE fields only, never by its message text:
 * Prisma's P2034, P2010 ("Raw query failed") carrying one of them in meta.code, or the driver's own `code`.
 */
export function isRetryableDbError(e: unknown): boolean {
  const x = e as { code?: unknown; meta?: { code?: unknown } } | null;
  if (!x || typeof x !== "object") return false;
  const retry = (c: unknown) => c === "40P01" || c === "40001";
  if (x.code === "P2034") return true;
  if (retry(x.code)) return true;
  return x.code === "P2010" && retry(x.meta?.code);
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
