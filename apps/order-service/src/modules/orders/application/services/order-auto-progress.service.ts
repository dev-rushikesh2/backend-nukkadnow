import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { StructuredLogger } from "@nukkadnow/observability";
import { PrismaService } from "../../infrastructure/persistence/prisma/prisma.service";
import { OrderOutboxRelayService } from "./order-outbox-relay.service";

export type AutoTimerTargetStatus = "READY" | "OUT_FOR_DELIVERY" | "COMPLETED";

export interface AutoTimerState {
  enabled: boolean;
  prepMinutes: number;
  startedAt: string;
  readyAt: string;
  targetFinalStatus: AutoTimerTargetStatus;
}

export function normalizeTargetFinalStatus(raw: any): AutoTimerTargetStatus {
  const s = String(raw || "READY").trim().toUpperCase().replace(/\s+/g, "_");
  if (s === "COMPLETED" || s === "DELIVERED") return "COMPLETED";
  if (s === "OUT_FOR_DELIVERY") return "OUT_FOR_DELIVERY";
  return "READY";
}

export function extractOrderAutoTimer(status: string, events: any[]): AutoTimerState | null {
  if (!Array.isArray(events) || events.length === 0) return null;
  const st = String(status || "").toUpperCase();
  if (st === "COMPLETED" || st === "CANCELLED") return null;

  let latest: AutoTimerState | null = null;
  for (const ev of events) {
    const meta: any = ev?.metadata;
    if (!meta || typeof meta !== "object") continue;

    if (meta.autoAdvance === false) {
      latest = null;
      continue;
    }

    if (meta.autoAdvance === true && meta.readyAt) {
      latest = {
        enabled: true,
        prepMinutes: Math.max(1, Number(meta.prepMinutes || 15)),
        startedAt: String(meta.startedAt || ev.occurredAt || new Date().toISOString()),
        readyAt: String(meta.readyAt),
        targetFinalStatus: normalizeTargetFinalStatus(meta.targetFinalStatus),
      };
    }
  }

  if (!latest) return null;
  // Once order reaches or passes its auto-timer target manually or automatically, clear active countdown
  if (st === latest.targetFinalStatus) return null;
  if (st === "READY" && latest.targetFinalStatus === "READY") return null;
  if (st === "OUT_FOR_DELIVERY" && latest.targetFinalStatus === "OUT_FOR_DELIVERY") return null;

  return latest;
}

@Injectable()
export class OrderAutoProgressService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new StructuredLogger("order-auto-progress");
  private readonly notificationServiceUrl =
    process.env.NOTIFICATION_SERVICE_URL ||
    (process.env.NODE_ENV === "production" ? "http://notification-service:4009" : "http://localhost:4009");

  private intervalRef: NodeJS.Timeout | null = null;
  private isSweeping = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly outboxRelay: OrderOutboxRelayService
  ) {}

  onModuleInit(): void {
    this.intervalRef = setInterval(() => {
      void this.sweepDueOrders();
    }, 5_000);
  }

  onModuleDestroy(): void {
    if (this.intervalRef) {
      clearInterval(this.intervalRef);
      this.intervalRef = null;
    }
  }

  async sweepDueOrders(): Promise<void> {
    if (this.isSweeping) return;
    this.isSweeping = true;
    try {
      const candidates = await this.prisma.order.findMany({
        where: {
          status: { in: ["CONFIRMED", "ACCEPTED", "PREPARING", "READY", "OUT_FOR_DELIVERY"] },
        },
        include: { events: { orderBy: { occurredAt: "asc" } } },
        take: 100,
      });

      for (const order of candidates) {
        await this.processOrderIfDue(order);
      }
    } catch (err: any) {
      this.logger.warn(`Auto-progress sweep skipped: ${err?.message || err}`);
    } finally {
      this.isSweeping = false;
    }
  }

  async processOrderIfDue(order: any): Promise<any> {
    if (!order) return order;
    const timer = extractOrderAutoTimer(order.status, order.events || []);
    if (!timer) return order;

    const readyMs = new Date(timer.readyAt).getTime();
    if (!Number.isFinite(readyMs) || Date.now() < readyMs) {
      return order;
    }

    const currentStatus = String(order.status || "").toUpperCase();
    const target = timer.targetFinalStatus;
    if (currentStatus === target || currentStatus === "COMPLETED" || currentStatus === "CANCELLED") {
      return order;
    }

    try {
      const progressed = await this.prisma.$transaction(async (tx) => {
        const fresh = await tx.order.findUnique({
          where: { id: order.id },
          include: { items: true, events: { orderBy: { occurredAt: "asc" } } },
        });
        if (!fresh) return order;

        const latestTimer = extractOrderAutoTimer(fresh.status, fresh.events || []);
        if (!latestTimer || Date.now() < new Date(latestTimer.readyAt).getTime()) {
          return fresh;
        }

        let cur = fresh.status;
        const eventsToCreate: Array<{ eventType: string; fromStatus: string; toStatus: string; metadata: any }> = [];

        if (cur === "CONFIRMED" || cur === "ACCEPTED") {
          eventsToCreate.push({
            eventType: "AUTO_TIMER_PROGRESSED",
            fromStatus: cur,
            toStatus: "PREPARING",
            metadata: {
              autoAdvance: true,
              completedBy: "AUTO_TIMER",
              prepMinutes: latestTimer.prepMinutes,
              startedAt: latestTimer.startedAt,
              readyAt: latestTimer.readyAt,
            },
          });
          cur = "PREPARING";
        }

        if (cur === "PREPARING") {
          eventsToCreate.push({
            eventType: "AUTO_TIMER_PROGRESSED",
            fromStatus: cur,
            toStatus: "READY",
            metadata: {
              autoAdvance: target !== "READY",
              completedBy: "AUTO_TIMER",
              prepMinutes: latestTimer.prepMinutes,
              startedAt: latestTimer.startedAt,
              readyAt: latestTimer.readyAt,
              targetFinalStatus: target,
            },
          });
          cur = "READY";
        }

        if (target === "OUT_FOR_DELIVERY" && cur === "READY") {
          eventsToCreate.push({
            eventType: "AUTO_TIMER_PROGRESSED",
            fromStatus: cur,
            toStatus: "OUT_FOR_DELIVERY",
            metadata: {
              autoAdvance: false,
              completedBy: "AUTO_TIMER",
              prepMinutes: latestTimer.prepMinutes,
              startedAt: latestTimer.startedAt,
              readyAt: latestTimer.readyAt,
              targetFinalStatus: target,
            },
          });
          cur = "OUT_FOR_DELIVERY";
        }

        if (target === "COMPLETED" && (cur === "READY" || cur === "OUT_FOR_DELIVERY")) {
          if (cur === "READY" && fresh.fulfillmentType !== "STORE_PICKUP" && fresh.fulfillmentType !== "WALK_IN") {
            eventsToCreate.push({
              eventType: "AUTO_TIMER_PROGRESSED",
              fromStatus: "READY",
              toStatus: "OUT_FOR_DELIVERY",
              metadata: { completedBy: "AUTO_TIMER", targetFinalStatus: target },
            });
            cur = "OUT_FOR_DELIVERY";
          }
          eventsToCreate.push({
            eventType: "AUTO_TIMER_PROGRESSED",
            fromStatus: cur,
            toStatus: "COMPLETED",
            metadata: {
              autoAdvance: false,
              completedBy: "AUTO_TIMER",
              prepMinutes: latestTimer.prepMinutes,
              startedAt: latestTimer.startedAt,
              readyAt: latestTimer.readyAt,
              targetFinalStatus: target,
            },
          });
          cur = "COMPLETED";
        }

        if (cur === fresh.status && eventsToCreate.length === 0) {
          return fresh;
        }

        const updated = await tx.order.update({
          where: { id: fresh.id },
          data: {
            status: cur,
            events: {
              create: eventsToCreate,
            },
          },
          include: { items: true, events: { orderBy: { occurredAt: "asc" } } },
        });

        if (cur === "COMPLETED") {
          await tx.transactionalOutbox.create({
            data: {
              aggregateType: "ORDER",
              aggregateId: fresh.id,
              eventType: "ORDER_COMPLETED",
              payload: JSON.stringify({
                orderId: fresh.id,
                orderNumber: fresh.orderNumber,
                tenantId: fresh.tenantId,
                outletId: fresh.outletId,
                cityCode: fresh.cityCode,
                totalAmountPaise: fresh.totalAmountPaise,
                prepMinutes: latestTimer.prepMinutes,
              }),
              status: "PENDING",
            },
          });
        }

        return updated;
      });

      if (progressed?.status === "COMPLETED") {
        void this.outboxRelay.flushPending();
      }

      if (progressed?.customerId && progressed.status !== order.status) {
        this.notifyCustomerStatus(progressed);
      }

      return progressed;
    } catch (err: any) {
      this.logger.warn(`Failed auto-progress for order ${order.id}: ${err?.message || err}`);
      return order;
    }
  }

  private notifyCustomerStatus(order: any): void {
    const orderNum = order.orderNumber || String(order.id).slice(-6);
    const st = String(order.status || "").toUpperCase();
    const title =
      st === "COMPLETED"
        ? `Order #${orderNum} Completed!`
        : st === "OUT_FOR_DELIVERY"
          ? `Order #${orderNum} Out for Delivery!`
          : `Order #${orderNum} Ready!`;
    const message =
      st === "COMPLETED"
        ? "Your order is complete. Thank you for shopping with NukkadNow!"
        : st === "OUT_FOR_DELIVERY"
          ? "Your order is on the way to your address."
          : "Your order is packed and ready for pickup or dispatch.";

    fetch(`${this.notificationServiceUrl}/api/v1/notifications/send-user-push`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: String(order.customerId),
        role: "CUSTOMER",
        category: st === "READY" ? "ORDER_READY" : "ORDER_UPDATE",
        title,
        message,
        actionRoute: `/orders/${order.id}`,
      }),
    }).catch(() => {});
  }
}
