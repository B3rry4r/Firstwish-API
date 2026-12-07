import { Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Business, PatchBusinessBody } from "../../contracts";
import { lockAccount } from "../../common/db/account-lock";
import { PrismaService } from "../../common/db/prisma.service";
import { AppError, ErrorFields } from "../../common/errors/app-error";
import { linkProblem, normaliseLink } from "../../common/normalise/link";
import { StoragePort } from "../../common/ports/storage.port";
import { isImage, typeFromBytes } from "../stored-files/file-rules";

type Brand = NonNullable<Business["brand"]>;

const TEXT_MAX = { business: 48, line: 80 } as const;
const COLOUR = /^#[0-9a-f]{6}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * E-26: the business's brand (its name on wishes, line, two colours, logo, booking link). Only the owner's own business is
 * changed: the owner check is the query condition (accountId). The write runs under the kernel's account lock (AA1). Free text is
 * stored as typed (the web app always shows it as text, never HTML, AA5); the booking link is stored as the parsed URL's own
 * text (AA4); the logo is the id of a stored file the account uploaded with purpose "brand" (AA5), never a data URL.
 */
@Injectable()
export class BusinessService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StoragePort,
  ) {}

  /**
   * AA5: a logo is a stored file that is the caller's, purpose brand-logo, ready, and an image by its own first bytes (never SVG).
   * The bytes are read from storage here, outside any transaction (Y4); the caller re-checks the row inside its own.
   */
  private async logoProblem(accountId: string, businessId: string, logo: string, strict = false): Promise<boolean> {
    const file = await this.prisma.storedFile.findFirst({
      where: { id: logo, purpose: "brand_logo", status: "ready", ...(strict ? { businessId } : { OR: [{ ownerAccountId: accountId }, { businessId }] }) },
      select: { objectKey: true, contentType: true },
    });
    if (!file || !isImage(file.contentType)) return true;
    const head = await this.storage.readStart(file.objectKey, 64);
    return !head || typeFromBytes(head, file.contentType) === null;
  }

  async patchBrand(accountId: string, body: PatchBusinessBody, named?: string): Promise<Brand> {
    const { patch, logo } = this.readBrand(body.brand ?? {});
    if (logo) {
      const mine = named ? { id: named } : await this.prisma.business.findFirst({ where: { accountId }, orderBy: { id: "asc" }, select: { id: true } });
      if (mine && (await this.logoProblem(accountId, mine.id, logo, named !== undefined))) throw AppError.validation({ "brand.logo": "Must be a logo you uploaded with purpose brand." });
    }
    return this.prisma.$transaction(async (tx) => {
      await lockAccount(tx, accountId);
      const rows = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM business WHERE "accountId" = ${accountId}::uuid AND (${named ?? null}::uuid IS NULL OR id = ${named ?? null}::uuid) ORDER BY id ASC LIMIT 1 FOR UPDATE`;
      if (!rows[0]) throw AppError.notFound("Set up your business first.");
      if (logo) {
        const file = await tx.storedFile.findFirst({
          where: { id: logo, purpose: "brand_logo", status: "ready", ...(named ? { businessId: rows[0].id } : { OR: [{ ownerAccountId: accountId }, { businessId: rows[0].id }] }) },
          select: { id: true },
        });
        if (!file) throw AppError.validation({ "brand.logo": "Must be a logo you uploaded with purpose brand." });
      }
      const current = await tx.business.findUniqueOrThrow({ where: { id: rows[0].id }, select: { brand: true } });
      const brand: Brand = { ...((current.brand as Brand | null) ?? {}), ...patch };
      for (const [k, v] of Object.entries(brand)) if (v === "") delete brand[k];
      await tx.business.update({
        where: { id: rows[0].id },
        data: { brand: brand as Prisma.InputJsonObject, version: { increment: 1 } },
      });
      return brand;
    });
  }

  private readBrand(raw: Record<string, unknown>): { patch: Brand; logo: string | null } {
    const fields: ErrorFields = {};
    const out: Brand = {};
    let logo: string | null = null;
    for (const [k, v] of Object.entries(raw)) {
      const at = `brand.${k}`;
      switch (k) {
        case "business":
        case "line": {
          const max = TEXT_MAX[k];
          if (typeof v !== "string" || v.trim().length > max) fields[at] = `Must be text of ${max} characters or fewer.`;
          else if (k === "business" && /[<>]/.test(v)) fields[at] = "Use letters, numbers and plain marks. No < or >.";
          else out[k] = v.trim();
          break;
        }
        case "booking": {
          if (typeof v !== "string") fields[at] = "Must be a link or empty.";
          else if (v.trim() === "") out[k] = "";
          else {
            const link = normaliseLink(v);
            if (link === null) fields[at] = linkProblem(v) ?? "Must be a link starting https://.";
            else out[k] = link;
          }
          break;
        }
        case "colours": {
          const ok = Array.isArray(v) && v.length === 2 && v.every((c) => typeof c === "string" && COLOUR.test(c.trim().toLowerCase()));
          if (!ok) fields[at] = "Must be two colours like #c8693a.";
          else out[k] = (v as string[]).map((c) => c.trim().toLowerCase());
          break;
        }
        case "logo": {
          if (typeof v !== "string") fields[at] = "Must be a stored file id or empty.";
          else if (v === "") out[k] = "";
          else if (!UUID.test(v.trim())) fields[at] = "Must be the id of an uploaded logo.";
          else {
            logo = v.trim().toLowerCase();
            out[k] = logo;
          }
          break;
        }
        default:
          fields[at] = "Not a known field.";
      }
    }
    if (Object.keys(fields).length) throw AppError.validation(fields);
    return { patch: out, logo };
  }
}
