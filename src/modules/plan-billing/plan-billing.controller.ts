import { Body, Controller, HttpCode, Param, Post } from "@nestjs/common";
import { CurrentPrincipal, Roles } from "../../common/auth/decorators";
import type { Principal } from "../../common/auth/principal";
import { AppError } from "../../common/errors/app-error";
import { PlanView } from "../pro-business/plan-view";
import { BusinessHeader, ProAccess } from "../pro-business/pro-access";
import { PlanBillingService } from "./plan-billing.service";
import { PostBusinessPlanBillingBodyDto, PostBusinessPlanBillsByIdPayParamsDto } from "../../contracts";

/** G6: the owner's choices about how the plan is paid (E-299), and paying a Vault bill (E-300). */
@Controller("business/plan")
export class PlanBillingController {
  constructor(
    private readonly access: ProAccess,
    private readonly billing: PlanBillingService,
    private readonly view: PlanView,
  ) {}

  /** Stop renewal by card, start it again, or remove the saved card. The answer is the plan read. */
  @Roles("person", "business")
  @Post("billing")
  @HttpCode(200)
  async choose(@Body() body: PostBusinessPlanBillingBodyDto, @CurrentPrincipal() p: Principal | undefined, @BusinessHeader() h: string | undefined) {
    const c = await this.access.requireOwner(p, h);
    if (body.action === "stop-renewal") await this.billing.setRenewal(c.businessId, false);
    else if (body.action === "start-renewal") await this.billing.setRenewal(c.businessId, true);
    else if (body.action === "remove-card") await this.billing.removeCard(c.businessId);
    else throw AppError.validation({ action: "Must be stop-renewal, start-renewal or remove-card." });
    return this.view.planOf(c.businessId);
  }

  /** Pays a Vault bill: with the saved card, or a checkout address to open. */
  @Roles("person", "business")
  @Post("bills/:id/pay")
  @HttpCode(200)
  async pay(@Param() params: PostBusinessPlanBillsByIdPayParamsDto, @CurrentPrincipal() p: Principal | undefined, @BusinessHeader() h: string | undefined) {
    const c = await this.access.requireOwner(p, h);
    const paid = await this.billing.payBill(c.businessId, params.id, "card");
    return { payment: paid, plan: await this.view.planOf(c.businessId) };
  }
}
