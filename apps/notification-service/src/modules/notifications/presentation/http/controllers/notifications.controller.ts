import { Controller, Get, Post, Patch, Body, Query } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { NotificationService } from "../../../application/services/notification.service";
import { CreateTemplateDto, SendNotificationDto } from "../../../application/dto/notification.dto";
import { PrismaService } from "../../../infrastructure/persistence/prisma/prisma.service";
import { FcmPushAdapter } from "../../../infrastructure/external-clients/fcm-push.adapter";
import { WebPushAdapter } from "../../../infrastructure/external-clients/web-push.adapter";
import { UniqueIdentifier } from "@nukkadnow/platform-kernel";

@ApiTags("Notifications & Messaging")
@Controller("api/v1/notifications")
export class NotificationsController {
  constructor(
    private readonly notifService: NotificationService,
    private readonly prisma: PrismaService,
    private readonly fcmPush: FcmPushAdapter,
    private readonly webPush: WebPushAdapter
  ) {}

  @Get("vapid-public-key")
  @ApiOperation({ summary: "Get VAPID public key for browser/PWA WebPush subscription" })
  getVapidPublicKey() {
    return { publicKey: this.webPush.getPublicKey() };
  }

  private async dispatchPushTokens(params: {
    userId?: string;
    role?: string;
    title: string;
    body: string;
    data?: Record<string, string>;
    explicitToken?: string;
  }) {
    const tokensSet = new Set<string>();
    if (params.explicitToken) {
      tokensSet.add(params.explicitToken);
    }

    const where: any = {};
    if (params.userId) where.userId = params.userId;
    if (params.role && params.role !== "ALL") where.role = params.role.toUpperCase();

    if (params.userId || params.role) {
      const stored = await this.prisma.pushDeviceToken
        .findMany({
          where,
          orderBy: { updatedAt: "desc" },
          take: 50,
        })
        .catch(() => []);
      for (const row of stored) {
        if (row?.token) tokensSet.add(row.token);
      }
    }

    const category = String(params.data?.category || "").toUpperCase();
    const isOrderAlert = category.includes("ORDER");
    const isMerchant = (params.role || "").toUpperCase() === "MERCHANT";
    const channelId = isMerchant ? "nukkadnow_orders_high_priority" : "nukkadnow_customer_alerts";
    const sound = isOrderAlert ? "order_received" : "default";

    let sent = 0;
    let lastProvider = "FCM_NONE";
    for (const token of tokensSet) {
      if (token.startsWith("webpush:")) {
        try {
          const subscription = JSON.parse(token.slice("webpush:".length));
          const wp = await this.webPush.sendWebPush(subscription, {
            title: params.title,
            body: params.body,
            category: params.data?.category,
            actionRoute: params.data?.actionRoute || (isMerchant ? "/order-inbox" : "/orders"),
            tag: params.data?.jobId || `nk-${Date.now()}`,
            sound,
          });
          lastProvider = "WEB_PUSH_VAPID";
          if (wp.success) {
            sent++;
          } else if (wp.status === 404 || wp.status === 410) {
            await this.prisma.pushDeviceToken.delete({ where: { token } }).catch(() => {});
          }
        } catch {}
        continue;
      }

      if (token.startsWith("cap_mer_") || token.startsWith("fcm_mer_") || token.startsWith("fcm_web_")) {
        continue;
      }

      const res = await this.fcmPush
        .sendPush({
          token,
          title: params.title,
          body: params.body,
          data: params.data,
          channelId,
          sound,
        })
        .catch((err: any) => ({ success: false, provider: "FIREBASE_FCM", error: err?.message }));
      lastProvider = res?.provider || lastProvider;
      if (res?.success) {
        sent++;
      } else if (
        typeof res?.error === "string" &&
        (res.error.includes("registration-token-not-registered") || res.error.includes("invalid-registration-token"))
      ) {
        await this.prisma.pushDeviceToken.delete({ where: { token } }).catch(() => {});
      }
    }

    return { attempted: tokensSet.size, sent, provider: lastProvider };
  }

  @Post("admin/broadcast")
  @ApiOperation({ summary: "Admin: Send a platform-wide broadcast notification" })
  async adminBroadcast(@Body() body: { title?: string; message?: string; channel?: string; cityCode?: string; audience?: string }) {
    const templateCode = "ADMIN_PLATFORM_BROADCAST";
    const template = await this.prisma.notificationTemplate.upsert({
      where: { code: templateCode },
      create: {
        id: UniqueIdentifier.generateV7(),
        code: templateCode,
        channel: (body?.channel || "PUSH").toUpperCase(),
        templateBody: body?.message || "Platform Announcement",
      },
      update: {
        templateBody: body?.message || "Platform Announcement",
      },
    });

    const role =
      String(body?.audience || "").toUpperCase().includes("MERCHANT")
        ? "MERCHANT"
        : String(body?.audience || "").toUpperCase().includes("CUSTOMER")
          ? "CUSTOMER"
          : "ALL";

    const title = body?.title || "Platform Announcement";
    const message = body?.message || "";

    const job = await this.prisma.notificationJob.create({
      data: {
        id: UniqueIdentifier.generateV7(),
        recipient: body?.audience || "ALL_PLATFORM_USERS",
        role,
        title,
        message,
        channel: (body?.channel || "PUSH").toUpperCase(),
        templateId: template.id,
        cityCode: body?.cityCode || "GLOBAL",
        status: "DISPATCHED",
        sentAt: new Date(),
      },
    });

    const pushSummary = await this.dispatchPushTokens({
      role,
      title,
      body: message || title,
      data: {
        jobId: job.id,
        category: "BROADCAST",
        actionRoute: role === "MERCHANT" ? "/notifications" : "/notifications",
      },
    });

    return { success: true, data: { ...job, pushSummary } };
  }

  @Post("test-push")
  @ApiOperation({ summary: "Send a test push notification to user or merchant device" })
  async testPush(
    @Body() body: { userId?: string; role?: string; token?: string; title?: string; message?: string }
  ) {
    const role = (body?.role || "CUSTOMER").toUpperCase();
    const title = body?.title || "NukkadNow Push Test 🔔";
    const message = body?.message || "Your real-time push notifications are working!";

    const template = await this.prisma.notificationTemplate.upsert({
      where: { code: "SYSTEM_TEST_PUSH" },
      create: {
        id: UniqueIdentifier.generateV7(),
        code: "SYSTEM_TEST_PUSH",
        channel: "PUSH",
        templateBody: message,
      },
      update: {},
    });

    const job = await this.prisma.notificationJob.create({
      data: {
        id: UniqueIdentifier.generateV7(),
        recipient: body?.userId || body?.token || role,
        userId: body?.userId || null,
        role,
        title,
        message,
        channel: "PUSH",
        templateId: template.id,
        cityCode: "GLOBAL",
        status: "DISPATCHED",
        sentAt: new Date(),
      },
    });

    const pushSummary = await this.dispatchPushTokens({
      userId: body?.userId,
      role,
      explicitToken: body?.token,
      title,
      body: message,
      data: {
        jobId: job.id,
        category: "TEST_PUSH",
        actionRoute: "/notifications",
      },
    });

    return { success: true, data: { jobId: job.id, ...pushSummary } };
  }

  @Post("send-user-push")
  @ApiOperation({ summary: "Internal: Persist notification feed item and dispatch FCM push to target user/merchant" })
  async sendUserPush(
    @Body()
    body: {
      userId?: string;
      role?: string;
      title: string;
      message: string;
      category?: string;
      actionRoute?: string;
      data?: Record<string, string>;
    }
  ) {
    const role = (body?.role || "CUSTOMER").toUpperCase();
    const title = body?.title || "NukkadNow Update";
    const message = body?.message || "";

    const template = await this.prisma.notificationTemplate.upsert({
      where: { code: "ORDER_REALTIME_ALERT" },
      create: {
        id: UniqueIdentifier.generateV7(),
        code: "ORDER_REALTIME_ALERT",
        channel: "PUSH",
        templateBody: message,
      },
      update: {},
    });

    const job = await this.prisma.notificationJob.create({
      data: {
        id: UniqueIdentifier.generateV7(),
        recipient: body?.userId || role,
        userId: body?.userId || null,
        role,
        title,
        message,
        channel: "PUSH",
        templateId: template.id,
        cityCode: "GLOBAL",
        status: "DISPATCHED",
        sentAt: new Date(),
      },
    });

    const pushSummary = await this.dispatchPushTokens({
      userId: body?.userId,
      role,
      title,
      body: message,
      data: {
        jobId: job.id,
        category: body?.category || "ORDER_UPDATE",
        actionRoute: body?.actionRoute || (role === "MERCHANT" ? "/order-inbox" : "/orders"),
        ...(body?.data || {}),
      },
    });

    return { success: true, data: { jobId: job.id, ...pushSummary } };
  }

  @Get("feed")
  @ApiOperation({ summary: "Fetch notification feed for a user or merchant" })
  async getFeed(@Query("userId") userId?: string, @Query("role") role?: string, @Query("cityCode") cityCode?: string) {
    const targetRole = String(role || "CUSTOMER").toUpperCase();
    const orFilters: any[] = [
      { userId: null, role: "ALL" },
      { userId: null, role: targetRole },
    ];
    if (userId) orFilters.push({ userId });

    const jobs = await this.prisma.notificationJob.findMany({
      where: {
        OR: orFilters,
        ...(cityCode ? { cityCode: { in: ["GLOBAL", cityCode] } } : {}),
      },
      include: { template: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return jobs.map((j: any) => {
      const templateCode = String(j.template?.code || "").toUpperCase();
      const isOrderAlert = templateCode.includes("ORDER") || String(j.title || "").toLowerCase().includes("order");
      return {
        id: j.id,
        title: j.title || "NukkadNow Update",
        message: j.message || j.template?.templateBody || "",
        category: isOrderAlert ? "ORDER_INCOMING" : templateCode || "GENERAL",
        actionRoute: isOrderAlert
          ? targetRole === "MERCHANT"
            ? "/order-inbox"
            : "/orders"
          : "/notifications",
        channel: j.channel,
        cityCode: j.cityCode,
        isRead: j.isRead,
        createdAt: j.createdAt,
      };
    });
  }

  @Patch("read-all")
  @ApiOperation({ summary: "Mark notifications read for a user" })
  async markReadAll(@Body() body: { userId?: string; role?: string }) {
    if (body?.userId) {
      await this.prisma.notificationJob.updateMany({
        where: { userId: body.userId, isRead: false },
        data: { isRead: true },
      });
    }
    return { success: true };
  }

  @Post("device-tokens")
  @ApiOperation({ summary: "Register web/mobile push device token in PostgreSQL" })
  async registerDeviceToken(@Body() body: { userId: string; role?: string; token: string; platform?: string }) {
    if (!body?.token || !body?.userId) {
      return { success: true, registered: false };
    }
    await this.prisma.pushDeviceToken.upsert({
      where: { token: body.token },
      create: {
        id: UniqueIdentifier.generateV7(),
        userId: body.userId,
        role: (body.role || "CUSTOMER").toUpperCase(),
        token: body.token,
        platform: body.platform || "web",
      },
      update: {
        userId: body.userId,
        role: (body.role || "CUSTOMER").toUpperCase(),
        platform: body.platform || "web",
      },
    });
    return { success: true, registered: true };
  }

  @Post("templates")
  @ApiOperation({ summary: "Register or update notification template" })
  @ApiResponse({ status: 201, description: "Template created" })
  async createTemplate(@Body() dto: CreateTemplateDto) {
    return this.notifService.createTemplate(dto);
  }

  @Post("dispatch")
  @ApiOperation({ summary: "Dispatch multi-channel message to customer or merchant" })
  async dispatch(@Body() dto: SendNotificationDto) {
    return this.notifService.dispatchNotification(dto);
  }

  @Post("send-email-otp")
  @ApiOperation({ summary: "Internal: Send OTP email via SMTP" })
  async sendEmailOtp(@Body() body: { email: string; otp: string }) {
    return this.notifService.sendEmailOtp(body.email, body.otp);
  }
}
