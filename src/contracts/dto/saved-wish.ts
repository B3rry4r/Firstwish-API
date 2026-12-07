// Request validation for saved-wish endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import type { GetMeSavedQuery, DeleteFeedWishesByIdSaveBody, DeleteFeedWishesByIdSaveParams, PutFeedWishesByIdSaveBody, PutFeedWishesByIdSaveParams } from "../types";

/** E-155 DELETE /v1/feed/wishes/:id/save (body). */
export class DeleteFeedWishesByIdSaveBodyDto implements DeleteFeedWishesByIdSaveBody {
  @IsString()
  wish!: string;
}
export class DeleteFeedWishesByIdSaveParamsDto implements DeleteFeedWishesByIdSaveParams {
  @IsString()
  id!: string;
}

/** E-156 PUT /v1/feed/wishes/:id/save (body). */
export class PutFeedWishesByIdSaveBodyDto implements PutFeedWishesByIdSaveBody {
  @IsString()
  wish!: string;
}
export class PutFeedWishesByIdSaveParamsDto implements PutFeedWishesByIdSaveParams {
  @IsString()
  id!: string;
}

/** E-308 GET /v1/me/saved (query). */
export class GetMeSavedQueryDto implements GetMeSavedQuery {
  @IsOptional()
  @IsString()
  cursor?: string;
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
