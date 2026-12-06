// Request validation for concierge-order endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import { Type } from "class-transformer";
import { MinTrimmed } from "../../common/validation/decorators";
import type { PostConciergeOrdersNamesCheckBody, GetAdminConciergeOrdersByIdFilesParams, GetConciergeOrdersByIdFilesParams, PostAdminConciergeOrdersByIdWishesByWishIdFilesBody, PostAdminConciergeOrdersByIdWishesByWishIdFilesParams, GetAdminConciergeDueQuery, GetAdminConciergeOrdersByIdParams, GetAdminConciergeOrdersByIdWishesParams, GetAdminConciergeOrdersQuery, GetConciergeOrdersByIdParams, GetConciergeOrdersQuery, PostAdminConciergeOrdersByIdCancelBody, PostAdminConciergeOrdersByIdCancelParams, PostAdminConciergeOrdersByIdDeliveryBody, PostAdminConciergeOrdersByIdDeliveryParams, PostAdminConciergeOrdersByIdMakerBody, PostAdminConciergeOrdersByIdMakerParams, PostAdminConciergeOrdersByIdQuoteBody, PostAdminConciergeOrdersByIdQuoteParams, PostConciergeOrdersBody, PostConciergeOrdersByIdCancelParams } from "../types";

/** E-34 POST /v1/admin/concierge-orders/:id/delivery (body). */
export class PostAdminConciergeOrdersByIdDeliveryBodyDto implements PostAdminConciergeOrdersByIdDeliveryBody {
  @IsString()
  @MinTrimmed(4)
  reason!: string;
  @IsArray()
  @IsString({ each: true })
  wishIds!: string[];
}
export class PostAdminConciergeOrdersByIdDeliveryParamsDto implements PostAdminConciergeOrdersByIdDeliveryParams {
  @IsString()
  id!: string;
}

/** E-35 POST /v1/admin/concierge-orders/:id/quote (body). */
export class PostAdminConciergeOrdersByIdQuoteBodyDto implements PostAdminConciergeOrdersByIdQuoteBody {
  @IsInt()
  quoteKobo!: number;
  @IsString()
  @MinTrimmed(4)
  reason!: string;
}
export class PostAdminConciergeOrdersByIdQuoteParamsDto implements PostAdminConciergeOrdersByIdQuoteParams {
  @IsString()
  id!: string;
}

/** E-36 GET /v1/admin/concierge/due (query). */
export class GetAdminConciergeDueQueryDto implements GetAdminConciergeDueQuery {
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

/** E-37 GET /v1/admin/concierge/orders (query). */
export class GetAdminConciergeOrdersQueryDto implements GetAdminConciergeOrdersQuery {
  @IsOptional()
  @IsString()
  cursor?: string;
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}

/** E-38 GET /v1/admin/concierge/orders/:id (query). */
export class GetAdminConciergeOrdersByIdQueryDto {}
export class GetAdminConciergeOrdersByIdParamsDto implements GetAdminConciergeOrdersByIdParams {
  @IsString()
  id!: string;
}

/** E-270 GET /v1/admin/concierge/orders/:id/wishes (query). */
export class GetAdminConciergeOrdersByIdWishesQueryDto {}
export class GetAdminConciergeOrdersByIdWishesParamsDto implements GetAdminConciergeOrdersByIdWishesParams {
  @IsString()
  id!: string;
}

/** E-243 POST /v1/admin/concierge/orders/:id/cancel (body). */
export class PostAdminConciergeOrdersByIdCancelBodyDto implements PostAdminConciergeOrdersByIdCancelBody {
  @IsString()
  @MinTrimmed(4)
  reason!: string;
}
export class PostAdminConciergeOrdersByIdCancelParamsDto implements PostAdminConciergeOrdersByIdCancelParams {
  @IsString()
  id!: string;
}

/** E-39 POST /v1/admin/concierge/orders/:id/maker (body). */
export class PostAdminConciergeOrdersByIdMakerBodyDto implements PostAdminConciergeOrdersByIdMakerBody {
  @IsString()
  expectedMaker!: string;
  @IsOptional()
  @IsString()
  maker?: string;
  @IsOptional()
  @IsString()
  makerId?: string;
  @IsOptional()
  @IsString()
  @MinTrimmed(4)
  reason?: string;
}
export class PostAdminConciergeOrdersByIdMakerParamsDto implements PostAdminConciergeOrdersByIdMakerParams {
  @IsString()
  id!: string;
}

/** E-244 GET /v1/concierge-orders (query). */
export class GetConciergeOrdersQueryDto implements GetConciergeOrdersQuery {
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

/** E-40 POST /v1/concierge-orders (body). */
export class PostConciergeOrdersBodyDto implements PostConciergeOrdersBody {
  @IsString()
  brief!: string;
  @IsInt()
  count!: number;
  @IsString()
  kind!: string;
  @IsBoolean()
  rush!: boolean;
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  names?: string[];
}

/** E-297 GET /v1/concierge-orders/:id/invoice (query). */
export class GetConciergeOrdersByIdInvoiceQueryDto {}
export class GetConciergeOrdersByIdInvoiceParamsDto {
  @IsString()
  id!: string;
}

/** E-298 POST /v1/concierge-orders/names-check (body). */
export class PostConciergeOrdersNamesCheckBodyDto implements PostConciergeOrdersNamesCheckBody {
  @IsString()
  format!: string;
  @IsOptional()
  @IsString()
  text?: string;
  @IsOptional()
  @IsString()
  data?: string;
}

/** E-245 GET /v1/concierge-orders/:id (query). */
export class GetConciergeOrdersByIdQueryDto {}
export class GetConciergeOrdersByIdParamsDto implements GetConciergeOrdersByIdParams {
  @IsString()
  id!: string;
}

/** E-246 POST /v1/concierge-orders/:id/cancel (body). */
export class PostConciergeOrdersByIdCancelBodyDto {}
export class PostConciergeOrdersByIdCancelParamsDto implements PostConciergeOrdersByIdCancelParams {
  @IsString()
  id!: string;
}

/** E-279 GET /v1/admin/concierge/orders/:id/files (query). */
export class GetAdminConciergeOrdersByIdFilesQueryDto {}
export class GetAdminConciergeOrdersByIdFilesParamsDto implements GetAdminConciergeOrdersByIdFilesParams {
  @IsString()
  id!: string;
}

/** E-280 POST /v1/admin/concierge/orders/:id/wishes/:wishId/files (body). */
export class PostAdminConciergeOrdersByIdWishesByWishIdFilesBodyDto implements PostAdminConciergeOrdersByIdWishesByWishIdFilesBody {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ArrayUnique()
  @IsString({ each: true })
  fileIds!: string[];
  @IsString()
  @MinTrimmed(4)
  reason!: string;
}
export class PostAdminConciergeOrdersByIdWishesByWishIdFilesParamsDto implements PostAdminConciergeOrdersByIdWishesByWishIdFilesParams {
  @IsString()
  id!: string;
  @IsString()
  wishId!: string;
}

/** E-281 GET /v1/concierge-orders/:id/files (query). */
export class GetConciergeOrdersByIdFilesQueryDto {}
export class GetConciergeOrdersByIdFilesParamsDto implements GetConciergeOrdersByIdFilesParams {
  @IsString()
  id!: string;
}
