import type { Entitlements } from "@prisma/client";

type Db = Parameters<typeof videosRefunded>[0];
import { videoRefunded, videosRefunded } from "../../wish-extras/wish-extras";
import { WishPictures } from "../wish-pictures";

// A088: the wishes list asks "was the video's money sent back" once for the page, with the same answers as asking once for each wish.
const book = {} as Entitlements; // no ticket on any wish: only the wish's own adds count
const SKU = "extra.portrait-video";
const grants = [
  { wishId: "w1", revokedAt: null, refusedReason: null, payment: { refundByPayment: [{ status: "sent" }] } }, // held, refund sent: refunded
  { wishId: "w2", revokedAt: new Date(), refusedReason: null, payment: { refundByPayment: [{ status: "succeeded" }] } }, // taken back, refund done: refunded
  { wishId: "w3", revokedAt: null, refusedReason: null, payment: { refundByPayment: [{ status: "succeeded" }] } }, // held, processed but still held: not refunded
];
const wishes = [
  { id: "w1", ticket: null, adds: [SKU] },
  { id: "w2", ticket: null, adds: [] },
  { id: "w3", ticket: null, adds: [SKU] },
  { id: "w4", ticket: null, adds: [SKU] }, // no grant
];
const one = {
  purchaseGrant: {
    findFirst: ({ where }: { where: { wishId: string; revokedAt?: null } }) => {
      const held = where.revokedAt === null;
      const ok = held ? ["sent"] : ["sent", "succeeded"];
      return Promise.resolve(grants.find((g) => g.wishId === where.wishId && (!held || (g.revokedAt === null && g.refusedReason === null)) && g.payment.refundByPayment.some((r) => ok.includes(r.status))) ?? null);
    },
  },
} as unknown as Db;

describe("A088 videosRefunded", () => {
  it("answers as videoRefunded does for each wish, in one read", async () => {
    const findMany = jest.fn(() => Promise.resolve(grants));
    const set = await videosRefunded({ purchaseGrant: { findMany } } as unknown as Db, book, wishes);
    expect(findMany).toHaveBeenCalledTimes(1);
    for (const w of wishes) expect([w.id, set.has(w.id)]).toEqual([w.id, await videoRefunded(one, book, w)]);
    expect([...set].sort()).toEqual(["w1", "w2"]);
  });
  it("videoStates asks once for the page, only for wishes whose newest job is a status video", async () => {
    const jobs = [{ wishId: "a", status: "done", kind: "status_video" }, { wishId: "b", status: "done", kind: "status_video" }, { wishId: "c", status: "done", kind: "card" }, { wishId: "a", status: "failed", kind: "card" }];
    const pics = new WishPictures({ renderJob: { findMany: () => Promise.resolve(jobs) } } as never, {} as never);
    const gone = jest.fn((ids: string[]) => Promise.resolve(new Set(ids.filter((i) => i === "b"))));
    const out = await pics.videoStates(["a", "b", "c"], gone);
    expect(gone).toHaveBeenCalledTimes(1);
    expect(gone).toHaveBeenCalledWith(["a", "b"]);
    expect(out.get("b")).toBe("none");
    expect(out.get("a")).not.toBe("none");
    expect(out.has("c")).toBe(true);
  });
});
