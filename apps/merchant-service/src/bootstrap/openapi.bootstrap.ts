import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function setupOpenApi(app: INestApplication): void {
  if (process.env.NODE_ENV === "production") return;
  const config = new DocumentBuilder()
    .setTitle("NukkadNow - merchant-service")
    .setDescription("Merchant Profiles, Outlets, Hours, Service Areas & Verification")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);
}

