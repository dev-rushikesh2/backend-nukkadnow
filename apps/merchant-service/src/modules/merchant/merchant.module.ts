import { Module } from "@nestjs/common";
import { MerchantController } from "./presentation/http/controllers/merchant.controller";
import { PartnerRegistrationController } from "./presentation/http/controllers/partner-registration.controller";
import { AdminMerchantController } from "./presentation/http/controllers/admin-merchant.controller";
import { MarketingBannerController } from "./presentation/http/controllers/marketing-banner.controller";
import { HomeSectionsController } from "./presentation/http/controllers/home-sections.controller";
import { MarketplaceCategoriesController } from "./presentation/http/controllers/marketplace-categories.controller";
import { MerchantStorageController } from "./presentation/http/controllers/merchant-storage.controller";
import { MerchantService } from "./application/services/merchant.service";
import { PartnerRegistrationService } from "./application/services/partner-registration.service";
import { AuditLogService } from "./application/services/audit-log.service";
import { MerchantRepositoryPort, OutletRepositoryPort } from "./domain/repositories/merchant.repository.port";
import { PartnerRegistrationRepositoryPort } from "./domain/repositories/partner-registration.repository.port";
import { PrismaMerchantRepository } from "./infrastructure/persistence/repositories/prisma-merchant.repository";
import { PrismaOutletRepository } from "./infrastructure/persistence/repositories/prisma-outlet.repository";
import { PrismaPartnerRegistrationRepository } from "./infrastructure/persistence/repositories/prisma-partner-registration.repository";
import { PrismaService } from "./infrastructure/persistence/prisma/prisma.service";
import { MerchantDocumentStorageService } from "./infrastructure/storage/merchant-document-storage.service";

@Module({
  controllers: [
    AdminMerchantController,
    MarketingBannerController,
    HomeSectionsController,
    MarketplaceCategoriesController,
    MerchantStorageController,
    PartnerRegistrationController,
    MerchantController,
  ],
  providers: [
    PrismaService,
    MerchantService,
    PartnerRegistrationService,
    MerchantDocumentStorageService,
    AuditLogService,
    {
      provide: MerchantRepositoryPort,
      useClass: PrismaMerchantRepository,
    },
    {
      provide: OutletRepositoryPort,
      useClass: PrismaOutletRepository,
    },
    {
      provide: PartnerRegistrationRepositoryPort,
      useClass: PrismaPartnerRegistrationRepository,
    },
  ],
  exports: [MerchantService, PartnerRegistrationService, AuditLogService, PrismaService],
})
export class MerchantModule {}
