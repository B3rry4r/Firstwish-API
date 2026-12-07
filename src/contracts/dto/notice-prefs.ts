// Request validation for notice-prefs endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { IsArray, IsString, ValidateIf } from "class-validator";
import type { PatchMeNoticePrefsBody } from "../types";

/** E-309 GET /v1/me/notice-prefs (no query). */
export class GetMeNoticePrefsQueryDto {}

/** E-78 PATCH /v1/me/notice-prefs (body). */
export class PatchMeNoticePrefsBodyDto implements PatchMeNoticePrefsBody {
  @ValidateIf((o: PatchMeNoticePrefsBodyDto) => o.muted !== undefined) // left out reads; null or any non-array is a 422
  @IsArray()
  @IsString({ each: true })
  muted?: string[];
}
