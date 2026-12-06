import { Controller, Get, HttpCode, Param, Post, Req, Res } from "@nestjs/common";
import type { Request, Response } from "express";
import { Public } from "../../common/auth/decorators";
import { withRetryAfter } from "../../common/errors/rate-limited";
import { ReceiverNoticeService } from "./receiver-notice.service";

/** G1: the receiver's link, with no sign-in. Never cached; the link is the only credential. */
@Controller("showing/receiver/:token")
export class ReceiverNoticeController {
  constructor(private readonly receiver: ReceiverNoticeService) {}

  @Public()
  @Get()
  async view(@Param("token") token: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", "no-store");
    return this.receiver.view(token, req.ip ?? "").catch((e: unknown) => withRetryAfter(res, e));
  }

  @Public()
  @Post("keep")
  @HttpCode(200)
  async keep(@Param("token") token: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", "no-store");
    return this.receiver.keep(token, req.ip ?? "").catch((e: unknown) => withRetryAfter(res, e));
  }

  @Public()
  @Post("take-down")
  @HttpCode(200)
  async takeDown(@Param("token") token: string, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    res.setHeader("Cache-Control", "no-store");
    return this.receiver.takeDown(token, req.ip ?? "").catch((e: unknown) => withRetryAfter(res, e));
  }
}
