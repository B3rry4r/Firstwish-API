// Request validation for the team link endpoints (G9).
import { IsString, MaxLength } from "class-validator";
import type { GetTeamBySlugParams, PostTeamBySlugMessageBody, PostTeamBySlugMessageParams } from "../types";

/** E-297 GET /v1/team/:slug (query). */
export class GetTeamBySlugQueryDto {}
export class GetTeamBySlugParamsDto implements GetTeamBySlugParams {
  @IsString()
  slug!: string;
}

/** E-298 POST /v1/team/:slug/message. */
export class PostTeamBySlugMessageParamsDto implements PostTeamBySlugMessageParams {
  @IsString()
  slug!: string;
}
export class PostTeamBySlugMessageBodyDto implements PostTeamBySlugMessageBody {
  @IsString()
  @MaxLength(200)
  name!: string;
  @IsString()
  @MaxLength(2000)
  words!: string;
}
