// Request validation for reveal-play endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { IsBoolean, IsInt, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import type { GetRByCodeFavouritesParams, GetRByCodeParams, PostRByCodeFavouritesBody, PostRByCodeFavouritesParams, PostRByCodeUnlockBody, PostRByCodeUnlockParams } from "../types";

/** E-248 GET /v1/r/:code (query). */
export class GetRByCodeQueryDto {}
export class GetRByCodeParamsDto implements GetRByCodeParams {
  @IsString()
  code!: string;
}

/** E-249 POST /v1/r/:code/unlock (body). */
export class PostRByCodeUnlockBodyDto implements PostRByCodeUnlockBody {
  @IsString()
  passcode!: string;
}
export class PostRByCodeUnlockParamsDto implements PostRByCodeUnlockParams {
  @IsString()
  code!: string;
}

/** E-275 GET /v1/r/:code/favourites (query). */
export class GetRByCodeFavouritesQueryDto {}
export class GetRByCodeFavouritesParamsDto implements GetRByCodeFavouritesParams {
  @IsString()
  code!: string;
}

/** E-276 POST /v1/r/:code/favourites (body). */
export class PostRByCodeFavouritesBodyDto implements PostRByCodeFavouritesBody {
  @IsInt()
  @Min(0)
  @Max(9999)
  position!: number;
  @IsBoolean()
  marked!: boolean;
  /** G4: who is choosing, one of the names on a reveal that names its people */
  @IsOptional()
  @IsString()
  @MaxLength(80)
  person?: string;
}
export class PostRByCodeFavouritesParamsDto implements PostRByCodeFavouritesParams {
  @IsString()
  code!: string;
}
