// Request validation for business endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { IsIn, IsInt, IsObject, IsOptional, IsString, Max, Min } from "class-validator";
import { Type } from "class-transformer";
import type { GetAdminBusinessesByIdParams, GetAdminBusinessesQuery, PatchBusinessBody, PostBusinessPlanBillingBody, PostBusinessPlanBillsByIdPayParams, PostBusinessPlanPendingByReferenceDropParams } from "../types";

/** E-23 GET /v1/admin/businesses (query). */
export class GetAdminBusinessesQueryDto implements GetAdminBusinessesQuery {
  @IsOptional()
  @IsString()
  q?: string;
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

/** E-24 GET /v1/admin/businesses/:id (query). */
export class GetAdminBusinessesByIdQueryDto {}
export class GetAdminBusinessesByIdParamsDto implements GetAdminBusinessesByIdParams {
  @IsString()
  id!: string;
}

/** E-25 GET /v1/business (query). */
export class GetBusinessQueryDto {}

/** E-26 PATCH /v1/business (body). */
export class PatchBusinessBodyDto implements PatchBusinessBody {
  @IsOptional()
  @IsObject()
  brand?: Record<string, unknown>;
}

/** E-27 GET /v1/business/plan (query). */
export class GetBusinessPlanQueryDto {}

/** E-269 POST /v1/business/plan/pending/:reference/drop (body). */
export class PostBusinessPlanPendingByReferenceDropBodyDto {}
export class PostBusinessPlanPendingByReferenceDropParamsDto implements PostBusinessPlanPendingByReferenceDropParams {
  @IsString()
  reference!: string;
}

/** E-297 POST /v1/business/plan/billing (body). */
export class PostBusinessPlanBillingBodyDto implements PostBusinessPlanBillingBody {
  @IsIn(["stop-renewal", "start-renewal", "remove-card"])
  action!: "stop-renewal" | "start-renewal" | "remove-card";
}

/** E-298 POST /v1/business/plan/bills/:id/pay. */
export class PostBusinessPlanBillsByIdPayBodyDto {}
export class PostBusinessPlanBillsByIdPayParamsDto implements PostBusinessPlanBillsByIdPayParams {
  @IsString()
  id!: string;
}
