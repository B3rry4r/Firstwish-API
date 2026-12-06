import { IsString } from "class-validator";

/** G1: POST /v1/wishes/:id/hidden-appeal (params). */
export class HiddenAppealParamsDto {
  @IsString()
  id!: string;
}
