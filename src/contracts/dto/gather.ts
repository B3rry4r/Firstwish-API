// Request validation for the gather link endpoints (HS1, API-BASE-6).
import { Type } from "class-transformer";
import { ArrayMaxSize, IsArray, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from "class-validator";
import type { DeleteWishesByIdGatherGiftsByGiftIdParams, DeleteWishesByIdGatherVoicesByVoiceIdParams, GetGBySlugParams, GetWishesByIdGatherParams, PostGBySlugGiftBody, PostGBySlugGiftParams, PostGBySlugPhotoByIdConfirmParams, PostGBySlugVoiceBody, PostGBySlugVoiceByIdConfirmParams, PostGBySlugVoiceParams, PostWishesByIdGatherOffParams, PostWishesByIdGatherOnParams } from "../types";

/** E-263 GET /v1/wishes/:id/gather (query). */
export class GetWishesByIdGatherQueryDto {}
export class GetWishesByIdGatherParamsDto implements GetWishesByIdGatherParams {
  @IsString()
  id!: string;
}

/** E-264 POST /v1/wishes/:id/gather/off (body). */
export class PostWishesByIdGatherOffBodyDto {}
export class PostWishesByIdGatherOffParamsDto implements PostWishesByIdGatherOffParams {
  @IsString()
  id!: string;
}

/** E-265 DELETE /v1/wishes/:id/gather/voices/:voiceId (body). */
export class DeleteWishesByIdGatherVoicesByVoiceIdBodyDto {}
export class DeleteWishesByIdGatherVoicesByVoiceIdParamsDto implements DeleteWishesByIdGatherVoicesByVoiceIdParams {
  @IsString()
  id!: string;
  @IsString()
  voiceId!: string;
}

/** E-260 GET /v1/g/:slug (query). */
export class GetGBySlugQueryDto {}
export class GetGBySlugParamsDto implements GetGBySlugParams {
  @IsString()
  slug!: string;
}

/** E-261 POST /v1/g/:slug/voice (body). */
export class PostGBySlugVoiceBodyDto implements PostGBySlugVoiceBody {
  @IsString()
  @MaxLength(200)
  name!: string;
  @IsString()
  @MaxLength(100)
  contentType!: string;
  @IsInt()
  @Min(1)
  @Max(100_000_000)
  bytes!: number;
  @IsOptional()
  @IsNumber()
  seconds?: number;
}
export class PostGBySlugVoiceParamsDto implements PostGBySlugVoiceParams {
  @IsString()
  slug!: string;
}

/** E-262 POST /v1/g/:slug/voice/:id/confirm (body). */
export class PostGBySlugVoiceByIdConfirmBodyDto {}
export class PostGBySlugVoiceByIdConfirmParamsDto implements PostGBySlugVoiceByIdConfirmParams {
  @IsString()
  slug!: string;
  @IsString()
  id!: string;
}

/** E-286 POST /v1/wishes/:id/gather/on (body). */
export class PostWishesByIdGatherOnBodyDto {}
export class PostWishesByIdGatherOnParamsDto implements PostWishesByIdGatherOnParams {
  @IsString()
  id!: string;
}

/** E-290 POST /v1/g/:slug/gift (body): OW1, up to 3 pictures and a few words, with the friend's first name. */
export class GiftPhotoDto {
  @IsString()
  @MaxLength(100)
  contentType!: string;
  @IsInt()
  @Min(1)
  @Max(1_000_000_000)
  bytes!: number;
}
export class PostGBySlugGiftBodyDto implements PostGBySlugGiftBody {
  @IsString()
  @MaxLength(200)
  name!: string;
  /** a long text is read as too long by the service, with words (a validation cap far above 280 keeps a huge body out) */
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  words?: string;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => GiftPhotoDto)
  photos?: GiftPhotoDto[];
}
export class PostGBySlugGiftParamsDto implements PostGBySlugGiftParams {
  @IsString()
  slug!: string;
}

/** E-291 POST /v1/g/:slug/photo/:id/confirm (body). */
export class PostGBySlugPhotoByIdConfirmBodyDto {}
export class PostGBySlugPhotoByIdConfirmParamsDto implements PostGBySlugPhotoByIdConfirmParams {
  @IsString()
  slug!: string;
  @IsString()
  id!: string;
}

/** E-292 DELETE /v1/wishes/:id/gather/gifts/:giftId (body). */
export class DeleteWishesByIdGatherGiftsByGiftIdBodyDto {}
export class DeleteWishesByIdGatherGiftsByGiftIdParamsDto implements DeleteWishesByIdGatherGiftsByGiftIdParams {
  @IsString()
  id!: string;
  @IsString()
  giftId!: string;
}
