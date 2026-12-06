// Request validation for publish-request endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { Allow, Equals, IsArray, IsBoolean, IsIn, IsOptional, IsString, MaxLength } from "class-validator";
import { MinTrimmed } from "../../common/validation/decorators";
import type { DeleteWishesByIdPublishRequestsBody, DeleteWishesByIdPublishRequestsParams, PostAdminShowingRequestsByIdDecideBody, PostAdminShowingRequestsByIdDecideParams, PostWishesByIdPublishRequestsBody, PostWishesByIdPublishRequestsParams } from "../types";

/** E-135 POST /v1/admin/showing/requests/:id/decide (body). */
export class PostAdminShowingRequestsByIdDecideBodyDto implements PostAdminShowingRequestsByIdDecideBody {
  @IsIn(["approve", "decline"])
  decision!: "approve" | "decline";
  @IsString()
  @MinTrimmed(4)
  reason!: string;
}
export class PostAdminShowingRequestsByIdDecideParamsDto implements PostAdminShowingRequestsByIdDecideParams {
  @IsString()
  id!: string;
}

/** E-136 DELETE /v1/wishes/:id/publish-requests (body). */
export class DeleteWishesByIdPublishRequestsBodyDto implements DeleteWishesByIdPublishRequestsBody {
  @IsOptional()
  @Allow()
  isPublic?: unknown;
  @IsOptional()
  @IsString()
  wishId?: string;
}
export class DeleteWishesByIdPublishRequestsParamsDto implements DeleteWishesByIdPublishRequestsParams {
  @IsString()
  id!: string;
}

/** E-137 POST /v1/wishes/:id/publish-requests (body). */
export class PostWishesByIdPublishRequestsBodyDto implements PostWishesByIdPublishRequestsBody {
  @IsOptional()
  @IsBoolean()
  consent?: boolean;
  @IsOptional()
  @IsBoolean()
  everyoneAgrees?: boolean;
  @IsOptional()
  @Equals(true)
  isPublic?: true;
  @IsOptional()
  @IsString()
  level?: string;
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  publicChapters?: string[];
  @IsOptional()
  @IsString()
  wishId?: string;
  @IsOptional()
  @IsString()
  @MaxLength(320)
  receiverEmail?: string;
}
export class PostWishesByIdPublishRequestsParamsDto implements PostWishesByIdPublishRequestsParams {
  @IsString()
  id!: string;
}
