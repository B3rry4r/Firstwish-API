import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/db/prisma.service";
import { toWireInstant } from "../../common/time/time";
import type { Report } from "../../contracts";
import { stateOf } from "../wishes/wish-state";

type Obj = Record<string, unknown>;
type Kind = "moderation" | "showing" | "styles";
const LIMIT = 30;
/** the audit actions each staff screen writes when it decides something */
const ACTIONS: Record<Kind, { type: string[]; actions: string[] }> = {
  moderation: { type: ["Report", "ScreeningResult"], actions: ["report.take_down", "report.keep", "report.ban", "report.reject_appeal", "screening.decide"] },
  showing: { type: ["PublishRequest"], actions: ["showing.approve", "showing.decline"] },
  styles: { type: ["StyleSubmission"], actions: ["style-review.approve", "style-review.return", "style-review.refuse"] },
};
interface Row { id: string; subject: string; action: string; at: Date; reason: string | null; by: string | null }

/**
 * The "Decided" history of a staff queue (Moderation, Now Showing, Style review): the latest decisions, newest first, read from the audit
 * log (who, when, why) and the subject (what). Each row is a Report-shaped line: what, the wish, and `decided` {decision, level, by, at, reason}.
 */
@Injectable()
export class DecidedService {
  constructor(private readonly db: PrismaService) {}

  async list(kind: Kind): Promise<{ items: Report[]; nextCursor: null }> {
    const { type, actions } = ACTIONS[kind];
    const rows = await this.db.$queryRaw<Row[]>`
      SELECT e."subjectId" AS subject, e.id::text AS id, e.action, e."createdAt" AS at, e.reason, s.name AS by
        FROM audit_entry e LEFT JOIN staff_account s ON s.id = e."actorId"
       WHERE e."subjectType" = ANY(${type}) AND e.action = ANY(${actions}) ORDER BY e."createdAt" DESC, e.id LIMIT ${LIMIT}`;
    const ids = rows.map((r) => r.subject).filter((s) => /^[0-9a-f-]{36}$/i.test(s));
    const what = kind === "moderation" ? new Map([...(await this.reports(ids)), ...(await this.photos(ids))]) : kind === "showing" ? await this.requests(ids) : await this.submissions(ids);
    const items = rows.flatMap((r) => {
      const w = what.get(r.subject);
      if (!w) return [];
      const decision = r.action === "screening.decide" ? (w.verdict === "pass" ? "allow" : "refuse") : r.action.split(".")[1];
      return [{ id: r.id, queue: w.queue ?? "report", at: toWireInstant(r.at), what: w.what, who: w.who, wish: w.wish, forName: w.forName, from: w.from, wishState: w.wishState, handle: w.handle,
        decided: { decision, at: toWireInstant(r.at), by: r.by ?? "Staff", reason: r.reason ?? "", ...(w.level ? { level: w.level } : {}) } } as unknown as Report];
    });
    return { items, nextCursor: null };
  }

  private async reports(ids: string[]): Promise<Map<string, Obj>> {
    const rows = await this.db.$queryRaw<{ id: string; reason: string; note: string | null; no: string | null; name: string | null; status: string | null; erased: Date | null; account: string | null }[]>`
      SELECT r.id::text AS id, r.reason::text AS reason, r.note, w.no, w.name, w.status::text AS status, w."erasedAt" AS erased, a.name AS account
        FROM report r LEFT JOIN wish w ON w.id = r."wishId" LEFT JOIN account a ON a.id = r."accountId" WHERE r.id = ANY(${ids}::uuid[])`;
    return new Map(rows.map((r) => [r.id, { queue: r.reason === "this-is-me" ? "takedown" : "report", what: r.note || (r.reason === "this-is-me" ? "Asked for this wish to come down" : `Reported as ${r.reason}`),
      who: r.account ?? "", wish: r.no ?? "", forName: r.name ?? "", from: r.account ?? "", wishState: r.status ? stateOf({ status: r.status, erasedAt: r.erased }) : "" }]));
  }

  /** A photo screening held for a person: what the person decided (final verdict) and whose photo it was. */
  private async photos(ids: string[]): Promise<Map<string, Obj>> {
    const rows = await this.db.$queryRaw<{ id: string; verdict: string | null; account: string | null }[]>`
      SELECT s.id::text AS id, s."finalVerdict"::text AS verdict, a.name AS account FROM screening_result s JOIN stored_file f ON f.id = s."fileId" LEFT JOIN account a ON a.id = f."ownerAccountId" WHERE s.id = ANY(${ids}::uuid[])`;
    return new Map(rows.map((r) => [r.id, { queue: "flagged", what: "A photo held by screening", verdict: r.verdict, who: r.account ?? "", wish: "", forName: "", from: r.account ?? "", wishState: "" }]));
  }

  private async requests(ids: string[]): Promise<Map<string, Obj>> {
    const rows = await this.db.$queryRaw<{ id: string; no: string | null; name: string | null; account: string | null }[]>`
      SELECT pr.id::text AS id, w.no, w.name, a.name AS account FROM publish_request pr JOIN wish w ON w.id = pr."wishId" JOIN account a ON a.id = w."accountId" WHERE pr.id = ANY(${ids}::uuid[])`;
    return new Map(rows.map((r) => [r.id, { what: "Asked to be on Now Showing", wish: r.no ?? "", forName: r.name ?? "", from: (r.account ?? "").trim() || "Someone", wishState: "" }]));
  }

  private async submissions(ids: string[]): Promise<Map<string, Obj>> {
    const rows = await this.db.$queryRaw<{ id: string; name: string | null; handle: string | null; level: string | null }[]>`
      SELECT s.id::text AS id, n.document->>'name' AS name, a.handle, s.level::text AS level
        FROM style_submission s LEFT JOIN style_submission_snapshot n ON n."submissionId" = s.id LEFT JOIN account a ON a.id = n."accountId" WHERE s.id = ANY(${ids}::uuid[])`;
    return new Map(rows.map((r) => [r.id, { what: r.name || "A style with no name", handle: r.handle ?? "", level: r.level ?? undefined, wish: "", forName: "", from: "", wishState: "" }]));
  }
}
