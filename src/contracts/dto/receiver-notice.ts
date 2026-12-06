import { IsString } from "class-validator";
import type { GetShowingReceiverByTokenParams, PostShowingReceiverByTokenKeepParams, PostShowingReceiverByTokenTakeDownParams, PostWishesByIdHiddenAppealParams } from "../types";

/** G1: request shapes for E-293 to E-296 (the receiver's link and "This is a mistake"). */
export class GetShowingReceiverByTokenQueryDto {}
export class GetShowingReceiverByTokenParamsDto implements GetShowingReceiverByTokenParams {
  @IsString()
  token!: string;
}
export class PostShowingReceiverByTokenKeepBodyDto {}
export class PostShowingReceiverByTokenKeepParamsDto implements PostShowingReceiverByTokenKeepParams {
  @IsString()
  token!: string;
}
export class PostShowingReceiverByTokenTakeDownBodyDto {}
export class PostShowingReceiverByTokenTakeDownParamsDto implements PostShowingReceiverByTokenTakeDownParams {
  @IsString()
  token!: string;
}
export class PostWishesByIdHiddenAppealBodyDto {}
export class PostWishesByIdHiddenAppealParamsDto implements PostWishesByIdHiddenAppealParams {
  @IsString()
  id!: string;
}
