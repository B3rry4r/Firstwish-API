#!/usr/bin/env node
// Reference rows only: the price book (version 1, its lines in kobo, the promotion, entitlements), the staff roles and the
// sections each opens, the lifecycle terms and the PROVISIONAL payout threshold, and the catalogues the web app holds as
// constants (prisma/seed-data/*.json, written by scripts/export-seed-data.mjs; ruling Q11). Never people or wishes; the one
// account is the house (X8): handle firstwish, a creator side, no email, so it can never sign in.
// Running it twice gives the same rows: every row has a fixed id made from its natural key and is upserted. HE1: a price, the promotion and a setting are only created when absent; a figure staff changed is never put back.
//   DATABASE_URL=... node scripts/seed.mjs            (node scripts/seed.mjs styles: the styles alone)
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const priceBook = JSON.parse(readFileSync(join(ROOT, ".pipeline/declared/price-book.json"), "utf8"));
const royalties = JSON.parse(readFileSync(join(ROOT, ".pipeline/declared/royalties-payouts.json"), "utf8"));

const SEED_MS = Date.UTC(2026, 10, 15); // the day the registry froze; seed ids sort before any live row

/** A UUIDv7 with a fixed time and bits from the row's natural key, so a re-run upserts the same row. */
export function seedId(key) {
  const h = createHash("sha256").update(`firstwish-seed:${key}`).digest();
  const b = Buffer.alloc(16);
  b.writeUIntBE(SEED_MS, 0, 6);
  h.copy(b, 6, 0, 10);
  b[6] = 0x70 | (b[6] & 0x0f);
  b[8] = 0x80 | (b[8] & 0x3f);
  const x = b.toString("hex");
  return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}`;
}

/* Default (lead), owner may override: what each staff role opens (the web app's Team access table, lib/admin/d-fixtures.ts). */
const ALL = ["/admin", "/admin/wishes", "/admin/people", "/admin/moderation", "/admin/showing", "/admin/styles", "/admin/styles/review",
  "/admin/creators", "/admin/payments", "/admin/businesses", "/admin/concierge", "/admin/prices", "/admin/support", "/admin/messages",
  "/admin/numbers", "/admin/team", "/admin/audit", "/admin/settings"];
const ROLE_SECTIONS = {
  owner: ALL,
  // X16: ops reads /admin/prices (E-123); only owner and finance change a price (E-124's roles, A9).
  ops: ALL.filter((h) => !["/admin/team", "/admin/settings"].includes(h)),
  moderator: ["/admin", "/admin/wishes", "/admin/people", "/admin/moderation", "/admin/showing"],
  reviewer: ["/admin", "/admin/styles", "/admin/styles/review", "/admin/creators"],
  // TT2: support holds /admin/payments for E-145 (start a refund); every other payments route lists roles that leave support out.
  support: ["/admin", "/admin/wishes", "/admin/people", "/admin/payments", "/admin/support", "/admin/messages"],
  finance: ["/admin", "/admin/payments", "/admin/businesses", "/admin/creators", "/admin/prices", "/admin/numbers"],
  maker: ["/admin", "/admin/concierge"],
};

/* Entitlements, from the price-book declaration's behaviour (the app's account.ts, catalog.ts, pro-data.ts, studio.ts). */
const ENTITLEMENTS = {
  // Each ticket: term, photos, clips, style level and the extras it may take (catalog.ts extras table, "Yes" cells).
  // Then what each extra, keep and Concierge line grants (catalog.ts:397-413; product-plan T-36 for the rush).
  tickets: {
    moment: { termDays: 7, photos: 6, clips: 0, keepable: false, styleLevel: "starter", takes: [] },
    keepsake: { termDays: 14, photos: 15, clips: 0, keepable: true, styleLevel: "standard",
      takes: ["extra.five-photos", "extra.premium-style", "extra.portrait-video", "extra.qr-card"] },
    signature: { termDays: 30, photos: 15, clips: 0, keepable: true, styleLevel: "premium", portraitVideo: true, qrCard: true,
      friendMessagesMax: 10, takes: ["extra.five-photos"] },
    premiere: { termDays: 60, photos: 20, clips: 3, clipSeconds: 15, keepable: true, styleLevel: "premium", video: true,
      portraitVideo: true, qrCard: true, takes: ["extra.clip-15s", "extra.clip-60s"] },
    extras: {
      "five-photos": { photos: 5 },
      "premium-style": { styleLevel: "premium" },
      "portrait-video": { portraitVideo: true },
      "qr-card": { qrCard: true },
      "clip-15s": { clips: 1, clipSeconds: 15, video: true },
      "clip-60s": { clips: 1, clipSeconds: 60, video: true },
    },
    keeps: { month: { termDays: 30 }, half: { termDays: 182 }, year: { termDays: 365 } },
    concierge: { single: { wishes: 1 } },
  },
  keepsakeExtrasCeilingKobo: 750000n,
  passWishes: 20,
  passUpgrades: 4,
  conciergePassDiscountPercent: 20,
  vatRate: "7.5",
  creator: {
    open: { creditsOnce: 6, reviewsPerMonth: 1, drafts: 1 },
    creator: { credits: 10, reviewsPerMonth: 2, drafts: "unlimited" },
    signed: { signed: true, days: 30 },
    creditPack: { credits: 5 },
    extraReview: { reviews: 1 },
    costs: { draft: 4, change: 1 },
    sharePercent: 20,
    templateRoyaltyPercent: 25,
  },
  pro: {
    starter: { wishes: 10, logins: 1, vaultGb: 100 },
    studio: { wishes: 35, logins: 3, vaultGb: 500 },
    pack: { wishes: 5, vaultGb: 20, days: 90 },
    vault: { block: { vaultGb: 100, days: 30 }, "block-bulk": { vaultGb: 100, days: 30, fromGb: 1000 } },
  },
};

/* Z2: concierge.rush is in no web app file and by R5 the app is the truth for what is sold, so it is not seeded (listed to the
   owner; it comes back as a price line when the app sells it). A copy an earlier seed wrote is removed. */
const NOT_SOLD = new Set(["concierge.rush"]);
const SOLD_PRICES = priceBook.seed.prices.filter((p) => !NOT_SOLD.has(p.sku));

/* X8: the house. Styles and wishes made by Firstwish have an owner, and the creators list includes it. No email and no Google
   identity: no sign-in can ever reach it. "firstwish" is a reserved handle, so no person can take it. */
export const HOUSE_ACCOUNT_ID = seedId("account:house");
export const HOUSE_HANDLE = "firstwish";

async function seedHouse(db) {
  const at = new Date(SEED_MS);
  const account = { name: "Firstwish", handle: HOUSE_HANDLE, sides: ["person", "creator"], lastSide: "creator", contact: null, phone: null };
  await db.account.upsert({ where: { id: HOUSE_ACCOUNT_ID }, create: { id: HOUSE_ACCOUNT_ID, ...account, createdAt: at }, update: account });
  const creatorId = seedId("creator:house");
  const creator = { accountId: HOUSE_ACCOUNT_ID, name: "Firstwish", house: true, href: `/creators/${HOUSE_HANDLE}`, line: "Made by Firstwish" };
  await db.creator.upsert({ where: { accountId: HOUSE_ACCOUNT_ID }, create: { id: creatorId, ...creator }, update: creator });
}

/* HS3: each style that is on has one house wish that plays it: made by the house account (the house creator) from the style's own
   package (its slug, look, line and the words it says), with sample content marked as the house's (content.house: never shown as a
   person's), live, and linked at /w/house-<slug> (the styles read gives the link). Created once: a re-run makes no second one and never
   undoes a link staff switched off with the style. */
const HOUSE_PICTURES = [1, 2, 3, 5, 6, 8];
/* FB10: a house wish's kind and occasion are ones its style is made for (the maker opens "Make one like this" on the style it names, and a
   style refuses an occasion it does not list). The occasion is the first the style names for the kind, else this kind's usual one; the
   kind's own words read as a wish (never the style's description). */
const HOUSE_USUAL = { love: "anniversary", celebration: "birthday", wedding: "save-the-date", group: "birthday", teams: "staff-birthday", photographers: "birthday-shoot" };
const HOUSE_WORDS = {
  love: ["Thank you for every ordinary day with you. They are the ones I would keep.", "Whatever comes next, I want it with you."],
  celebration: ["Today is yours. I hope it is full of the people who love you.", "Thank you for being who you are. Have the best day."],
  wedding: ["We are so happy to share this with you. Please save the date.", "It would mean the world to have you there."],
  group: ["We all wanted to say it together. You matter to every one of us.", "Thank you for all of it."],
  teams: ["Thank you for the work you put in and the way you show up for the team.", "We are glad you are here."],
  photographers: ["Thank you for trusting us with your day. These are the pictures we kept.", "We hope they bring it all back."],
};
export const houseKindOccasion = (st) => {
  const kinds = Array.isArray(st.kinds) ? st.kinds : [];
  const kind = typeof kinds[0] === "string" ? kinds[0] : "celebration";
  const named = st.occasions && typeof st.occasions === "object" && !Array.isArray(st.occasions) ? st.occasions[kind] : null;
  const occasion = Array.isArray(named) && typeof named[0] === "string" ? named[0] : (HOUSE_USUAL[kind] ?? "birthday");
  return { kind, occasion };
};
export async function seedHouseWishes(db) {
  const at = new Date(SEED_MS);
  const ends = new Date(Date.UTC(2099, 11, 31));
  const opened = new Date(Date.UTC(2020, 0, 1)); // a house wish is always showing: it opened before any clock a stack can run on
  const styles = await db.style.findMany({ where: { on: true, slug: { not: null }, packaged: true }, orderBy: { slug: "asc" } });
  for (const st of styles) {
    const { kind, occasion } = houseKindOccasion(st);
    const id = seedId(`HouseWish:${st.slug}`);
    const content = {
      house: true,
      from: "Firstwish",
      letter: { paras: HOUSE_WORDS[kind] ?? HOUSE_WORDS.celebration, line: typeof st.say === "string" && st.say ? st.say : undefined },
      note: { from: "Firstwish", text: `A sample of ${st.name ?? st.slug}, made by Firstwish.` },
    };
    const row = {
      accountId: HOUSE_ACCOUNT_ID, status: "live", ticket: "premiere", kind, occasion, styleSlug: st.slug,
      timeZone: "Africa/Lagos", name: "You", no: `FW-HOUSE-${st.slug.toUpperCase()}`.slice(0, 40), content, step: 5,
      sealedAt: opened, opensAt: opened, openedAt: opened, endsAt: ends,
    };
    await db.wish.upsert({ where: { id }, create: { id, ...row, createdAt: at }, update: {} });
    /* V-FB10: the seed runs on every deploy, so it writes a house wish's kind, occasion, letter and note only while the row is as the
       seed last wrote it. content.seedHash is a hash of those four as written; a row whose four no longer hash to it was edited by staff
       and is left alone. A row with no hash (seeded before this guard, or before FB10) is brought up to date once and takes the hash. */
    const before = await db.wish.findUniqueOrThrow({ where: { id }, select: { content: true, kind: true, occasion: true } });
    const held0 = before.content && typeof before.content === "object" && !Array.isArray(before.content) ? before.content : {};
    /* keys sorted, so the stored jsonb (which reorders keys) and the seed's own object hash alike; undefined keys drop out as they do in the database */
    const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}` : JSON.stringify(v ?? null));
    const hashOf = (k, o, letter, note) => createHash("sha256").update(canon([k, o, letter ?? null, note ?? null])).digest("hex");
    const stored = typeof held0.seedHash === "string" ? held0.seedHash : null;
    const unedited = stored === null || stored === hashOf(before.kind, before.occasion, held0.letter, held0.note);
    if (unedited) {
      await db.wish.update({ where: { id }, data: { kind, occasion, content: { ...held0, letter: content.letter, note: content.note, seedHash: hashOf(kind, occasion, content.letter, content.note) } } });
    }
    const lid = seedId(`HouseWishLink:${st.slug}`);
    await db.wishLink.upsert({ where: { slug: `house-${st.slug}`.slice(0, 32) }, create: { id: lid, slug: `house-${st.slug}`.slice(0, 32), wishId: id, active: true, createdAt: at }, update: {} });
    /* QB2: the house wish is also on Now Showing, so the app's feed always has cards that play (the house creator's page lists them too).
       The row is what staff approval would write. It is made once: the wish's content is marked `listed` when it is, and a house wish
       that carries the mark is never listed again by a re-run, so a wish staff later unlisted stays unlisted. */
    const pid = seedId(`HouseShowing:${st.slug}`);
    /* QF3: a house wish holds no stored picture, so its card carries one of the site's sample pictures (never a person's) and no card is a black box */
    const cover = `/img/aisha-${HOUSE_PICTURES[styles.indexOf(st) % HOUSE_PICTURES.length]}.webp`;
    const showing = {
      wishId: id, wish: id, no: row.no, at, date: at, listedAt: at, publishedAt: at, counts: { reactions: 0, saves: 0 },
      creator: { name: "Firstwish", handle: HOUSE_HANDLE }, forName: "", from: "Firstwish", href: `/w/${`house-${st.slug}`.slice(0, 32)}`, img: cover, kind, occasion,
      occasionName: occasion, pos: "50% 25%", scope: "public", screen: { result: "house" }, mine: {}, style: st.slug, styleName: st.name || st.slug,
      title: `${st.name || st.slug}, played by Firstwish`, featured: false, own: false, name: "Firstwish", decided: { at: at.toISOString() },
    };
    const held = await db.wish.findUniqueOrThrow({ where: { id }, select: { content: true } });
    const mark = held.content && typeof held.content === "object" && !Array.isArray(held.content) ? held.content : {};
    await db.publishedWish.updateMany({ where: { id: pid }, data: { kind, occasion, occasionName: occasion } });
    await db.publishedWish.updateMany({ where: { id: pid, img: "" }, data: { img: cover, pos: "50% 25%" } }); // rows listed before QF3 get a picture too
    if (!mark.listed) {
      await db.publishedWish.upsert({ where: { id: pid }, create: { id: pid, ...showing }, update: {} });
      await db.wish.update({ where: { id }, data: { content: { ...mark, listed: true } } });
    }
  }
}

/* Lifecycle terms (DEC-70), from the wish-lifecycle declaration and the app's account.ts. */
const LIFECYCLE = {
  HOLD_DAYS: 365,
  RESTORE_DAYS: 30,
  TERM_DAYS: { moment: 7, keepsake: 14, signature: 30, premiere: 60 },
  restingHoldMonths: 12,
  restoreWindowDays: 30,
  /* CC3 (PROVISIONAL, listed to the owner): a wish's content is at most this many bytes. The web app's catalog gives no chapters
     limit per ticket (only lists of chapter names), so none is seeded. */
  wishContentMaxBytes: 262144,
};

/* EE1: the time limit of one run of each kind of job, in seconds. A kind with no row runs under 60. PROVISIONAL. */
const JOB_TIME_LIMITS = {
  "open-wish": 60, "rest-wish": 60, "erase-wish": 60, "erase-now": 60, "restore-window-end": 60, "send-notice": 60,
  "abandon-payment": 60, "upload-cleanup": 120, "make-image-sizes": 120,
};

/* Q11: the config tables no route writes, from the web app's constants (prisma/seed-data, named in schema-map seedFrom). */
const SEED_DATA = ["EndingPurpose", "OpeningDef", "ChapterSpec", "Moment", "Template", "SavedReply", "Provider", "MessageTemplate", "SampleWish"];

/* A message template ships its wording through the seed (it runs on every deploy). A row staff never edited (editedAt null) takes
   the seed's subject and body when they differ, and its version goes up by one; a staff-edited row is never touched. */
async function seedMessageTemplate(db, id, row) {
  const had = await db.messageTemplate.findUnique({ where: { id } });
  if (!had) { await db.messageTemplate.create({ data: { id, ...row } }); return; }
  if (had.editedAt) return;
  if (had.body === row.body && (had.subject ?? null) === (row.subject ?? null)) return;
  await db.messageTemplate.update({ where: { id }, data: { body: row.body, subject: row.subject ?? null, version: had.version + 1 } });
}

async function seedCatalogues(db) {
  for (const table of SEED_DATA) {
    const doc = JSON.parse(readFileSync(join(ROOT, `prisma/seed-data/${table}.json`), "utf8"));
    const model = db[table[0].toLowerCase() + table.slice(1)];
    for (const { seedKey, ...r } of doc.rows) {
      const row = Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== undefined));
      const id = seedId(`${table}:${seedKey}`);
      // J7: staff edit a message in place (wording and version), so a re-run only creates a row that is absent and never rewrites one. A sample wish (API-BASE-16) is owned here once seeded: the same.
      if (table === "MessageTemplate") { await seedMessageTemplate(db, id, row); continue; }
      await model.upsert({ where: { id }, create: { id, ...row }, update: table === "SampleWish" ? {} : row });
    }
  }
}

/* B14: the styles the web app registers today (prisma/seed-data/Style.json), each with the level the app shows now and its
   first level row. Created once: a re-run never undoes a level staff moved or a style staff switched off. */
export async function seedStyles(db) {
  const doc = JSON.parse(readFileSync(join(ROOT, "prisma/seed-data/Style.json"), "utf8"));
  const at = new Date(SEED_MS);
  for (const { seedKey, ...r } of doc.rows) {
    const row = Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== undefined));
    const id = seedId(`Style:${seedKey}`);
    await db.style.upsert({ where: { slug: row.slug }, create: { id, ...row, on: true, addedAt: at, record: [] }, update: {} });
    const lid = seedId(`StyleLevel:${seedKey}`);
    await db.styleLevel.upsert({ where: { id: lid }, create: { id: lid, styleSlug: row.slug, slug: row.slug, level: row.level, since: at, by: "seed" }, update: {} });
  }
}

export async function seed(db) {
  const version = 1;
  const effectiveFrom = new Date(SEED_MS);
  await db.priceBookVersion.upsert({
    where: { version },
    create: { id: seedId("price-book:1"), version, effectiveFrom, createdBy: "seed", note: "Seed from the app (R5)", createdAt: effectiveFrom },
    update: {},
  });
  for (const p of SOLD_PRICES) {
    const row = {
      sku: p.sku,
      name: p.name,
      listKobo: BigInt(p.listKobo),
      promoKobo: p.promoKobo === null ? null : BigInt(p.promoKobo),
      discountable: p.promoKobo !== null,
      // FA1: Pro and Concierge carry VAT (T-12: one VAT invoice for a Concierge delivery); creator plans, credit packs and reviews do not (the owner has not said they carry VAT).
      vatIncluded: /VAT included/i.test(p.name) || p.sku.startsWith("concierge."),
      version,
    };
    await db.price.upsert({ where: { sku_version: { sku: p.sku, version } }, create: { id: seedId(`price:${p.sku}:${version}`), ...row }, update: {} });
  }
  const promo = priceBook.seed.promotion;
  const promoRow = {
    label: promo.label,
    percentOff: promo.percentOff,
    endsAt: new Date(promo.endsAt),
    appliesTo: SOLD_PRICES.filter((p) => p.promoKobo !== null).map((p) => p.sku),
  };
  await db.price.deleteMany({ where: { sku: { in: [...NOT_SOLD] }, version } });
  await db.promotion.upsert({ where: { id: seedId("promotion:launch-40") }, create: { id: seedId("promotion:launch-40"), ...promoRow }, update: {} });
  await db.entitlements.upsert({ where: { id: seedId("entitlements:1") }, create: { id: seedId("entitlements:1"), ...ENTITLEMENTS }, update: ENTITLEMENTS });
  for (const [kind, timeLimitSeconds] of Object.entries(JOB_TIME_LIMITS)) {
    const id = seedId(`job-kind:${kind}`);
    await db.jobKindConfig.upsert({ where: { kind }, create: { id, kind, timeLimitSeconds }, update: { timeLimitSeconds } });
  }
  await db.lifecycleConfig.upsert({ where: { id: seedId("lifecycle:1") }, create: { id: seedId("lifecycle:1"), ...LIFECYCLE }, update: LIFECYCLE });
  for (const [role, sections] of Object.entries(ROLE_SECTIONS)) {
    const id = seedId(`role:${role}`);
    await db.roleAccess.upsert({ where: { id }, create: { id, role, sections }, update: { role, sections } });
  }
  const threshold = royalties.provisional.find((x) => x.key === "payout.thresholdKobo");
  const setting = priceBook.seed.settings.find((x) => x.key === "payout.thresholdKobo");
  const choice = { value: threshold.value, unit: threshold.unit, schedule: setting.schedule, status: "PROVISIONAL", source: setting.source };
  await db.settings.upsert({
    where: { id: seedId("setting:payout.thresholdKobo") },
    create: { id: seedId("setting:payout.thresholdKobo"), key: "payout.thresholdKobo", choice },
    update: {},
  });
  await seedCatalogues(db);
  await seedStyles(db);
  await seedHouse(db);
  await seedHouseWishes(db);
  await topUpOpenCredits(db);
  await passPriceOw5(db);
}

/** OW3: the Open plan starts with 6 credits once, not 3. Each Open creator who has never bought a pack, a plan, Signed or a review and was made
 *  with the old 3 gets +3, once: the marker row is inserted first in the same transaction and only the run that inserts it tops up, so a second
 *  run, or two deploys at once, add nothing. Answers how many creators were topped up. */
export const OPEN_TOPUP_CREDITS = 3;
export async function topUpOpenCredits(db) {
  const id = seedId("setting:creditsOnce.topup.ow3");
  const made = await db.$executeRaw`INSERT INTO settings (id, key, "on", choice) VALUES (${id}::uuid, ${'"creditsOnce.topup.ow3"'}::jsonb, true, ${JSON.stringify({ credits: OPEN_TOPUP_CREDITS })}::jsonb) ON CONFLICT (id) DO NOTHING`;
  if (made === 0) return 0;
  return db.$executeRaw`UPDATE creator_state SET credits = credits + ${OPEN_TOPUP_CREDITS}, version = version + 1
    WHERE plan = 'open' AND credits IS NOT NULL AND COALESCE(packs, 0) = 0 AND COALESCE("extraReviews", 0) = 0 AND signed IS NOT TRUE AND "signedUntil" IS NULL AND renews IS NULL`;
}

/** OW5: the Pass's sale price is 21,000 naira (kobo 2100000), a true 40% off its 35,000 list. A seed never edits a sold line, so a live book
 *  gets a NEW version (every line copied, the Pass's sale price changed), once: the marker row goes in first and only that run writes. It
 *  only acts when the newest published Pass sale price is still the old 2000000; a price staff set is never put back. A fresh database
 *  already has 2100000 from the declaration and gets no extra version. Answers whether a version was written. */
export const PASS_SALE_KOBO = 2100000n;
export async function passPriceOw5(db) {
  const id = seedId("setting:price.pass21k.ow5");
  const made = await db.$executeRaw`INSERT INTO settings (id, key, "on", choice) VALUES (${id}::uuid, ${'"price.pass21k.ow5"'}::jsonb, true, ${JSON.stringify({ sku: "pass.year", promoKobo: 2100000 })}::jsonb) ON CONFLICT (id) DO NOTHING`;
  if (made === 0) return false;
  const rows = await db.$queryRaw`SELECT v.version FROM price_book_version v WHERE EXISTS (SELECT 1 FROM price p WHERE p.version = v.version) ORDER BY v.version DESC LIMIT 1`;
  if (!rows.length) return false;
  const latest = rows[0].version;
  const lines = await db.price.findMany({ where: { version: latest }, orderBy: { sku: "asc" } });
  const pass = lines.find((l) => l.sku === "pass.year");
  if (!pass || pass.promoKobo !== 2000000n) return false;
  const max = await db.priceBookVersion.aggregate({ _max: { version: true } });
  const version = (max._max.version ?? 0) + 1;
  const now = new Date();
  const promos = await db.promotion.findMany({ orderBy: { id: "asc" } });
  const next = lines.map((l) => ({ ...l, promoKobo: l.sku === "pass.year" ? PASS_SALE_KOBO : l.promoKobo }));
  await db.priceBookVersion.create({
    data: {
      id: seedId(`price-book:${version}:ow5`), version, effectiveFrom: now, createdBy: "seed", note: "OW5: the Firstwish Pass sale price is 21,000 naira (40% off 35,000)", createdAt: now,
      prices: next.map((l) => ({ sku: l.sku, listKobo: Number(l.listKobo), promoKobo: l.promoKobo === null ? null : Number(l.promoKobo), promotionId: promos.find((x) => x.appliesTo.includes(l.sku))?.id ?? null })),
    },
  });
  await db.price.createMany({
    data: next.map((l) => ({ id: seedId(`price:${l.sku}:${version}`), sku: l.sku, name: l.name, listKobo: l.listKobo, promoKobo: l.promoKobo, discountable: l.discountable, vatIncluded: l.vatIncluded, version })),
  });
  return true;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const db = new PrismaClient();
  // One seeder at a time: specs seed the same database from several processes, and an upsert is a read then a write, so two at
  // once race on the same new row. The transaction-level advisory lock makes the second wait for the first to commit.
  const run = () =>
    db.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(748201)`;
        return process.argv[2] === "styles" ? seedStyles(tx).then(() => seedHouse(tx)).then(() => seedHouseWishes(tx)) : seed(tx);
      },
      { timeout: 120_000, maxWait: 120_000 },
    );
  run()
    .then(() => console.log("seed: reference rows in place"))
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
