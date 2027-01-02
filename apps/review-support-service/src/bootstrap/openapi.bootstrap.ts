import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function setupOpenApi(app: INestApplication): void {
  if (process.env.NODE_ENV === "production") return;
  const config = new DocumentBuilder()
    .setTitle("NukkadNow - review-support-service")
    .setDescription("Customer Ratings, Reviews, Disputes & Helpdesk Tickets")
    .setVersion("1.0.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);
}

