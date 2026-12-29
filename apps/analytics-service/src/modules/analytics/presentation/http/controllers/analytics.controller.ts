import { Controller, Get, Post, Body, Param, Query, Headers, ForbiddenException } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { AnalyticsService } from "../../../application/services/analytics.service";

@ApiTags("Operational Analytics & Reporting")
@Controller("api/v1/analytics")
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("merchant/summary")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get live merchant daily summary by outletId query param" })
  async getMerchantSummary(
    @Query("outletId") outletId?: string,
    @Headers("x-tenant-id") tenantId?: string
  ) {
    if (!outletId) {
      return {
        outletId: "",
        todayDate: new Date().toISOString().slice(0, 10),
        todayOrdersCount: 0,
        todayRevenuePaise: 0,
        todayRevenueFormatted: "₹0.00",
        avgPrepTimeMinutes: 0,
      };
    }
    const cockpit: any = await this.analyticsService.getMerchantCockpit(outletId);
    if (tenantId && cockpit?.tenantId && cockpit.tenantId !== tenantId) {
      throw new ForbiddenException("Cross-tenant analytics access forbidden");
    }
    return cockpit;
  }

  @Get("merchant/:outletId/cockpit")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get live merchant daily revenue cockpit" })
  async getMerchantCockpit(
    @Param("outletId") outletId: string,
    @Headers("x-tenant-id") tenantId?: string
  ) {
    const cockpit: any = await this.analyticsService.getMerchantCockpit(outletId);
    if (tenantId && cockpit?.tenantId && cockpit.tenantId !== tenantId) {
      throw new ForbiddenException("Cross-tenant analytics access forbidden");
    }
    return cockpit;
  }

  @Get("admin/gmv")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get platform GMV and operational totals" })
  async getPlatformGmv() {
    return this.analyticsService.getPlatformGmv();
  }

  @Post("record")
  @ApiOperation({ summary: "Internal event consumer hook to record completed order facts" })
  async recordOrderFact(
    @Body() body: { outletId: string; tenantId?: string; cityCode?: string; amountPaise: number; prepMinutes: number; isFulfilled?: boolean }
  ) {
    return this.analyticsService.recordOrderFact(
      body.outletId,
      body.amountPaise,
      body.prepMinutes,
      body.tenantId,
      body.cityCode || "IN-MH-NGP",
      body.isFulfilled ?? true
    );
  }
}
