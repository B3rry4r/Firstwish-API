import { Module } from "@nestjs/common";
import { PaymentsModule } from "../payments/payments.module";
import { PriceBookModule } from "../price-book/price-book.module";
import { ProBusinessModule } from "../pro-business/pro-business.module";
import { VaultModule } from "../vault/vault.module";
import { PlanBillingController } from "./plan-billing.controller";
import { PlanBillingJobs } from "./plan-billing.jobs";
import { PlanBillingService } from "./plan-billing.service";

/** G6: renewal of a plan by the saved card, the three-month option's money checks, the price lock, and Vault overage bills. */
@Module({
  imports: [PaymentsModule, PriceBookModule, ProBusinessModule, VaultModule],
  controllers: [PlanBillingController],
  providers: [PlanBillingService, PlanBillingJobs],
  exports: [PlanBillingService, PlanBillingJobs],
})
export class PlanBillingModule {}
