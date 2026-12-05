import { Global, Module } from "@nestjs/common";
import { RealtimeGateway } from "./socket.gateway";

@Global()
@Module({
  providers: [RealtimeGateway],
  exports: [RealtimeGateway],
})
export class RealtimeModule {}
