// Request validation for staff-account endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { Allow, IsArray, IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Type } from "class-transformer";
import { IsCanonEmail, MinTrimmed } from "../../common/validation/decorators";
import type { GetAdminTeamQuery, PatchAdminStaffAccountsByIdBody, PatchAdminStaffAccountsByIdParams, PostAdminAuthCodeBody, PostAdminAuthVerifyBody, PostAdminStaffAccountsByIdSuspendBody, PostAdminStaffAccountsByIdSuspendParams, PostAdminTeamByIdRemoveBody, PostAdminTeamByIdRemoveParams, PostAdminTeamInviteBody } from "../types";

/** E-174 POST /v1/admin/auth/code (body). */
export class PostAdminAuthCodeBodyDto implements PostAdminAuthCodeBody {
  @IsCanonEmail()
  email!: string;
}

/** E-234 POST /v1/admin/auth/refresh (body). */
export class PostAdminAuthRefreshBodyDto {}

/** E-175 POST /v1/admin/auth/sign-out (body). */
export class PostAdminAuthSignOutBodyDto {}

/** E-176 POST /v1/admin/auth/verify (body). */
export class PostAdminAuthVerifyBodyDto implements PostAdminAuthVerifyBody {
  @IsString()
  code!: string;
  @IsCanonEmail()
  email!: string;
}

/** E-177 PATCH /v1/admin/staff-accounts/:id (body). */
export class PatchAdminStaffAccountsByIdBodyDto implements PatchAdminStaffAccountsByIdBody {
  @IsString()
  @MinTrimmed(4)
  reason!: string;
  @IsArray()
  @IsString({ each: true })
  roles!: string[];
  @IsInt()
  version!: number;
}
export class PatchAdminStaffAccountsByIdParamsDto implements PatchAdminStaffAccountsByIdParams {
  @IsString()
  id!: string;
}

/** E-178 POST /v1/admin/staff-accounts/:id/suspend (body). */
export class PostAdminStaffAccountsByIdSuspendBodyDto implements PostAdminStaffAccountsByIdSuspendBody {
  @IsString()
  @MinTrimmed(4)
  reason!: string;
  @IsInt()
  version!: number;
}
export class PostAdminStaffAccountsByIdSuspendParamsDto implements PostAdminStaffAccountsByIdSuspendParams {
  @IsString()
  id!: string;
}

/** E-179 GET /v1/admin/team (query). */
export class GetAdminTeamQueryDto implements GetAdminTeamQuery {
  @IsOptional()
  @IsIn(["true", "false"])
  includeRemoved?: "true" | "false";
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

/** E-180 POST /v1/admin/team/:id/remove (body). */
export class PostAdminTeamByIdRemoveBodyDto implements PostAdminTeamByIdRemoveBody {
  @IsString()
  reason!: string;
  @IsInt()
  version!: number;
}
export class PostAdminTeamByIdRemoveParamsDto implements PostAdminTeamByIdRemoveParams {
  @IsString()
  id!: string;
}

/** E-181 POST /v1/admin/team/invite (body). */
export class PostAdminTeamInviteBodyDto implements PostAdminTeamInviteBody {
  @IsCanonEmail()
  email!: string;
  @IsOptional()
  @IsString()
  reason?: string;
  @IsOptional()
  @Allow()
  role?: unknown;
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];
}

/** E-271 GET /v1/admin/support/staff (query). */
export class GetAdminSupportStaffQueryDto {}

/** E-314 GET /v1/admin/team/access (query). */
export class GetAdminTeamAccessQueryDto {}
