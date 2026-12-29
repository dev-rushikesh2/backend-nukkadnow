import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { setupOpenApi } from "./bootstrap/openapi.bootstrap";
import { ValidationPipe } from "@nestjs/common";
import { StructuredLogger } from "@nukkadnow/observability";

async function bootstrap() {
  const logger = new StructuredLogger("discovery-service");
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  if (process.env.NODE_ENV !== "production") {
    setupOpenApi(app);
  }

  const port = process.env.PORT || 4004;
  await app.listen(port);
  logger.info(`discovery-service microservice running on port ${port}`);
}

bootstrap();
