import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { withRetryAfter } from "../../common/errors/rate-limited";
import {
  DeleteWishesByIdGatherGiftsByGiftIdParamsDto, DeleteWishesByIdGatherVoicesByVoiceIdParamsDto, PostGBySlugGiftBodyDto, PostGBySlugGiftParamsDto, PostGBySlugPhotoByIdConfirmParamsDto, GetGBySlugParamsDto, GetWishesByIdGatherParamsDto, PostGBySlugVoiceBodyDto, PostGBySlugVoiceByIdConfirmParamsDto,
  PostGBySlugVoiceParamsDto, PostWishesByIdGatherOffParamsDto, PostWishesByIdGatherOnParamsDto,
  PatchWishesByIdGatherPiecesByPieceIdBodyDto, PatchWishesByIdGatherPiecesByPieceIdParamsDto, PostGBySlugNotifyBodyDto, PostGBySlugNotifyParamsDto, PostWishesByIdGatherNudgeBodyDto, PostWishesByIdGatherNudgeParamsDto,
  PutWishesByIdGatherOrderBodyDto, PutWishesByIdGatherOrderParamsDto, PutWishesByIdGatherSettingsBodyDto, PutWishesByIdGatherSettingsParamsDto,
} from "../../contracts";
import type { GatherFriendView, GatherGiftAdded, GatherNudged, GatherOwnerView, GatherVoiceAdded } from "../../contracts";
import { CurrentPrincipal, Public, Roles } from "../../common/auth/decorators";
import type { Principal } from "../../common/auth/principal";
import { userOf } from "../stored-files/principal";
import { GatherService } from "./gather.service";

/** HS1 the owner's side: E-263 read (and make) the gather link with its voices, E-264 turn it off, E-286 turn it back on, E-265 remove one voice. */
@Controller("wishes")
export class GatherOwnerController {
  constructor(private readonly gather: GatherService) {}

  @Roles("person", "creator", "business")
  @Get(":id/gather")
  view(@Param() p: GetWishesByIdGatherParamsDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherOwnerView> {
    return this.gather.ownerView(userOf(who).accountId, p.id);
  }

  @Roles("person", "creator", "business")
  @Post(":id/gather/off")
  @HttpCode(200)
  off(@Param() p: PostWishesByIdGatherOffParamsDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherOwnerView> {
    return this.gather.turnOff(userOf(who).accountId, p.id);
  }

  /** E-286 (IF5). */
  @Roles("person", "creator", "business")
  @Post(":id/gather/on")
  @HttpCode(200)
  on(@Param() p: PostWishesByIdGatherOnParamsDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherOwnerView> {
    return this.gather.turnOn(userOf(who).accountId, p.id);
  }

  @Roles("person", "creator", "business")
  @Delete(":id/gather/voices/:voiceId")
  @HttpCode(204)
  async remove(@Param() p: DeleteWishesByIdGatherVoicesByVoiceIdParamsDto, @CurrentPrincipal() who: Principal | undefined): Promise<void> {
    await this.gather.removeVoice(userOf(who).accountId, p.id, p.voiceId);
  }

  /** E-292 (OW1): remove one picture or set of words a friend gave. */
  @Roles("person", "creator", "business")
  @Delete(":id/gather/gifts/:giftId")
  @HttpCode(204)
  async removeGift(@Param() p: DeleteWishesByIdGatherGiftsByGiftIdParamsDto, @CurrentPrincipal() who: Principal | undefined): Promise<void> {
    await this.gather.removeGift(userOf(who).accountId, p.id, p.giftId);
  }

  /** E-307 (G8): the one question and the deadline. */
  @Roles("person", "creator", "business")
  @Put(":id/gather/settings")
  settings(@Param() p: PutWishesByIdGatherSettingsParamsDto, @Body() body: PutWishesByIdGatherSettingsBodyDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherOwnerView> {
    return this.gather.settings(userOf(who).accountId, p.id, body);
  }

  /** E-306 (G8): hide a piece, or show it again. */
  @Roles("person", "creator", "business")
  @Patch(":id/gather/pieces/:pieceId")
  hide(@Param() p: PatchWishesByIdGatherPiecesByPieceIdParamsDto, @Body() body: PatchWishesByIdGatherPiecesByPieceIdBodyDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherOwnerView> {
    return this.gather.hide(userOf(who).accountId, p.id, p.pieceId, body.hidden);
  }

  /** E-305 (G8): the order the wish plays the pieces in. */
  @Roles("person", "creator", "business")
  @Put(":id/gather/order")
  order(@Param() p: PutWishesByIdGatherOrderParamsDto, @Body() body: PutWishesByIdGatherOrderBodyDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherOwnerView> {
    return this.gather.reorder(userOf(who).accountId, p.id, body.ids);
  }

  /** E-304 (G8): remind the named friends, once a day each. */
  @Roles("person", "creator", "business")
  @Post(":id/gather/nudge")
  @HttpCode(200)
  nudge(@Param() p: PostWishesByIdGatherNudgeParamsDto, @Body() body: PostWishesByIdGatherNudgeBodyDto, @CurrentPrincipal() who: Principal | undefined): Promise<GatherNudged> {
    return this.gather.nudge(userOf(who).accountId, p.id, body);
  }
}

/** HS1 the friend's side, no account: E-260 who is asking, E-261 add one voice (a signed put), E-262 say it is up. */
@Controller("g/:slug")
export class GatherFriendController {
  constructor(private readonly gather: GatherService) {}

  @Public()
  @Get()
  view(@Param() p: GetGBySlugParamsDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<GatherFriendView> {
    // HU6: the link's page is never kept by a cache: it says whether the link is on and how many voices there are
    res.setHeader("Cache-Control", "no-store");
    return this.gather.friendView(p.slug, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }

  @Public()
  @Post("voice")
  @HttpCode(201)
  add(@Param() p: PostGBySlugVoiceParamsDto, @Body() body: PostGBySlugVoiceBodyDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<GatherVoiceAdded> {
    res.setHeader("Cache-Control", "no-store");
    return this.gather.addVoice(p.slug, body, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }

  @Public()
  @Post("voice/:id/confirm")
  @HttpCode(200)
  confirm(@Param() p: PostGBySlugVoiceByIdConfirmParamsDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<{ id: string; state: "ready" | "checking" | "refused"; reason?: string }> {
    res.setHeader("Cache-Control", "no-store");
    return this.gather.confirmVoice(p.slug, p.id, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }

  /** E-290 (OW1): words and/or up to 3 pictures, with the friend's first name. */
  @Public()
  @Post("gift")
  @HttpCode(201)
  gift(@Param() p: PostGBySlugGiftParamsDto, @Body() body: PostGBySlugGiftBodyDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<GatherGiftAdded> {
    res.setHeader("Cache-Control", "no-store");
    return this.gather.addGift(p.slug, body, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }

  /** E-301 (G8): a friend leaves an email to be told when the receiver first opens the wish. */
  @Public()
  @Post("notify")
  @HttpCode(200)
  notify(@Param() p: PostGBySlugNotifyParamsDto, @Body() body: PostGBySlugNotifyBodyDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<{ saved: true }> {
    res.setHeader("Cache-Control", "no-store");
    return this.gather.notify(p.slug, body, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }

  /** E-291 (OW1): a picture is up. */
  @Public()
  @Post("photo/:id/confirm")
  @HttpCode(200)
  confirmPhoto(@Param() p: PostGBySlugPhotoByIdConfirmParamsDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<{ id: string; state: "ready" | "checking" | "refused"; reason?: string }> {
    res.setHeader("Cache-Control", "no-store");
    return this.gather.confirmPhoto(p.slug, p.id, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }
}
