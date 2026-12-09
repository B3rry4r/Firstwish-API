import { checkAccountLock, holdsAnyAccountLock, noteAccountLock, noteWishLock } from "./lock-tracker";

/**
 * LOCK-ORDER tripwire, the one place every transaction passes (PrismaService.$transaction wraps the transaction client with this in
 * test mode). It sees EVERY statement that takes a row lock on wish or account, whatever wrote it:
 *  - Prisma model writes on wish and account (update, updateMany, upsert, delete, deleteMany);
 *  - raw SQL that UPDATEs or DELETEs on those two tables, or SELECTs from them FOR UPDATE / FOR SHARE (also NO KEY / OF alias).
 * A wish statement records that the transaction holds a wish row; an account statement is checked (and recorded) like lockAccount.
 * What it cannot see: a statement on the ROOT client made inside a transaction callback (it runs on another connection, in its own
 * statement, and holds nothing past it), and a lock taken by a database trigger.
 */
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const RAW = new Set(["$queryRaw", "$executeRaw", "$queryRawUnsafe", "$executeRawUnsafe"]);
const WRITES = new Set(["update", "updateMany", "delete", "deleteMany", "upsert"]);
const FORLOCK = /\bFOR\s+(?:NO KEY\s+)?(?:UPDATE|SHARE)\b(?:\s+OF\s+(\w+))?/i;
const TABLE = (t: string) => new RegExp(`\\bFROM\\s+"?(?:public"\\."?)?${t}"?(?:\\s+(?:AS\\s+)?(?!JOIN|LEFT|INNER|WHERE|FOR|ORDER|LIMIT|ON\\b)(\\w+))?`, "i");

function idsIn(x: unknown): string[] {
  try {
    return [...JSON.stringify(x ?? null).matchAll(UUID)].map((m) => m[0].toLowerCase());
  } catch {
    return [];
  }
}

function sqlOf(a: unknown[]): { sql: string; vals: unknown[] } {
  const f = a[0] as { strings?: string[]; values?: unknown[]; sql?: string } | string[] | string | undefined;
  if (typeof f === "string") return { sql: f, vals: a.slice(1) };
  if (Array.isArray(f)) return { sql: f.join("?"), vals: a.slice(1) };
  if (f && f.strings) return { sql: f.strings.join("?"), vals: f.values ?? [] };
  return { sql: String(f?.sql ?? ""), vals: f?.values ?? [] };
}

/** Which of the two tables does this SQL lock rows of? */
export function lockedTable(sql: string): "wish" | "account" | null {
  const s = sql.replace(/\s+/g, " ").trim();
  if (/^UPDATE\s+"?(?:public"\."?)?wish"?\s+SET/i.test(s) || /^DELETE\s+FROM\s+"?(?:public"\."?)?wish"?\b/i.test(s)) return "wish";
  if (/^UPDATE\s+"?(?:public"\."?)?account"?\s+SET/i.test(s) || /^DELETE\s+FROM\s+"?(?:public"\."?)?account"?\b/i.test(s)) return "account";
  const fl = s.match(FORLOCK);
  if (!fl) return null;
  const of = fl[1]?.toLowerCase();
  const w = TABLE("wish").exec(s);
  const a = TABLE("account").exec(s);
  if (of) {
    if (w && (of === "wish" || of === w[1]?.toLowerCase())) return "wish";
    if (a && (of === "account" || of === a[1]?.toLowerCase())) return "account";
    return null;
  }
  if (w && a) return w.index < a.index ? "wish" : "account";
  return w ? "wish" : a ? "account" : null;
}

function see(tx: object, table: "wish" | "account", ids: string[]): void {
  if (table === "wish") {
    noteWishLock(tx, ids.length ? ids : ["*"]);
    return;
  }
  if (ids.length) for (const id of ids) checkAccountLock(tx, id);
  else if (!holdsAnyAccountLock(tx)) checkAccountLock(tx, "*");
  for (const id of ids) noteAccountLock(tx, id);
  if (!ids.length) noteAccountLock(tx, "*");
}

/** Wraps an interactive transaction client. The wrapper is the object every caller (and the tracker) sees for the whole transaction. */
export function watchTx<T extends object>(tx: T): T {
  const proxy: T = new Proxy(tx, {
    get(target, prop) {
      const v = Reflect.get(target, prop, target) as unknown;
      if (typeof prop === "string" && RAW.has(prop) && typeof v === "function") {
        return (...a: unknown[]) => {
          const { sql, vals } = sqlOf(a);
          const table = lockedTable(sql);
          if (table) see(proxy, table, idsIn(vals));
          return (v as (...x: unknown[]) => unknown).apply(target, a);
        };
      }
      if ((prop === "wish" || prop === "account") && v && typeof v === "object") {
        return new Proxy(v as object, {
          get(t2, p2) {
            const f = Reflect.get(t2, p2, t2) as unknown;
            if (typeof p2 === "string" && WRITES.has(p2) && typeof f === "function") {
              return (...a: unknown[]) => {
                see(proxy, prop, idsIn((a[0] as { where?: unknown } | undefined)?.where));
                return (f as (...x: unknown[]) => unknown).apply(t2, a);
              };
            }
            return typeof f === "function" ? (f as (...x: unknown[]) => unknown).bind(t2) : f;
          },
        });
      }
      return typeof v === "function" ? (v as (...x: unknown[]) => unknown).bind(target) : v;
    },
  });
  return proxy;
}
