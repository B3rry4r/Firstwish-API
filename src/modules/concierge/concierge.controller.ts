import { Body, Controller, Get, HttpCode, Param, Post, Query } from "@nestjs/common";
import { CurrentPrincipal, Roles } from "../../common/auth/decorators";
import type { Principal } from "../../common/auth/principal";
import { AppError } from "../../common/errors/app-error";
import { CursorQueryDto } from "../../common/pagination/cursor";
import { GetAdminConciergeOrdersByIdFilesParamsDto, GetConciergeOrdersByIdFilesParamsDto, PostAdminConciergeOrdersByIdMakerBodyDto, PostAdminConciergeOrdersByIdQuoteBodyDto, PostAdminConciergeOrdersByIdWishesByWishIdFilesBodyDto, PostAdminConciergeOrdersByIdWishesByWishIdFilesParamsDto } from "../../contracts";
import type { ConciergeOrderFiles, ConciergeOrderWish } from "../../contracts";
import type { ConciergeOrder, InvoiceFile, Maker } from "../../contracts";
import type { AuditActor } from "../audit/audit.service";
import { accountOf } from "../people/business-of";
import { AdminRoute, StaffActor } from "../role-access/staff-section.guard";
import { CancelBodyDto, NamesCheckBodyDto, DeliverBodyDto, DueQueryDto, IdParamDto, MakeWishBodyDto, PlaceOrderBodyDto, StaffOrdersQueryDto } from "./dto";
import { ConciergeService, type StaffCaller } from "./concierge.service";

const SECTION = "/admin/concierge";

function staffOf(p: Principal | undefined): StaffCaller {
  if (!p || p.kind !== "staff") throw AppError.unauthorized();
  return { staffId: p.staffId, roles: p.roles };
}

/** E-40 places an order (registry auth: business, or signed in). The reads and the cancel are the buyer's own orders. */
@Controller("concierge-orders")
export class ConciergeOrdersController {
  constructor(private readonly orders: ConciergeService) {}

  @Roles("person", "creator", "business")
  @Post()
  place(@Body() body: PlaceOrderBodyDto, @CurrentPrincipal() p: Principal | undefined): Promise<ConciergeOrder> {
    return this.orders.place(accountOf(p), body);
  }

  /** G7: a names sheet looked at before the order is placed (rows, and the reason for each refused row). Nothing is stored. */
  @Roles("person", "creator", "business")
  @Post("names-check")
  @HttpCode(200)
  checkNames(@Body() body: NamesCheckBodyDto) {
    return this.orders.checkNames(body);
  }

  @Roles("person", "creator", "business")
  @Get()
  list(@Query() q: CursorQueryDto, @CurrentPrincipal() p: Principal | undefined) {
    return this.orders.listOwn(accountOf(p), q);
  }

  /** E-281 (IC7): the files the buyer gave with this order. Declared before the id route. */
  @Roles("person", "creator", "business")
  @Get(":id/files")
  files(@Param() params: GetConciergeOrdersByIdFilesParamsDto, @CurrentPrincipal() p: Principal | undefined): Promise<ConciergeOrderFiles> {
    return this.orders.filesOwn(accountOf(p), params.id);
  }

  /** G7: the buyer's invoice (VAT shown) for an order that is paid. */
  @Roles("person", "creator", "business")
  @Get(":id/invoice")
  invoice(@Param() params: IdParamDto, @CurrentPrincipal() p: Principal | undefined): Promise<InvoiceFile> {
    return this.orders.invoiceOwn(accountOf(p), params.id);
  }

  @Roles("person", "creator", "business")
  @Get(":id")
  read(@Param() params: IdParamDto, @CurrentPrincipal() p: Principal | undefined): Promise<ConciergeOrder> {
    return this.orders.readOwn(accountOf(p), params.id);
  }

  @Roles("person", "creator", "business")
  @Post(":id/cancel")
  @HttpCode(200)
  cancel(@Param() params: IdParamDto, @CurrentPrincipal() p: Principal | undefined): Promise<ConciergeOrder> {
    return this.orders.cancelOwn(accountOf(p), params.id);
  }
}

/** The staff side: E-34 to E-39 and E-69. A maker sees only the orders given to them; owner and ops see all (A9). */
@Controller("admin")
export class ConciergeAdminController {
  constructor(private readonly orders: ConciergeService) {}

  /** E-34 */
  @AdminRoute(SECTION, "maker")
  @Post("concierge-orders/:id/delivery")
  @HttpCode(200)
  deliver(@Param() params: IdParamDto, @Body() body: DeliverBodyDto, @CurrentPrincipal() p: Principal | undefined, @StaffActor() actor: AuditActor): Promise<ConciergeOrder> {
    return this.orders.deliver(staffOf(p), params.id, body, actor);
  }

  /** E-35 */
  @AdminRoute(SECTION, "ops")
  @Post("concierge-orders/:id/quote")
  @HttpCode(200)
  quote(@Param() params: IdParamDto, @Body() body: PostAdminConciergeOrdersByIdQuoteBodyDto, @StaffActor() actor: AuditActor): Promise<ConciergeOrder> {
    return this.orders.quote(params.id, body, actor);
  }

  /** E-36 */
  @AdminRoute(SECTION, "maker", "ops")
  @Get("concierge/due")
  due(@Query() q: DueQueryDto, @CurrentPrincipal() p: Principal | undefined) {
    return this.orders.due(staffOf(p), q);
  }

  /** E-69 */
  @AdminRoute(SECTION, "maker", "ops")
  @Get("concierge/makers")
  makers(@Query() q: CursorQueryDto, @CurrentPrincipal() p: Principal | undefined): Promise<{ items: Maker[]; nextCursor: string | null }> {
    return this.orders.makers(staffOf(p), q);
  }

  /** E-37 */
  @AdminRoute(SECTION, "maker", "ops")
  @Get("concierge/orders")
  list(@Query() q: StaffOrdersQueryDto, @CurrentPrincipal() p: Principal | undefined) {
    return this.orders.staffList(staffOf(p), q);
  }

  /** E-270 (HY5): the wishes of this order a maker delivers. */
  @AdminRoute(SECTION, "maker", "ops")
  @Get("concierge/orders/:id/wishes")
  wishes(@Param() params: IdParamDto, @CurrentPrincipal() p: Principal | undefined): Promise<{ items: ConciergeOrderWish[]; nextCursor: string | null }> {
    return this.orders.staffWishes(staffOf(p), params.id);
  }

  /** E-273 (HZ2): make a wish in the buyer's name. */
  @AdminRoute(SECTION, "maker")
  @Post("concierge/orders/:id/wishes")
  @HttpCode(201)
  makeWish(@Param() params: IdParamDto, @Body() body: MakeWishBodyDto, @CurrentPrincipal() p: Principal | undefined, @StaffActor() actor: AuditActor): Promise<ConciergeOrderWish> {
    return this.orders.makeWish(staffOf(p), params.id, body, actor);
  }

  /** E-279 (IC7): the buyer's files for this order, with a signed read for each one that is ready. */
  @AdminRoute(SECTION, "maker")
  @Get("concierge/orders/:id/files")
  orderFiles(@Param() params: GetAdminConciergeOrdersByIdFilesParamsDto, @CurrentPrincipal() p: Principal | undefined): Promise<ConciergeOrderFiles> {
    return this.orders.filesStaff(staffOf(p), params.id);
  }

  /** E-280 (IC7): add ready files of the order to the wish being made for it. */
  @AdminRoute(SECTION, "maker")
  @Post("concierge/orders/:id/wishes/:wishId/files")
  @HttpCode(200)
  addFiles(
    @Param() params: PostAdminConciergeOrdersByIdWishesByWishIdFilesParamsDto,
    @Body() body: PostAdminConciergeOrdersByIdWishesByWishIdFilesBodyDto,
    @CurrentPrincipal() p: Principal | undefined,
    @StaffActor() actor: AuditActor,
  ): Promise<ConciergeOrderFiles> {
    return this.orders.addFiles(staffOf(p), params.id, params.wishId, body, actor);
  }

  /** E-38 */
  @AdminRoute(SECTION, "maker", "ops")
  @Get("concierge/orders/:id")
  read(@Param() params: IdParamDto, @CurrentPrincipal() p: Principal | undefined): Promise<ConciergeOrder> {
    return this.orders.staffRead(staffOf(p), params.id);
  }

  /** E-39 */
  @AdminRoute(SECTION, "ops")
  @Post("concierge/orders/:id/maker")
  @HttpCode(200)
  giveMaker(@Param() params: IdParamDto, @Body() body: PostAdminConciergeOrdersByIdMakerBodyDto, @StaffActor() actor: AuditActor): Promise<ConciergeOrder> {
    return this.orders.give(params.id, body, actor);
  }

  @AdminRoute(SECTION, "ops")
  @Post("concierge/orders/:id/cancel")
  @HttpCode(200)
  cancel(@Param() params: IdParamDto, @Body() body: CancelBodyDto, @StaffActor() actor: AuditActor): Promise<ConciergeOrder> {
    return this.orders.cancelStaff(params.id, body, actor);
  }
}
