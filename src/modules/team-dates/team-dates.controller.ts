import { Body, Controller, Get, HttpCode, Param, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { withRetryAfter } from "../../common/errors/rate-limited";
import { GetTeamBySlugParamsDto, PostTeamBySlugMessageBodyDto, PostTeamBySlugMessageParamsDto } from "../../contracts";
import type { TeamDateLinkView, TeamDateMessageAdded } from "../../contracts";
import { Public } from "../../common/auth/decorators";
import { TeamDatesService } from "./team-dates.service";

/** G9 the colleague's side of a team link, no account: E-299 who the words are for, E-300 add one set of words. */
@Controller("team/:slug")
export class TeamDatesController {
  constructor(private readonly team: TeamDatesService) {}

  @Public()
  @Get()
  view(@Param() p: GetTeamBySlugParamsDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<TeamDateLinkView> {
    res.setHeader("Cache-Control", "no-store");
    return this.team.view(p.slug, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }

  @Public()
  @Post("message")
  @HttpCode(201)
  add(@Param() p: PostTeamBySlugMessageParamsDto, @Body() body: PostTeamBySlugMessageBodyDto, @Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<TeamDateMessageAdded> {
    res.setHeader("Cache-Control", "no-store");
    return this.team.add(p.slug, body, req.ip ?? null).catch((e: unknown) => withRetryAfter(res, e));
  }
}
