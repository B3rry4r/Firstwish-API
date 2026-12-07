import { Body, Controller, Delete, Get, Headers, HttpCode, Param, Post, Put, Query, Res } from "@nestjs/common";
import type { Response } from "express";
import { publicRead } from "../../common/http/public-cache";
import {
  DeleteWishesByIdPublishRequestsBodyDto, DeleteWishesByIdPublishRequestsParamsDto, GetAdminShowingQueryDto, GetMeSavedQueryDto, GetShowingQueryDto, GetStylesByIdWishesParamsDto, GetStylesByIdWishesQueryDto,
  PostAdminShowingListedByNoUnlistBodyDto, PostAdminShowingListedByNoUnlistParamsDto, PostAdminShowingRequestsByIdDecideBodyDto,
  PostAdminShowingRequestsByIdDecideParamsDto, PostWishesByIdPublishRequestsBodyDto, PostWishesByIdPublishRequestsParamsDto,
  PostWishesByIdHiddenAppealParamsDto, PutAdminShowingDayByDateBodyDto, PutAdminShowingDayByDateParamsDto,
} from "../../contracts";
import { HttpStatus } from "@nestjs/common";
import { AppError } from "../../common/errors/app-error";
import { CurrentPrincipal, Public, Roles } from "../../common/auth/decorators";
import { AccessTokenVerifier, type Principal } from "../../common/auth/principal";
import type { AuditActor } from "../audit/audit.service";
import { accountOf } from "../people/business-of";
import { AdminRoute, StaffActor } from "../role-access/staff-section.guard";
import { ShowingService } from "./showing.service";

/** E-136 and E-137 need the creator side (T-25): a person-only or business-only account gets 403 naming it. */
function creatorSideOnly(who: Principal | undefined): string {
  const accountId = accountOf(who);
  if (!who || who.kind !== "user" || !who.sides.includes("creator")) {
    throw new AppError(HttpStatus.FORBIDDEN, "creator_side_required", "Turn on the creator side to show a wish.");
  }
  return accountId;
}

/** The owner's asks to be shown (E-137, E-136), the public list (E-140) and the staff side (E-135, E-138, E-139, E-49). */
@Controller()
export class ShowingController {
  constructor(
    private readonly showing: ShowingService,
    private readonly tokens: AccessTokenVerifier,
  ) {}

  /** E-137 (registry auth: creator;own records; any signed-in side here, as the wish routes are). */
  @Roles("person", "creator", "business")
  @Post("wishes/:id/publish-requests")
  @HttpCode(201)
  ask(@Param() p: PostWishesByIdPublishRequestsParamsDto, @Body() b: PostWishesByIdPublishRequestsBodyDto, @CurrentPrincipal() who: Principal | undefined) {
    return this.showing.request(creatorSideOnly(who), p.id, b);
  }

  /** G1: "This is a mistake": the sender of a wish hidden by a "This is me" ask puts an appeal in the staff queue. */
  @Roles("person", "creator", "business")
  @Post("wishes/:id/hidden-appeal")
  @HttpCode(200)
  appeal(@Param() p: PostWishesByIdHiddenAppealParamsDto, @CurrentPrincipal() who: Principal | undefined) {
    return this.showing.appealHidden(creatorSideOnly(who), p.id);
  }

  /** E-136. */
  @Roles("person", "creator", "business")
  @Delete("wishes/:id/publish-requests")
  unpublish(@Param() p: DeleteWishesByIdPublishRequestsParamsDto, @Body() b: DeleteWishesByIdPublishRequestsBodyDto, @CurrentPrincipal() who: Principal | undefined) {
    return this.showing.withdraw(creatorSideOnly(who), p.id, b);
  }

  /** E-140 (public). */
  @Public()
  @Get("showing")
  async list(@Query() q: GetShowingQueryDto, @Headers("authorization") auth: string | undefined, @Res({ passthrough: true }) res: Response) {
    const viewer = await this.viewer(auth);
    return publicRead(res, await this.showing.publicList(q, viewer), viewer === null);
  }

  /** E-308 (FB09): the wishes the signed-in account saved, newest save first. Private to the account, so no shared cache. */
  @Roles("person", "creator", "business")
  @Get("me/saved")
  saved(@Query() q: GetMeSavedQueryDto, @CurrentPrincipal() p: Principal | undefined) {
    return this.showing.savedList(accountOf(p), q);
  }

  /** E-284 (IF6): the wishes shown now in one style. The same for everyone, so a shared cache may keep it. */
  @Public()
  @Get("styles/:id/wishes")
  async inStyle(@Param() p: GetStylesByIdWishesParamsDto, @Query() q: GetStylesByIdWishesQueryDto, @Res({ passthrough: true }) res: Response) {
    return publicRead(res, await this.showing.publicInStyle(p.id, q));
  }

  /** HP9: a good bearer token marks the viewer's own reaction and save on each row; no token, or one that is not good, reads as a visitor. */
  private async viewer(auth: string | undefined): Promise<string | null> {
    const m = /^Bearer\s+(\S+)$/i.exec(auth ?? "");
    if (!m) return null;
    const p = await this.tokens.verify(m[1]);
    return p?.kind === "user" ? p.accountId : null;
  }

  /** E-138. */
  @AdminRoute("/admin/showing", "moderator", "ops", "owner")
  @Get("admin/showing")
  adminList(@Query() q: GetAdminShowingQueryDto) {
    return this.showing.adminList(q);
  }

  /** E-135. */
  @AdminRoute("/admin/showing", "moderator", "ops", "owner")
  @Post("admin/showing/requests/:id/decide")
  @HttpCode(200)
  decide(@Param() p: PostAdminShowingRequestsByIdDecideParamsDto, @Body() b: PostAdminShowingRequestsByIdDecideBodyDto, @StaffActor() actor: AuditActor) {
    return this.showing.decide(p.id, b, actor);
  }

  /** E-139. */
  @AdminRoute("/admin/showing", "moderator", "ops", "owner")
  @Post("admin/showing/listed/:no/unlist")
  @HttpCode(200)
  unlist(@Param() p: PostAdminShowingListedByNoUnlistParamsDto, @Body() b: PostAdminShowingListedByNoUnlistBodyDto, @StaffActor() actor: AuditActor) {
    return this.showing.unlist(p.no, b, actor);
  }

  /** HP12: the picks for today and the next 6 days. */
  @AdminRoute("/admin/showing", "moderator", "ops", "owner")
  @Get("admin/showing/days")
  days() {
    return this.showing.picks();
  }

  /** E-49. */
  @AdminRoute("/admin/showing", "moderator", "ops", "owner")
  @Put("admin/showing/day/:date")
  pickDay(@Param() p: PutAdminShowingDayByDateParamsDto, @Body() b: PutAdminShowingDayByDateBodyDto, @StaffActor() actor: AuditActor) {
    return this.showing.pickDay(p.date, b, actor);
  }
}
