import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  NotFoundException,
  OnModuleInit,
  Logger,
} from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { Type } from "class-transformer";
import { PrismaService } from "../../../infrastructure/persistence/prisma/prisma.service";
import { UniqueIdentifier } from "@nukkadnow/platform-kernel";

export class CreateMarketplaceCategoryDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  code?: string;

  @IsString()
  @IsOptional()
  emoji?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  bgColor?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  commissionPct?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  gstSlabPct?: number;

  @IsBoolean()
  @IsOptional()
  showOnHome?: boolean;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  displayOrder?: number;

  @IsString()
  @IsOptional()
  status?: string;
}

export class UpdateMarketplaceCategoryDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  code?: string;

  @IsString()
  @IsOptional()
  emoji?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string | null;

  @IsString()
  @IsOptional()
  bgColor?: string;

  @IsString()
  @IsOptional()
  description?: string | null;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  commissionPct?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  gstSlabPct?: number;

  @IsBoolean()
  @IsOptional()
  showOnHome?: boolean;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  displayOrder?: number;

  @IsString()
  @IsOptional()
  status?: string;
}

export class UpdateCategoryCommissionDto {
  @Type(() => Number)
  @IsNumber()
  commissionPct!: number;

  @Type(() => Number)
  @IsNumber()
  gstSlabPct!: number;
}

export class UpdateCategoryStatusDto {
  @IsString()
  @IsNotEmpty()
  status!: string;
}

const DEFAULT_CATEGORIES = [
  { name: "Grocery & Daily Needs", code: "CAT_GROCERY_DAILY_NEEDS", emoji: "🏪", bgColor: "#EDE9FE", commissionPct: 5, gstSlabPct: 5, showOnHome: true, description: "Daily staples, grains, oil, spices & kirana" },
  { name: "Fruits & Vegetables", code: "CAT_FRUITS_VEGETABLES", emoji: "🥬", bgColor: "#DCFCE7", commissionPct: 4, gstSlabPct: 0, showOnHome: true, description: "Farm-fresh seasonal produce, leafy greens & fruits" },
  { name: "Dairy, Bread & Bakery", code: "CAT_DAIRY_BAKERY", emoji: "🥛", bgColor: "#E0F2FE", commissionPct: 5, gstSlabPct: 5, showOnHome: true, description: "Milk, paneer, curd, fresh bread & cakes" },
  { name: "Snacks & Drinks", code: "CAT_SNACKS_DRINKS", emoji: "🥨", bgColor: "#FFEDD5", commissionPct: 7, gstSlabPct: 12, showOnHome: true, description: "Tea time snacks, namkeen, biscuits & beverages" },
  { name: "Tea Time & Breakfast", code: "CAT_TEA_BREAKFAST", emoji: "☕", bgColor: "#FFF7ED", commissionPct: 6, gstSlabPct: 5, showOnHome: true, description: "Chai, coffee, poha, bread & morning essentials" },
  { name: "Personal Care & Hygiene", code: "CAT_PERSONAL_CARE", emoji: "🧴", bgColor: "#FCE7F3", commissionPct: 8, gstSlabPct: 18, showOnHome: true, description: "Bath, skin, grooming & hygiene products" },
  { name: "Gharghuti & Homemade", code: "CAT_GHARGHUTI_HOMEMADE", emoji: "🏡", bgColor: "#F5F3FF", commissionPct: 5, gstSlabPct: 5, showOnHome: true, description: "Pickles, masalas, tiffin meals & local home businesses" },
  { name: "Home & Cleaning", code: "CAT_HOME_CLEANING", emoji: "🧹", bgColor: "#ECFEFF", commissionPct: 6, gstSlabPct: 18, showOnHome: true, description: "Detergents, cleaners & household supplies" },
  { name: "Health & Pharmacy", code: "CAT_HEALTH_PHARMACY", emoji: "💊", bgColor: "#ECFDF5", commissionPct: 5, gstSlabPct: 12, showOnHome: false, description: "Wellness, first aid & local medical stores" },
  { name: "Books & Stationery", code: "CAT_BOOKS_STATIONERY", emoji: "📚", bgColor: "#EEF2FF", commissionPct: 7, gstSlabPct: 12, showOnHome: false, description: "Notebooks, school supplies & office stationery" },
];

@ApiTags("Marketplace Categories")
@Controller("api/v1/categories")
export class MarketplaceCategoriesController implements OnModuleInit {
  private readonly logger = new Logger(MarketplaceCategoriesController.name);
  private schemaEnsured = false;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureSchema();
      await this.ensureDefaultCategories();
    } catch (err: any) {
      this.logger.warn(`Deferred marketplace_categories init: ${err?.message || err}`);
    }
  }

  private async ensureSchema(): Promise<void> {
    if (this.schemaEnsured) return;
    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "marketplace_categories" (
        "id" TEXT NOT NULL,
        "name" TEXT NOT NULL,
        "code" TEXT NOT NULL,
        "emoji" TEXT NOT NULL DEFAULT '📦',
        "imageUrl" TEXT,
        "bgColor" TEXT NOT NULL DEFAULT '#F3E8FF',
        "description" TEXT,
        "commissionPct" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
        "gstSlabPct" DOUBLE PRECISION NOT NULL DEFAULT 5.0,
        "showOnHome" BOOLEAN NOT NULL DEFAULT true,
        "displayOrder" INTEGER NOT NULL DEFAULT 1,
        "status" TEXT NOT NULL DEFAULT 'ACTIVE',
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "marketplace_categories_pkey" PRIMARY KEY ("id")
      );
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_categories_name_key" ON "marketplace_categories"("name");
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS "marketplace_categories_code_key" ON "marketplace_categories"("code");
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "marketplace_categories_status_displayOrder_idx" ON "marketplace_categories"("status", "displayOrder");
    `);
    this.schemaEnsured = true;
  }

  private async ensureDefaultCategories(): Promise<void> {
    await this.ensureSchema();
    const count = await this.prisma.marketplaceCategory.count();
    if (count > 0) return;

    await this.prisma.marketplaceCategory.createMany({
      data: DEFAULT_CATEGORIES.map((c, idx) => ({
        id: UniqueIdentifier.generateV7(),
        name: c.name,
        code: c.code,
        emoji: c.emoji,
        bgColor: c.bgColor,
        description: c.description,
        commissionPct: c.commissionPct,
        gstSlabPct: c.gstSlabPct,
        showOnHome: c.showOnHome,
        displayOrder: idx + 1,
        status: "ACTIVE",
      })),
    });
  }

  @Get("public")
  @ApiOperation({ summary: "Public: List active Admin-managed categories for Customer App" })
  async listPublic(@Query("homeOnly") homeOnly?: string) {
    await this.ensureDefaultCategories();
    const items = await this.prisma.marketplaceCategory.findMany({
      where: {
        status: "ACTIVE",
        ...(homeOnly === "true" ? { showOnHome: true } : {}),
      },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    });

    return {
      success: true,
      data: items.map((c) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        icon: c.emoji,
        emoji: c.emoji,
        imageUrl: c.imageUrl,
        color: c.bgColor,
        bgColor: c.bgColor,
        description: c.description,
        showOnHome: c.showOnHome,
        displayOrder: c.displayOrder,
      })),
    };
  }

  @Get()
  @ApiOperation({ summary: "Admin: List categories with search & status filters" })
  async listAdmin(
    @Query("search") search?: string,
    @Query("status") status?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    await this.ensureDefaultCategories();
    const pageNum = Math.max(1, parseInt(page || "1", 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit || "50", 10) || 50));

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status.toUpperCase();
    }
    if (search && search.trim()) {
      where.OR = [
        { name: { contains: search.trim(), mode: "insensitive" } },
        { code: { contains: search.trim(), mode: "insensitive" } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.marketplaceCategory.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
      this.prisma.marketplaceCategory.count({ where }),
    ]);

    return {
      success: true,
      data: {
        items,
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    };
  }

  @Get(":id")
  @ApiOperation({ summary: "Admin: Get single category details" })
  async getById(@Param("id") id: string) {
    await this.ensureDefaultCategories();
    const found = await this.prisma.marketplaceCategory.findUnique({ where: { id } });
    if (!found) throw new NotFoundException(`Category '${id}' not found`);
    return { success: true, data: found };
  }

  @Post()
  @ApiOperation({ summary: "Admin: Create a new marketplace category" })
  async create(@Body() dto: CreateMarketplaceCategoryDto) {
    await this.ensureDefaultCategories();
    const maxOrder = await this.prisma.marketplaceCategory.aggregate({ _max: { displayOrder: true } });
    const generatedCode =
      dto.code?.trim() ||
      `CAT_${dto.name.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^_|_$/g, "")}`;

    const created = await this.prisma.marketplaceCategory.create({
      data: {
        id: UniqueIdentifier.generateV7(),
        name: dto.name.trim(),
        code: generatedCode,
        emoji: dto.emoji?.trim() || "📦",
        imageUrl: dto.imageUrl?.trim() || null,
        bgColor: dto.bgColor?.trim() || "#F3E8FF",
        description: dto.description?.trim() || null,
        commissionPct: dto.commissionPct ?? 5.0,
        gstSlabPct: dto.gstSlabPct ?? 5.0,
        showOnHome: dto.showOnHome ?? true,
        displayOrder: dto.displayOrder ?? (maxOrder._max.displayOrder ?? 0) + 1,
        status: (dto.status || "ACTIVE").toUpperCase(),
      },
    });
    return { success: true, data: created };
  }

  @Put(":id")
  @ApiOperation({ summary: "Admin: Update a marketplace category" })
  async update(@Param("id") id: string, @Body() dto: UpdateMarketplaceCategoryDto) {
    await this.ensureSchema();
    const existing = await this.prisma.marketplaceCategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Category '${id}' not found`);

    const updated = await this.prisma.marketplaceCategory.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        ...(dto.code !== undefined && { code: dto.code.trim() }),
        ...(dto.emoji !== undefined && { emoji: dto.emoji.trim() || "📦" }),
        ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl?.trim() || null }),
        ...(dto.bgColor !== undefined && { bgColor: dto.bgColor.trim() }),
        ...(dto.description !== undefined && { description: dto.description?.trim() || null }),
        ...(dto.commissionPct !== undefined && { commissionPct: dto.commissionPct }),
        ...(dto.gstSlabPct !== undefined && { gstSlabPct: dto.gstSlabPct }),
        ...(dto.showOnHome !== undefined && { showOnHome: dto.showOnHome }),
        ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
        ...(dto.status !== undefined && { status: dto.status.toUpperCase() }),
      },
    });
    return { success: true, data: updated };
  }

  @Patch(":id/commission")
  @ApiOperation({ summary: "Admin: Update category commission and GST slab" })
  async updateCommission(@Param("id") id: string, @Body() dto: UpdateCategoryCommissionDto) {
    await this.ensureSchema();
    const existing = await this.prisma.marketplaceCategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Category '${id}' not found`);

    const updated = await this.prisma.marketplaceCategory.update({
      where: { id },
      data: {
        commissionPct: dto.commissionPct,
        gstSlabPct: dto.gstSlabPct,
      },
    });
    return { success: true, data: updated };
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Admin: Update category lifecycle status" })
  async updateStatus(@Param("id") id: string, @Body() dto: UpdateCategoryStatusDto) {
    await this.ensureSchema();
    const existing = await this.prisma.marketplaceCategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Category '${id}' not found`);

    const updated = await this.prisma.marketplaceCategory.update({
      where: { id },
      data: { status: dto.status.toUpperCase() },
    });
    return { success: true, data: updated };
  }

  @Delete(":id")
  @ApiOperation({ summary: "Admin: Delete a marketplace category" })
  async remove(@Param("id") id: string) {
    await this.ensureSchema();
    const existing = await this.prisma.marketplaceCategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Category '${id}' not found`);
    await this.prisma.marketplaceCategory.delete({ where: { id } });
    return { success: true, data: { deleted: true, id } };
  }
}
