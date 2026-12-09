// Request validation for payment endpoints. Kept by hand with each registry reopen (the generator is retired; scripts/check-contracts.mjs guards it).
import { Allow, IsIn, IsInt, IsObject, IsOptional, IsString, Max, MaxLength, Min } from "class-validator";
import { Type } from "class-transformer";
import { MinTrimmed } from "../../common/validation/decorators";
import type { GetAdminPaymentsCountsQuery, PostPaymentsByReferenceDropParams, GetAdminPaymentsByReferenceParams, GetAdminPaymentsQuery, GetPaymentsByReferenceParams, GetPaymentsQuery, InternalFulfilmentConciergeSingleParams, InternalFulfilmentCreatorCreditPackParams, InternalFulfilmentCreatorExtraReviewParams, InternalFulfilmentCreatorPlanParams, InternalFulfilmentCreatorSignedParams, InternalFulfilmentExtraClip15sParams, InternalFulfilmentExtraClip60sParams, InternalFulfilmentExtraFivePhotosParams, InternalFulfilmentExtraPortraitVideoParams, InternalFulfilmentExtraPremiumStyleParams, InternalFulfilmentExtraQrCardParams, InternalFulfilmentKeepHalfParams, InternalFulfilmentKeepMonthParams, InternalFulfilmentKeepYearParams, InternalFulfilmentPassYearParams, InternalFulfilmentProPackParams, InternalFulfilmentProStarterParams, InternalFulfilmentProStudioParams, InternalFulfilmentTicketKeepsakeParams, InternalFulfilmentTicketMomentParams, InternalFulfilmentTicketPremiereParams, InternalFulfilmentTicketSignatureParams, InternalFulfilmentVaultBlockBulkParams, InternalFulfilmentVaultBlockParams, PostAdminPaymentsByReferenceRefundBody, PostAdminPaymentsByReferenceRefundParams, PostPaymentsBody } from "../types";

/** E-84 GET /v1/admin/payments (query). */
export class GetAdminPaymentsQueryDto implements GetAdminPaymentsQuery {
  @IsOptional()
  @IsString()
  flag?: string;
  @IsOptional()
  @IsString()
  q?: string;
  @IsOptional()
  @IsString()
  state?: string;
  @IsOptional()
  @IsString()
  group?: string;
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

/** E-313 GET /v1/admin/payments/counts (query). */
export class GetAdminPaymentsCountsQueryDto implements GetAdminPaymentsCountsQuery {
  @IsOptional()
  @IsString()
  @MaxLength(254)
  q?: string;
  @IsOptional()
  @IsString()
  @MaxLength(64)
  flag?: string;
}

/** E-85 GET /v1/admin/payments/:reference (query). */
export class GetAdminPaymentsByReferenceQueryDto {}
export class GetAdminPaymentsByReferenceParamsDto implements GetAdminPaymentsByReferenceParams {
  @IsString()
  reference!: string;
}

/** E-86 POST /v1/admin/payments/:reference/refund (body). */
export class PostAdminPaymentsByReferenceRefundBodyDto implements PostAdminPaymentsByReferenceRefundBody {
  @IsString()
  @MinTrimmed(4)
  reason!: string;
}
export class PostAdminPaymentsByReferenceRefundParamsDto implements PostAdminPaymentsByReferenceRefundParams {
  @IsString()
  reference!: string;
}

/** E-240 GET /v1/payments (query). */
export class GetPaymentsQueryDto implements GetPaymentsQuery {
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

/** E-87 POST /v1/payments (body). */
export class PostPaymentsBodyDto implements PostPaymentsBody {
  @IsOptional()
  @Allow()
  extraDays?: unknown;
  @IsOptional()
  @IsString()
  id?: string;
  @IsOptional()
  @IsIn(["starter", "studio", "pack"])
  key?: "starter" | "studio" | "pack";
  @IsOptional()
  @IsObject()
  options?: Record<string, unknown>;
  @IsOptional()
  @IsInt()
  packs?: number;
  @IsOptional()
  @IsIn(["open", "creator"])
  plan?: "open" | "creator";
  @IsOptional()
  @IsString()
  purpose?: string;
  @IsOptional()
  @IsString()
  returnPath?: string;
  @IsOptional()
  @IsString()
  subjectId?: string;
  @IsOptional()
  @IsIn(["moment", "keepsake", "signature", "premiere"])
  ticket?: "moment" | "keepsake" | "signature" | "premiere";
  @IsOptional()
  @IsString()
  title?: string;
  @IsOptional()
  @IsIn(["card", "transfer", "ussd"])
  way?: "card" | "transfer" | "ussd";
}

/** E-88 GET /v1/payments/:reference (query). */
export class GetPaymentsByReferenceQueryDto {}
export class GetPaymentsByReferenceParamsDto implements GetPaymentsByReferenceParams {
  @IsString()
  reference!: string;
}

/** E-90 INTERNAL port:fulfilment#concierge.single (body). */
export class InternalFulfilmentConciergeSingleBodyDto {}
export class InternalFulfilmentConciergeSingleParamsDto implements InternalFulfilmentConciergeSingleParams {
  @IsString()
  fulfilment!: string;
}

/** E-91 INTERNAL port:fulfilment#creator.credit-pack (body). */
export class InternalFulfilmentCreatorCreditPackBodyDto {}
export class InternalFulfilmentCreatorCreditPackParamsDto implements InternalFulfilmentCreatorCreditPackParams {
  @IsString()
  fulfilment!: string;
}

/** E-92 INTERNAL port:fulfilment#creator.extra-review (body). */
export class InternalFulfilmentCreatorExtraReviewBodyDto {}
export class InternalFulfilmentCreatorExtraReviewParamsDto implements InternalFulfilmentCreatorExtraReviewParams {
  @IsString()
  fulfilment!: string;
}

/** E-93 INTERNAL port:fulfilment#creator.plan (body). */
export class InternalFulfilmentCreatorPlanBodyDto {}
export class InternalFulfilmentCreatorPlanParamsDto implements InternalFulfilmentCreatorPlanParams {
  @IsString()
  fulfilment!: string;
}

/** E-94 INTERNAL port:fulfilment#creator.signed (body). */
export class InternalFulfilmentCreatorSignedBodyDto {}
export class InternalFulfilmentCreatorSignedParamsDto implements InternalFulfilmentCreatorSignedParams {
  @IsString()
  fulfilment!: string;
}

/** E-95 INTERNAL port:fulfilment#extra.clip-15s (body). */
export class InternalFulfilmentExtraClip15sBodyDto {}
export class InternalFulfilmentExtraClip15sParamsDto implements InternalFulfilmentExtraClip15sParams {
  @IsString()
  fulfilment!: string;
}

/** E-96 INTERNAL port:fulfilment#extra.clip-60s (body). */
export class InternalFulfilmentExtraClip60sBodyDto {}
export class InternalFulfilmentExtraClip60sParamsDto implements InternalFulfilmentExtraClip60sParams {
  @IsString()
  fulfilment!: string;
}

/** E-97 INTERNAL port:fulfilment#extra.five-photos (body). */
export class InternalFulfilmentExtraFivePhotosBodyDto {}
export class InternalFulfilmentExtraFivePhotosParamsDto implements InternalFulfilmentExtraFivePhotosParams {
  @IsString()
  fulfilment!: string;
}

/** E-98 INTERNAL port:fulfilment#extra.portrait-video (body). */
export class InternalFulfilmentExtraPortraitVideoBodyDto {}
export class InternalFulfilmentExtraPortraitVideoParamsDto implements InternalFulfilmentExtraPortraitVideoParams {
  @IsString()
  fulfilment!: string;
}

/** E-99 INTERNAL port:fulfilment#extra.premium-style (body). */
export class InternalFulfilmentExtraPremiumStyleBodyDto {}
export class InternalFulfilmentExtraPremiumStyleParamsDto implements InternalFulfilmentExtraPremiumStyleParams {
  @IsString()
  fulfilment!: string;
}

/** E-100 INTERNAL port:fulfilment#extra.qr-card (body). */
export class InternalFulfilmentExtraQrCardBodyDto {}
export class InternalFulfilmentExtraQrCardParamsDto implements InternalFulfilmentExtraQrCardParams {
  @IsString()
  fulfilment!: string;
}

/** E-101 INTERNAL port:fulfilment#keep.half (body). */
export class InternalFulfilmentKeepHalfBodyDto {}
export class InternalFulfilmentKeepHalfParamsDto implements InternalFulfilmentKeepHalfParams {
  @IsString()
  fulfilment!: string;
}

/** E-102 INTERNAL port:fulfilment#keep.month (body). */
export class InternalFulfilmentKeepMonthBodyDto {}
export class InternalFulfilmentKeepMonthParamsDto implements InternalFulfilmentKeepMonthParams {
  @IsString()
  fulfilment!: string;
}

/** E-103 INTERNAL port:fulfilment#keep.year (body). */
export class InternalFulfilmentKeepYearBodyDto {}
export class InternalFulfilmentKeepYearParamsDto implements InternalFulfilmentKeepYearParams {
  @IsString()
  fulfilment!: string;
}

/** E-104 INTERNAL port:fulfilment#pass.year (body). */
export class InternalFulfilmentPassYearBodyDto {}
export class InternalFulfilmentPassYearParamsDto implements InternalFulfilmentPassYearParams {
  @IsString()
  fulfilment!: string;
}

/** E-105 INTERNAL port:fulfilment#pro.pack (body). */
export class InternalFulfilmentProPackBodyDto {}
export class InternalFulfilmentProPackParamsDto implements InternalFulfilmentProPackParams {
  @IsString()
  fulfilment!: string;
}

/** E-106 INTERNAL port:fulfilment#pro.starter (body). */
export class InternalFulfilmentProStarterBodyDto {}
export class InternalFulfilmentProStarterParamsDto implements InternalFulfilmentProStarterParams {
  @IsString()
  fulfilment!: string;
}

/** E-107 INTERNAL port:fulfilment#pro.studio (body). */
export class InternalFulfilmentProStudioBodyDto {}
export class InternalFulfilmentProStudioParamsDto implements InternalFulfilmentProStudioParams {
  @IsString()
  fulfilment!: string;
}

/** E-108 INTERNAL port:fulfilment#ticket.keepsake (body). */
export class InternalFulfilmentTicketKeepsakeBodyDto {}
export class InternalFulfilmentTicketKeepsakeParamsDto implements InternalFulfilmentTicketKeepsakeParams {
  @IsString()
  fulfilment!: string;
}

/** E-109 INTERNAL port:fulfilment#ticket.moment (body). */
export class InternalFulfilmentTicketMomentBodyDto {}
export class InternalFulfilmentTicketMomentParamsDto implements InternalFulfilmentTicketMomentParams {
  @IsString()
  fulfilment!: string;
}

/** E-110 INTERNAL port:fulfilment#ticket.premiere (body). */
export class InternalFulfilmentTicketPremiereBodyDto {}
export class InternalFulfilmentTicketPremiereParamsDto implements InternalFulfilmentTicketPremiereParams {
  @IsString()
  fulfilment!: string;
}

/** E-111 INTERNAL port:fulfilment#ticket.signature (body). */
export class InternalFulfilmentTicketSignatureBodyDto {}
export class InternalFulfilmentTicketSignatureParamsDto implements InternalFulfilmentTicketSignatureParams {
  @IsString()
  fulfilment!: string;
}

/** E-112 INTERNAL port:fulfilment#vault.block (body). */
export class InternalFulfilmentVaultBlockBodyDto {}
export class InternalFulfilmentVaultBlockParamsDto implements InternalFulfilmentVaultBlockParams {
  @IsString()
  fulfilment!: string;
}

/** E-113 INTERNAL port:fulfilment#vault.block-bulk (body). */
export class InternalFulfilmentVaultBlockBulkBodyDto {}
export class InternalFulfilmentVaultBlockBulkParamsDto implements InternalFulfilmentVaultBlockBulkParams {
  @IsString()
  fulfilment!: string;
}

/** E-282 POST /v1/payments/:reference/drop (body). */
export class PostPaymentsByReferenceDropBodyDto {}
export class PostPaymentsByReferenceDropParamsDto implements PostPaymentsByReferenceDropParams {
  @IsString()
  reference!: string;
}
