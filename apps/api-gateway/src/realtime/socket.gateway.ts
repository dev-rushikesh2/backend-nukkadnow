import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { StructuredLogger } from "@nukkadnow/observability";

@WebSocketGateway({ cors: { origin: "*" } })
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private logger = new StructuredLogger("realtime-gateway");

  handleConnection(client: Socket) {
    this.logger.info(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.info(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage("join_outlet_room")
  handleJoinOutletRoom(client: Socket, outletId: string) {
    const clean = String(outletId || "").trim();
    if (clean) client.join(`outlet:${clean}`);
    return { event: "joined", room: `outlet:${clean}` };
  }

  @SubscribeMessage("join_tenant_room")
  handleJoinTenantRoom(client: Socket, tenantId: string) {
    const clean = String(tenantId || "").trim();
    if (clean) client.join(`tenant:${clean}`);
    return { event: "joined", room: `tenant:${clean}` };
  }

  @SubscribeMessage("join_order_room")
  handleJoinOrderRoom(client: Socket, orderId: string) {
    const clean = String(orderId || "").trim();
    if (clean) client.join(`order:${clean}`);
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
