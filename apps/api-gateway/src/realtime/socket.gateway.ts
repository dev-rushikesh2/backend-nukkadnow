import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { StructuredLogger } from "@nukkadnow/observability";

import * as jwt from "jsonwebtoken";

const WS_ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : [
      "https://admin.nukkadnow.rushi.cloud",
      "https://partner.nukkadnow.rushi.cloud",
      "https://user.nukkadnow.rushi.cloud",
      "https://merchant.nukkadnow.rushi.cloud",
      "https://nukkadnow.rushi.cloud",
      "https://admin.nukkadnow.logixspire.tech",
      "https://partner.nukkadnow.logixspire.tech",
      "https://user.nukkadnow.logixspire.tech",
      "https://merchant.nukkadnow.logixspire.tech",
      "https://nukkadnow.logixspire.tech",
      "http://localhost:4200",
      "http://localhost:4201",
      "http://localhost:4202",
      "capacitor://localhost",
      "https://localhost",
      "http://localhost",
    ];

@WebSocketGateway({
  cors: {
    origin: (origin, callback) => {
      const isNonProd = process.env.NODE_ENV !== "production";
      const isLocal =
        typeof origin === "string" &&
        /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
      if (!origin || WS_ALLOWED_ORIGINS.includes(origin) || (isNonProd && isLocal)) {
        callback(null, true);
      } else {
        callback(new Error(`WebSocket origin ${origin} rejected`));
      }
    },
    credentials: true,
  },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private logger = new StructuredLogger("realtime-gateway");

  handleConnection(client: Socket) {
    const authHeader = client.handshake.headers?.authorization;
    const rawToken =
      (client.handshake.auth as any)?.token ||
      (typeof authHeader === "string" && authHeader.startsWith("Bearer ")
        ? authHeader.substring(7)
        : undefined);

    if (rawToken && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(rawToken, process.env.JWT_SECRET, {
          issuer: process.env.JWT_ISSUER,
          audience: process.env.JWT_AUDIENCE,
        });
        client.data.user = decoded;
        this.logger.info(`Authenticated WS client connected: ${client.id}`);
        return;
      } catch {
        this.logger.warn(`WS client rejected — invalid JWT: ${client.id}`);
        client.disconnect(true);
        return;
      }
    }

    this.logger.warn(`WS client rejected — missing auth token: ${client.id}`);
    client.disconnect(true);
  }

  handleDisconnect(client: Socket) {
    this.logger.info(`Client disconnected: ${client.id}`);
  }

  private hasAdminRole(user: any): boolean {
    const ADMIN_SET = new Set([
      "ROOT_ADMIN",
      "SUPER_ADMIN",
      "PLATFORM_ADMIN",
      "CITY_OPERATIONS_MANAGER",
      "VERIFICATION_STAFF",
      "SUPPORT_STAFF",
      "FINANCE_AUDITOR",
    ]);
    const roles = Array.isArray(user?.roles) ? user.roles : user?.roles ? [user.roles] : [];
    return roles.some((r: string) => ADMIN_SET.has(String(r || "").toUpperCase()));
  }

  @SubscribeMessage("join_outlet_room")
  handleJoinOutletRoom(client: Socket, outletId: string) {
    const user = client.data?.user;
    const clean = String(outletId || "").trim();
    if (!user || !clean) return { event: "error", message: "Unauthorized" };
    if (!this.hasAdminRole(user) && user.outletId !== clean && !user.tenantId) {
      return { event: "error", message: "Forbidden" };
    }
    client.join(`outlet:${clean}`);
    return { event: "joined", room: `outlet:${clean}` };
  }

  @SubscribeMessage("join_tenant_room")
  handleJoinTenantRoom(client: Socket, tenantId: string) {
    const user = client.data?.user;
    const clean = String(tenantId || "").trim();
    if (!user || !clean) return { event: "error", message: "Unauthorized" };
    if (!this.hasAdminRole(user) && user.tenantId !== clean) {
      return { event: "error", message: "Forbidden" };
    }
    client.join(`tenant:${clean}`);
    return { event: "joined", room: `tenant:${clean}` };
  }

  @SubscribeMessage("join_order_room")
  handleJoinOrderRoom(client: Socket, orderId: string) {
    const user = client.data?.user;
    const clean = String(orderId || "").trim();
    if (!user || !clean) return { event: "error", message: "Unauthorized" };
    client.join(`order:${clean}`);
    return { event: "joined", room: `order:${clean}` };
  }

  emitOrderCreated(order: {
    id?: string;
    orderNumber?: string;
    tenantId?: string;
    outletId?: string;
    status?: string;
    totalAmount?: number;
    customerName?: string;
  }) {
    if (!this.server) return;
    const payload = { type: "order.created", data: order };
    if (order?.outletId) {
      this.server.to(`outlet:${order.outletId}`).emit("order.created", payload);
    }
    if (order?.tenantId) {
      this.server.to(`tenant:${order.tenantId}`).emit("order.created", payload);
    }
  }

  emitOrderStatusUpdated(order: {
    id?: string;
    orderNumber?: string;
    tenantId?: string;
    outletId?: string;
    status?: string;
  }) {
    if (!this.server) return;
    const payload = { type: "order.status.updated", data: order };
    if (order?.outletId) {
      this.server.to(`outlet:${order.outletId}`).emit("order.status.updated", payload);
    }
    if (order?.tenantId) {
      this.server.to(`tenant:${order.tenantId}`).emit("order.status.updated", payload);
    }
    if (order?.id) {
      this.server.to(`order:${order.id}`).emit("order.status.updated", payload);
    }
    if (order?.orderNumber) {
      this.server.to(`order:${order.orderNumber}`).emit("order.status.updated", payload);
    }
  }
}
