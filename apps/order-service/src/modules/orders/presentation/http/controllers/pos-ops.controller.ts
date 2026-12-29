import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
  BadRequestException,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { PrismaService } from "../../../infrastructure/persistence/prisma/prisma.service";

@ApiTags("POS Operations (Khata, Returns & Shifts)")
@Controller("api/v1/orders/pos")
export class PosOpsController {
  constructor(private readonly prisma: PrismaService) {}

  private resolveScope(headers: Record<string, any>, req: any, body?: any, query?: any) {
    const tenantId = headers?.["x-tenant-id"] || req?.user?.tenantId || body?.tenantId || query?.tenantId;
    const outletId = headers?.["x-outlet-id"] || req?.user?.outletId || body?.outletId || query?.outletId || "outlet-main";
    if (!tenantId) {
      throw new UnauthorizedException("Merchant tenant scope is required");
    }
    return { tenantId: String(tenantId), outletId: String(outletId) };
  }

  // --- Khata / Udhaar Ledger ---

  @Get("khata")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List Khata customers and recent ledger entries for outlet" })
  async listKhata(@Headers() headers: any, @Req() req: any, @Query() query: any) {
    const { tenantId, outletId } = this.resolveScope(headers, req, undefined, query);
    const customers = await this.prisma.customerLedger.findMany({
      where: { tenantId, outletId },
      include: { entries: { orderBy: { createdAt: "desc" }, take: 200 } },
      orderBy: { updatedAt: "desc" },
    });
    return { success: true, customers };
  }

  @Get("khata/:customerId/entries")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List full passbook ledger history for a Khata customer" })
  async listKhataEntries(
    @Param("customerId") customerId: string,
    @Headers() headers: any,
    @Req() req: any,
    @Query() query: any
  ) {
    const { tenantId } = this.resolveScope(headers, req, undefined, query);
    const customer = await this.prisma.customerLedger.findFirst({
      where: { id: customerId, tenantId },
    });
    if (!customer) throw new NotFoundException("Khata customer not found");
    const entries = await this.prisma.ledgerEntry.findMany({
      where: { ledgerId: customer.id, tenantId },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, customer, entries };
  }

  @Post("khata")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create or update a Khata customer" })
  async upsertKhataCustomer(@Body() body: any, @Headers() headers: any, @Req() req: any) {
    const { tenantId, outletId } = this.resolveScope(headers, req, body);
    const name = String(body?.name || "").trim();
    if (!name) throw new BadRequestException("Customer name is required");

    const phone = String(body?.phone || "").trim();
    const address = String(body?.address || "").trim();
    const creditLimitPaise = Math.max(0, Math.round(Number(body?.creditLimitPaise ?? 500000) || 500000));

    let customer = phone
      ? await this.prisma.customerLedger.findFirst({ where: { tenantId, outletId, phone } })
      : null;

    if (customer) {
      customer = await this.prisma.customerLedger.update({
        where: { id: customer.id },
        data: { name, ...(address ? { address } : {}), creditLimitPaise },
      });
    } else {
      customer = await this.prisma.customerLedger.create({
        data: { tenantId, outletId, name, phone, address, creditLimitPaise },
      });
    }
    return { success: true, data: customer };
  }

  @Patch("khata/:customerId")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update a Khata customer profile or credit limit" })
  async updateKhataCustomer(
    @Param("customerId") customerId: string,
    @Body() body: any,
    @Headers() headers: any,
    @Req() req: any
  ) {
    const { tenantId } = this.resolveScope(headers, req, body);
    const existing = await this.prisma.customerLedger.findFirst({
      where: { id: customerId, tenantId },
    });
    if (!existing) throw new NotFoundException("Khata customer not found");

    const data: Record<string, any> = {};
    if (body?.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) throw new BadRequestException("Customer name cannot be empty");
      data.name = name;
    }
    if (body?.phone !== undefined) data.phone = String(body.phone).trim();
    if (body?.address !== undefined) data.address = String(body.address).trim();
    if (body?.creditLimitPaise !== undefined) {
      data.creditLimitPaise = Math.max(0, Math.round(Number(body.creditLimitPaise) || 0));
    }

    const updated = await this.prisma.customerLedger.update({
      where: { id: existing.id },
      data,
    });
    return { success: true, data: updated };
  }

  @Delete("khata/:customerId")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete a settled Khata customer and ledger history" })
  async deleteKhataCustomer(
    @Param("customerId") customerId: string,
    @Headers() headers: any,
    @Req() req: any
  ) {
    const { tenantId } = this.resolveScope(headers, req);
    const existing = await this.prisma.customerLedger.findFirst({
      where: { id: customerId, tenantId },
    });
    if (!existing) throw new NotFoundException("Khata customer not found");
    if (existing.balancePaise > 0) {
      throw new BadRequestException("Cannot delete a customer with pending Udhaar balance. Settle the account first.");
    }
    await this.prisma.customerLedger.delete({ where: { id: existing.id } });
    return { success: true, deletedId: existing.id };
  }

  @Post("khata/:customerId/entries")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Record an Udhaar charge, payment, or return credit atomically" })
  async recordLedgerEntry(
    @Param("customerId") customerId: string,
    @Body() body: any,
    @Headers() headers: any,
    @Req() req: any
  ) {
    const { tenantId } = this.resolveScope(headers, req, body);
    const amountPaise = Math.round(Number(body?.amountPaise) || 0);
    if (amountPaise <= 0) {
      throw new BadRequestException("amountPaise must be greater than zero");
    }

    const rawType = String(body?.type || "PAYMENT").toUpperCase();
    const allowedTypes = new Set(["UDHAAR", "PAYMENT", "RETURN_CREDIT"]);
    if (!allowedTypes.has(rawType)) {
      throw new BadRequestException(`Invalid ledger entry type: ${rawType}`);
    }
    const delta = rawType === "UDHAAR" ? amountPaise : -amountPaise;

    const existing = await this.prisma.customerLedger.findFirst({
      where: { id: customerId, tenantId },
    });
    if (!existing) {
      throw new NotFoundException("Khata customer not found for this merchant");
    }

    const idempotencyKey = body?.idempotencyKey ? String(body.idempotencyKey).trim() : null;
    if (idempotencyKey) {
      const dup = await this.prisma.ledgerEntry.findUnique({ where: { idempotencyKey } });
      if (dup) {
        return { success: true, deduplicated: true, data: { entry: dup, customer: existing } };
      }
    }

    const result = await this.prisma.$transaction(async (tx) => {
      if (rawType === "UDHAAR" && existing.creditLimitPaise && existing.creditLimitPaise > 0) {
        const fresh = await tx.customerLedger.findUnique({ where: { id: existing.id } });
        const projected = (fresh?.balancePaise ?? existing.balancePaise) + amountPaise;
        if (projected > existing.creditLimitPaise) {
          throw new BadRequestException(
            `Credit limit exceeded. Limit: ${existing.creditLimitPaise} paise, Projected balance: ${projected} paise.`
          );
        }
      }
      const entry = await tx.ledgerEntry.create({
        data: {
          ledgerId: existing.id,
          tenantId,
          type: rawType,
          amountPaise,
          paymentMode: body?.paymentMode || null,
          billRef: body?.billRef || null,
          note: body?.note || null,
          idempotencyKey,
        },
      });
      const updated = await tx.customerLedger.update({
        where: { id: existing.id },
        data: { balancePaise: { increment: delta } },
      });
      return { entry, customer: updated };
    });

    return { success: true, data: result };
  }

  @Post("khata/:customerId/entries/:entryId/reverse")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Auditably reverse/void a ledger entry without deleting it" })
  async reverseLedgerEntry(
    @Param("customerId") customerId: string,
    @Param("entryId") entryId: string,
    @Body() body: any,
    @Headers() headers: any,
    @Req() req: any
  ) {
    const { tenantId } = this.resolveScope(headers, req, body);
    const reason = String(body?.reason || "").trim();
    if (!reason) throw new BadRequestException("A reversal reason is required for audit safety");

    const entry = await this.prisma.ledgerEntry.findFirst({
      where: { id: entryId, ledgerId: customerId, tenantId },
    });
    if (!entry) throw new NotFoundException("Ledger entry not found");
    if (entry.voided) {
      const customer = await this.prisma.customerLedger.findUnique({ where: { id: customerId } });
      return { success: true, alreadyVoided: true, data: { entry, customer } };
    }

    const reverseDelta = entry.type === "UDHAAR" ? -entry.amountPaise : entry.amountPaise;
    const result = await this.prisma.$transaction(async (tx) => {
      const claim = await tx.ledgerEntry.updateMany({
        where: { id: entry.id, voided: false },
        data: { voided: true, voidReason: reason, voidedAt: new Date() },
      });
      if (claim.count === 0) {
        const currentEntry = await tx.ledgerEntry.findUnique({ where: { id: entry.id } });
        const currentCustomer = await tx.customerLedger.findUnique({ where: { id: customerId } });
        return { entry: currentEntry, customer: currentCustomer, alreadyVoided: true };
      }
      const updatedEntry = await tx.ledgerEntry.findUnique({ where: { id: entry.id } });
      const updatedCustomer = await tx.customerLedger.update({
        where: { id: customerId },
        data: { balancePaise: { increment: reverseDelta } },
      });
      return { entry: updatedEntry, customer: updatedCustomer, alreadyVoided: false };
    });

    return { success: true, data: result };
  }

  // --- Returns & Refunds ---

  @Get("returns")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List counter POS returns and refunds" })
  async listReturns(@Headers() headers: any, @Req() req: any, @Query() query: any) {
    const { tenantId, outletId } = this.resolveScope(headers, req, undefined, query);
    const items = await this.prisma.posReturn.findMany({
      where: { tenantId, outletId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return { success: true, items };
  }

  @Post("returns")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Record a POS return/refund" })
  async recordReturn(@Body() body: any, @Headers() headers: any, @Req() req: any) {
    const { tenantId, outletId } = this.resolveScope(headers, req, body);
    const amountPaise = Math.max(1, Math.round(Number(body?.amountPaise) || 0));
    const created = await this.prisma.posReturn.create({
      data: {
        tenantId,
        outletId,
        orderId: String(body?.orderId || "UNKNOWN"),
        token: body?.token ? String(body.token) : null,
        refundMode: String(body?.refundMode || "Cash"),
        amountPaise,
        itemsSummary: body?.itemsSummary ? String(body.itemsSummary) : null,
      },
    });
    return { success: true, data: created };
  }

  // --- Shift & Z-Reports ---

  @Get("shifts")
  @ApiBearerAuth()
  @ApiOperation({ summary: "List active and historical POS shift Z-Reports" })
  async listShifts(@Headers() headers: any, @Req() req: any, @Query() query: any) {
    const { tenantId, outletId } = this.resolveScope(headers, req, undefined, query);
    const items = await this.prisma.posShift.findMany({
      where: { tenantId, outletId },
      orderBy: { openedAt: "desc" },
      take: 60,
    });
    return { success: true, items };
  }

  @Post("shifts")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Sync or close a POS shift Z-Report" })
  async syncShift(@Body() body: any, @Headers() headers: any, @Req() req: any) {
    const { tenantId, outletId } = this.resolveScope(headers, req, body);
    const data = {
      tenantId,
      outletId,
      cashierName: String(body?.cashierName || "Counter Cashier"),
      status: String(body?.status || "OPEN").toUpperCase(),
      openingCashPaise: Math.max(0, Math.round(Number(body?.openingCashPaise) || 0)),
      cashSalesPaise: Math.max(0, Math.round(Number(body?.cashSalesPaise) || 0)),
      upiSalesPaise: Math.max(0, Math.round(Number(body?.upiSalesPaise) || 0)),
      cardSalesPaise: Math.max(0, Math.round(Number(body?.cardSalesPaise) || 0)),
      udhaarSalesPaise: Math.max(0, Math.round(Number(body?.udhaarSalesPaise) || 0)),
      refundsCashPaise: Math.max(0, Math.round(Number(body?.refundsCashPaise) || 0)),
      cashInPaise: Math.max(0, Math.round(Number(body?.cashInPaise) || 0)),
      cashOutPaise: Math.max(0, Math.round(Number(body?.cashOutPaise) || 0)),
      ordersCount: Math.max(0, Math.round(Number(body?.ordersCount) || 0)),
      countedCashPaise:
        body?.countedCashPaise !== undefined && body?.countedCashPaise !== null
          ? Math.round(Number(body.countedCashPaise) || 0)
          : null,
      closedAt: body?.closedAt ? new Date(body.closedAt) : body?.status === "CLOSED" ? new Date() : null,
    };

    const existingId = body?.id && !String(body.id).startsWith("SHF-") ? String(body.id) : undefined;
    let saved: any;
    if (existingId) {
      const existingShift = await this.prisma.posShift.findFirst({
        where: { id: existingId, tenantId, outletId },
      });
      if (existingShift) {
        if (existingShift.status === "CLOSED") {
          throw new BadRequestException("Cannot modify or reopen a CLOSED POS shift Z-Report.");
        }
        saved = await this.prisma.posShift.update({ where: { id: existingShift.id }, data });
      } else {
        saved = await this.prisma.posShift.create({ data: { id: existingId, ...data } });
      }
    } else {
      saved = await this.prisma.posShift.create({ data });
    }

    return { success: true, data: saved };
  }
}
