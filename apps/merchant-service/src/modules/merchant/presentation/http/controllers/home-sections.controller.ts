import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  NotFoundException,
  OnModuleInit,
  Logger,
} from "@nestjs/common";
import { ApiTags, ApiOperation } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Type } from "class-transformer";
import { PrismaService } from "../../../infrastructure/persistence/prisma/prisma.service";
import { UniqueIdentifier } from "@nukkadnow/platform-kernel";

export class CreateHomeSectionDto {
  @IsString()
  @IsOptional()
  key?: string;

  @IsString()
  @IsOptional()
  layoutType?: string; // ICON_GRID | GHARGHUTI_GRID | PHOTO_GRID | CTA_BANNER

  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsOptional()
  subtitle?: string;

  @IsString()
  @IsOptional()
  viewAllLabel?: string;

  @IsString()
  @IsOptional()
  viewAllRoute?: string;

  @IsString()
  @IsOptional()
  viewAllQuery?: string;

  @IsString()
  @IsOptional()
  ctaQuery?: string;

  @IsString()
  @IsOptional()
  accentColor?: string;

  @IsString()
  @IsOptional()
  badgeIcon?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  displayOrder?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateHomeSectionDto {
  @IsString()
  @IsOptional()
  key?: string;

  @IsString()
  @IsOptional()
  layoutType?: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  subtitle?: string | null;

  @IsString()
  @IsOptional()
  viewAllLabel?: string | null;

  @IsString()
  @IsOptional()
  viewAllRoute?: string | null;

  @IsString()
  @IsOptional()
  viewAllQuery?: string | null;

  @IsString()
  @IsOptional()
  ctaQuery?: string | null;

  @IsString()
  @IsOptional()
  accentColor?: string;

  @IsString()
  @IsOptional()
  badgeIcon?: string | null;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  displayOrder?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class CreateHomeSectionItemDto {
  @IsString()
  @IsNotEmpty()
  label!: string;

  @IsString()
  @IsNotEmpty()
  query!: string;

  @IsString()
  @IsOptional()
  bgColor?: string;

  @IsString()
  @IsOptional()
  visualType?: string; // daily | category | image

  @IsString()
  @IsOptional()
  visualKey?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  displayOrder?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdateHomeSectionItemDto {
  @IsString()
  @IsOptional()
  label?: string;

  @IsString()
  @IsOptional()
  query?: string;

  @IsString()
  @IsOptional()
  bgColor?: string;

  @IsString()
  @IsOptional()
  visualType?: string;

  @IsString()
  @IsOptional()
  visualKey?: string | null;

  @IsString()
  @IsOptional()
  imageUrl?: string | null;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  displayOrder?: number;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

interface SeedItem {
  label: string;
  query: string;
  bgColor: string;
  visualType: string;
  visualKey?: string;
  imageUrl?: string;
}

interface SeedSection {
  key: string;
  layoutType: string;
  title: string;
  subtitle?: string;
  viewAllLabel?: string;
  viewAllRoute?: string;
  viewAllQuery?: string;
  ctaQuery?: string;
  accentColor: string;
  badgeIcon?: string;
  displayOrder: number;
  items: SeedItem[];
}

const DEFAULT_HOME_SECTIONS: SeedSection[] = [
  {
    key: "daily-needs",
    layoutType: "ICON_GRID",
    title: "What do you need today?",
    subtitle: "Find nearby shops for your daily needs",
    accentColor: "#6D28D9",
    badgeIcon: "star",
    displayOrder: 1,
    items: [
      { label: "Breakfast / Morning Nasta", query: "breakfast poha bread", bgColor: "#FDF2F8", visualType: "daily", visualKey: "breakfast" },
      { label: "Lunch & Dinner", query: "lunch dinner rice dal atta spice thali", bgColor: "#ECFDF5", visualType: "daily", visualKey: "lunch" },
      { label: "Tea & Snacks", query: "tea snacks namkeen biscuits", bgColor: "#FFF7ED", visualType: "daily", visualKey: "tea" },
      { label: "Grocery & Kitchen", query: "grocery", bgColor: "#FDF2F8", visualType: "category", visualKey: "Grocery basket" },
      { label: "Dairy & Bakery", query: "dairy bakery", bgColor: "#FFF7ED", visualType: "category", visualKey: "Dairy & milk" },
      { label: "Fruits & Vegetables", query: "fruits vegetables", bgColor: "#ECFDF5", visualType: "category", visualKey: "Vegetables & Fruits" },
      { label: "Home Essentials", query: "cleaning detergent", bgColor: "#FFF7ED", visualType: "daily", visualKey: "home_essentials" },
      { label: "Personal Care", query: "personal care", bgColor: "#FDF2F8", visualType: "category", visualKey: "Personal Care" },
      { label: "Baby & Kids", query: "baby", bgColor: "#FFF7ED", visualType: "daily", visualKey: "baby" },
      { label: "School & Stationery", query: "stationery", bgColor: "#F5F3FF", visualType: "daily", visualKey: "stationery" },
      { label: "Men's Care", query: "mens care", bgColor: "#EFF6FF", visualType: "daily", visualKey: "mens" },
      { label: "Women's Care", query: "womens care", bgColor: "#FDF2F8", visualType: "daily", visualKey: "womens" },
      { label: "Senior Care", query: "senior care", bgColor: "#F7FEE7", visualType: "daily", visualKey: "senior" },
      { label: "Health & Wellness", query: "pharmacy health", bgColor: "#ECFDF5", visualType: "daily", visualKey: "health" },
      { label: "Pooja & Festival", query: "pooja", bgColor: "#FFF7ED", visualType: "daily", visualKey: "pooja" },
    ],
  },
  {
    key: "gharghuti-businesses",
    layoutType: "GHARGHUTI_GRID",
    title: "Gharghuti Businesses",
    subtitle: "Discover homemade products and talented local home entrepreneurs.",
    viewAllLabel: "View All",
    viewAllRoute: "/discovery",
    viewAllQuery: "home business",
    accentColor: "#5B21B6",
    badgeIcon: "home",
    displayOrder: 2,
    items: [
      { label: "Homemade Food", query: "homemade food snacks", bgColor: "#F5F3FF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=300&q=80" },
      { label: "Pickles & Masalas", query: "pickle masala achar", bgColor: "#FFF7ED", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1519147683487-66e0c2d0b5a0?auto=format&fit=crop&w=300&q=80" },
      { label: "Home Bakery", query: "home bakery cake", bgColor: "#FDF2F8", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80" },
      { label: "Tailoring & Boutique", query: "tailoring boutique", bgColor: "#F5F3FF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1771098206658-4bf2557e3699?auto=format&fit=crop&w=300&q=80" },
      { label: "Handmade Jewellery", query: "handmade jewellery", bgColor: "#FFF7ED", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=300&q=80" },
      { label: "Handmade Gifts", query: "handmade gifts candles", bgColor: "#FDF2F8", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=300&q=80" },
      { label: "Tiffin & Meals", query: "tiffin meals thali", bgColor: "#F5F3FF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=300&q=80" },
      { label: "Plants & Nursery", query: "plants nursery", bgColor: "#FDF2F8", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=300&q=80" },
      { label: "Home Tuition", query: "home tuition classes", bgColor: "#F5F3FF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=300&q=80" },
      { label: "Festival Specials", query: "festival diwali pooja", bgColor: "#FDF2F8", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1572798089532-487718bc9d26?auto=format&fit=crop&w=300&q=80" },
    ],
  },
  {
    key: "more-local-services",
    layoutType: "PHOTO_GRID",
    title: "More Local Needs & Services",
    viewAllLabel: "View All",
    viewAllRoute: "/categories",
    accentColor: "#6D28D9",
    badgeIcon: "grid",
    displayOrder: 3,
    items: [
      { label: "Clothing & Footwear", query: "clothing footwear", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1706547326701-c77d061e1bbd?auto=format&fit=crop&w=400&q=80" },
      { label: "Electronics & Mobile Accessories", query: "electronics mobile", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1658321467060-bb15ad3d1fd3?auto=format&fit=crop&w=400&q=80" },
      { label: "Home & Cleaning", query: "home cleaning", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1740325952758-eff797651e2d?auto=format&fit=crop&w=400&q=80" },
      { label: "Kitchenware & Hardware", query: "kitchenware hardware", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1716757025967-5548360464b4?auto=format&fit=crop&w=400&q=80" },
      { label: "Beauty & Grooming", query: "beauty grooming", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1782034493928-d8410275cfcd?auto=format&fit=crop&w=400&q=80" },
      { label: "Repair & Maintenance", query: "repair hardware", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1780385187605-7324343d3f76?auto=format&fit=crop&w=400&q=80" },
      { label: "Laundry & Dry Cleaning", query: "laundry dry cleaning", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1541883115841-18e1015eef8e?auto=format&fit=crop&w=400&q=80" },
      { label: "Sports & Hobbies", query: "sports hobbies", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=400&q=80" },
      { label: "Gifts & Celebrations", query: "gifts celebration", bgColor: "#FFFFFF", visualType: "image", imageUrl: "https://images.unsplash.com/photo-1778686568681-699398da3b65?auto=format&fit=crop&w=400&q=80" },
    ],
  },
  {
    key: "discover-services-banner",
    layoutType: "CTA_BANNER",
    title: "Discover Local Services",
    subtitle: "Plumber, Electrician, Carpenter & more",
    ctaQuery: "plumber electrician carpenter service",
    accentColor: "#6D28D9",
    badgeIcon: "support",
    displayOrder: 4,
    items: [],
  },
];

@ApiTags("Home Sections & Tiles")
@Controller("api/v1/home-sections")
export class HomeSectionsController implements OnModuleInit {
  private readonly logger = new Logger(HomeSectionsController.name);
  private schemaEnsured = false;
  private defaultsReconciled = false;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureSchema();
      await this.seedMissingDefaults();
    } catch (err: any) {
      this.logger.warn(`Deferred home_sections init: ${err?.message || err}`);
    }
  }

  private async ensureSchema(): Promise<void> {
    if (this.schemaEnsured) return;
    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "home_sections" (
        "id" TEXT NOT NULL,
        "key" TEXT NOT NULL,
        "layoutType" TEXT NOT NULL DEFAULT 'ICON_GRID',
        "title" TEXT NOT NULL,
        "subtitle" TEXT,
        "viewAllLabel" TEXT,
        "viewAllRoute" TEXT,
        "viewAllQuery" TEXT,
        "ctaQuery" TEXT,
        "accentColor" TEXT NOT NULL DEFAULT '#6D28D9',
        "badgeIcon" TEXT,
        "displayOrder" INTEGER NOT NULL DEFAULT 1,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "home_sections_pkey" PRIMARY KEY ("id")
      );
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS "home_sections_key_key" ON "home_sections"("key");
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "home_sections_isActive_displayOrder_idx" ON "home_sections"("isActive", "displayOrder");
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "home_section_items" (
        "id" TEXT NOT NULL,
        "sectionId" TEXT NOT NULL,
        "label" TEXT NOT NULL,
        "query" TEXT NOT NULL,
        "bgColor" TEXT NOT NULL DEFAULT '#F5F3FF',
        "visualType" TEXT NOT NULL DEFAULT 'image',
        "visualKey" TEXT,
        "imageUrl" TEXT,
        "displayOrder" INTEGER NOT NULL DEFAULT 1,
        "isActive" BOOLEAN NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "home_section_items_pkey" PRIMARY KEY ("id"),
        CONSTRAINT "home_section_items_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "home_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);
    await this.prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS "home_section_items_sectionId_isActive_displayOrder_idx" ON "home_section_items"("sectionId", "isActive", "displayOrder");
    `);
    this.schemaEnsured = true;
  }

  private async reconcileDuplicateDefaultTiles(): Promise<void> {
    if (this.defaultsReconciled) return;
    this.defaultsReconciled = true;

    const dailySection = await this.prisma.homeSection.findUnique({
      where: { key: "daily-needs" },
      include: { items: { orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }] } },
    });

    if (dailySection) {
      const items = dailySection.items || [];
      const byLabel = (lbl: string) => items.find((i) => i.label.trim().toLowerCase() === lbl.toLowerCase());

      // 1. Merge Lunch + Dinner -> Lunch & Dinner
      const lunch = byLabel("Lunch");
      const dinner = byLabel("Dinner");
      const lunchDinner = byLabel("Lunch & Dinner");
      if (!lunchDinner && (lunch || dinner)) {
        const keep = lunch || dinner!;
        await this.prisma.homeSectionItem.update({
          where: { id: keep.id },
          data: {
            label: "Lunch & Dinner",
            query: "lunch dinner rice dal atta spice thali",
            visualType: "daily",
            visualKey: "lunch",
          },
        });
        if (lunch && dinner) {
          await this.prisma.homeSectionItem.delete({ where: { id: dinner.id } }).catch(() => {});
        }
      } else if (lunchDinner) {
        if (lunch) await this.prisma.homeSectionItem.delete({ where: { id: lunch.id } }).catch(() => {});
        if (dinner) await this.prisma.homeSectionItem.delete({ where: { id: dinner.id } }).catch(() => {});
      }

      // 2. Merge Tea Time + Evening Snacks -> Tea & Snacks
      const tea = byLabel("Tea Time");
      const snacks = byLabel("Evening Snacks");
      const teaSnacks = byLabel("Tea & Snacks");
      if (!teaSnacks && (tea || snacks)) {
        const keep = tea || snacks!;
        await this.prisma.homeSectionItem.update({
          where: { id: keep.id },
          data: {
            label: "Tea & Snacks",
            query: "tea snacks namkeen biscuits",
            visualType: "daily",
            visualKey: "tea",
          },
        });
        if (tea && snacks) {
          await this.prisma.homeSectionItem.delete({ where: { id: snacks.id } }).catch(() => {});
        }
      } else if (teaSnacks) {
        if (tea) await this.prisma.homeSectionItem.delete({ where: { id: tea.id } }).catch(() => {});
        if (snacks) await this.prisma.homeSectionItem.delete({ where: { id: snacks.id } }).catch(() => {});
      }

      // 3. Deduplicate Fresh Needs vs Fruits & Vegetables -> keep only Fruits & Vegetables
      const freshNeeds = byLabel("Fresh Needs");
      const fruitsVeg = byLabel("Fruits & Vegetables");
      if (freshNeeds && fruitsVeg) {
        await this.prisma.homeSectionItem.delete({ where: { id: freshNeeds.id } }).catch(() => {});
      } else if (freshNeeds && !fruitsVeg) {
        await this.prisma.homeSectionItem.update({
          where: { id: freshNeeds.id },
          data: {
            label: "Fruits & Vegetables",
            query: "fruits vegetables",
            visualType: "category",
            visualKey: "Vegetables & Fruits",
          },
        });
      }
    }

    // 4. Clean cross-section duplicate legacy seed tiles
    const gharghuti = await this.prisma.homeSection.findUnique({
      where: { key: "gharghuti-businesses" },
      include: { items: true },
    });
    if (gharghuti) {
      for (const dupLabel of ["Baby & Kids", "Beauty Services"]) {
        const dup = (gharghuti.items || []).find((i) => i.label.trim().toLowerCase() === dupLabel.toLowerCase());
        if (dup) await this.prisma.homeSectionItem.delete({ where: { id: dup.id } }).catch(() => {});
      }
    }

    const localServices = await this.prisma.homeSection.findUnique({
      where: { key: "more-local-services" },
      include: { items: true },
    });
    if (localServices) {
      const laundryTailor = (localServices.items || []).find(
        (i) => i.label.trim().toLowerCase() === "laundry & tailoring"
      );
      if (laundryTailor) {
        await this.prisma.homeSectionItem.update({
          where: { id: laundryTailor.id },
          data: { label: "Laundry & Dry Cleaning", query: "laundry dry cleaning" },
        }).catch(() => {});
      }
      for (const dupLabel of [
        "Elderly & Accessibility Needs",
        "Baby & Maternity",
        "Books & Learning",
        "Religious & Festival Needs",
        "Local Home Businesses",
        "Local Services (Plumber, Electrician)",
      ]) {
        const dup = (localServices.items || []).find((i) => i.label.trim().toLowerCase() === dupLabel.toLowerCase());
        if (dup) await this.prisma.homeSectionItem.delete({ where: { id: dup.id } }).catch(() => {});
      }
    }
  }

  private async seedMissingDefaults(): Promise<number> {
    await this.ensureSchema();
    const existingCount = await this.prisma.homeSection.count();
    if (existingCount > 0) {
      await this.reconcileDuplicateDefaultTiles();
      return 0;
    }

    let created = 0;
    for (const sec of DEFAULT_HOME_SECTIONS) {
      const sectionId = UniqueIdentifier.generateV7();
      await this.prisma.homeSection.create({
        data: {
          id: sectionId,
          key: sec.key,
          layoutType: sec.layoutType,
          title: sec.title,
          subtitle: sec.subtitle ?? null,
          viewAllLabel: sec.viewAllLabel ?? null,
          viewAllRoute: sec.viewAllRoute ?? null,
          viewAllQuery: sec.viewAllQuery ?? null,
          ctaQuery: sec.ctaQuery ?? null,
          accentColor: sec.accentColor,
          badgeIcon: sec.badgeIcon ?? null,
          displayOrder: sec.displayOrder,
          isActive: true,
          items: {
            create: sec.items.map((item, idx) => ({
              id: UniqueIdentifier.generateV7(),
              label: item.label,
              query: item.query,
              bgColor: item.bgColor,
              visualType: item.visualType,
              visualKey: item.visualKey ?? null,
              imageUrl: item.imageUrl ?? null,
              displayOrder: idx + 1,
              isActive: true,
            })),
          },
        },
      });
      created++;
    }
    return created;
  }

  @Get("public")
  @ApiOperation({ summary: "Public: List active Customer Home sections and active tiles" })
  async listPublic() {
    await this.seedMissingDefaults();
    const sections = await this.prisma.homeSection.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      include: {
        items: {
          where: { isActive: true },
          orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });
    return { success: true, data: sections };
  }

  @Get()
  @ApiOperation({ summary: "Admin: List all Home sections and tiles" })
  async listAdmin() {
    await this.seedMissingDefaults();
    const sections = await this.prisma.homeSection.findMany({
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
      include: {
        items: {
          orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    });

    const totalTiles = sections.reduce((sum, s) => sum + (s.items?.length || 0), 0);
    const activeTiles = sections.reduce(
      (sum, s) => sum + (s.items?.filter((i) => i.isActive).length || 0),
      0
    );

    return {
      success: true,
      data: {
        items: sections,
        summary: {
          totalSections: sections.length,
          activeSections: sections.filter((s) => s.isActive).length,
          totalTiles,
          activeTiles,
        },
      },
    };
  }

  @Post("seed-defaults")
  @ApiOperation({ summary: "Admin: Ensure default Home sections and tiles exist" })
  async seedDefaults() {
    await this.ensureSchema();
    let addedSections = 0;
    let addedTiles = 0;

    for (const sec of DEFAULT_HOME_SECTIONS) {
      let existing = await this.prisma.homeSection.findUnique({
        where: { key: sec.key },
        include: { items: true },
      });

      if (!existing) {
        existing = await this.prisma.homeSection.create({
          data: {
            id: UniqueIdentifier.generateV7(),
            key: sec.key,
            layoutType: sec.layoutType,
            title: sec.title,
            subtitle: sec.subtitle ?? null,
            viewAllLabel: sec.viewAllLabel ?? null,
            viewAllRoute: sec.viewAllRoute ?? null,
            viewAllQuery: sec.viewAllQuery ?? null,
            ctaQuery: sec.ctaQuery ?? null,
            accentColor: sec.accentColor,
            badgeIcon: sec.badgeIcon ?? null,
            displayOrder: sec.displayOrder,
            isActive: true,
          },
          include: { items: true },
        });
        addedSections++;
      }

      const existingLabels = new Set((existing.items || []).map((i) => i.label.toLowerCase()));
      let order = (existing.items?.length || 0) + 1;
      for (const item of sec.items) {
        if (!existingLabels.has(item.label.toLowerCase())) {
          await this.prisma.homeSectionItem.create({
            data: {
              id: UniqueIdentifier.generateV7(),
              sectionId: existing.id,
              label: item.label,
              query: item.query,
              bgColor: item.bgColor,
              visualType: item.visualType,
              visualKey: item.visualKey ?? null,
              imageUrl: item.imageUrl ?? null,
              displayOrder: order++,
              isActive: true,
            },
          });
          addedTiles++;
        }
      }
    }

    return {
      success: true,
      data: { addedSections, addedTiles },
    };
  }

  @Post()
  @ApiOperation({ summary: "Admin: Create a new Customer Home section" })
  async createSection(@Body() dto: CreateHomeSectionDto) {
    await this.ensureSchema();
    const maxOrder = await this.prisma.homeSection.aggregate({ _max: { displayOrder: true } });
    const rawKey =
      dto.key?.trim() ||
      dto.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
        "-" +
        Date.now().toString().slice(-4);

    const created = await this.prisma.homeSection.create({
      data: {
        id: UniqueIdentifier.generateV7(),
        key: rawKey,
        layoutType: String(dto.layoutType || "PHOTO_GRID").toUpperCase(),
        title: dto.title.trim(),
        subtitle: dto.subtitle?.trim() || null,
        viewAllLabel: dto.viewAllLabel?.trim() || null,
        viewAllRoute: dto.viewAllRoute?.trim() || null,
        viewAllQuery: dto.viewAllQuery?.trim() || null,
        ctaQuery: dto.ctaQuery?.trim() || null,
        accentColor: dto.accentColor?.trim() || "#6D28D9",
        badgeIcon: dto.badgeIcon?.trim() || null,
        displayOrder: dto.displayOrder ?? (maxOrder._max.displayOrder ?? 0) + 1,
        isActive: dto.isActive ?? true,
      },
      include: { items: true },
    });
    return { success: true, data: created };
  }

  @Put(":id")
  @ApiOperation({ summary: "Admin: Update a Customer Home section" })
  async updateSection(@Param("id") id: string, @Body() dto: UpdateHomeSectionDto) {
    await this.ensureSchema();
    const existing = await this.prisma.homeSection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`HomeSection '${id}' not found`);

    const updated = await this.prisma.homeSection.update({
      where: { id },
      data: {
        ...(dto.key !== undefined && { key: dto.key.trim() }),
        ...(dto.layoutType !== undefined && { layoutType: String(dto.layoutType).toUpperCase() }),
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.subtitle !== undefined && { subtitle: dto.subtitle?.trim() || null }),
        ...(dto.viewAllLabel !== undefined && { viewAllLabel: dto.viewAllLabel?.trim() || null }),
        ...(dto.viewAllRoute !== undefined && { viewAllRoute: dto.viewAllRoute?.trim() || null }),
        ...(dto.viewAllQuery !== undefined && { viewAllQuery: dto.viewAllQuery?.trim() || null }),
        ...(dto.ctaQuery !== undefined && { ctaQuery: dto.ctaQuery?.trim() || null }),
        ...(dto.accentColor !== undefined && { accentColor: dto.accentColor.trim() }),
        ...(dto.badgeIcon !== undefined && { badgeIcon: dto.badgeIcon?.trim() || null }),
        ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: {
        items: { orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }] },
      },
    });
    return { success: true, data: updated };
  }

  @Delete(":id")
  @ApiOperation({ summary: "Admin: Delete a Customer Home section" })
  async removeSection(@Param("id") id: string) {
    await this.ensureSchema();
    const existing = await this.prisma.homeSection.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`HomeSection '${id}' not found`);
    await this.prisma.homeSection.delete({ where: { id } });
    return { success: true, data: { deleted: true, id } };
  }

  @Post(":sectionId/items")
  @ApiOperation({ summary: "Admin: Add a tile to a Home section" })
  async createItem(@Param("sectionId") sectionId: string, @Body() dto: CreateHomeSectionItemDto) {
    await this.ensureSchema();
    const sec = await this.prisma.homeSection.findUnique({ where: { id: sectionId } });
    if (!sec) throw new NotFoundException(`HomeSection '${sectionId}' not found`);

    const maxOrder = await this.prisma.homeSectionItem.aggregate({
      where: { sectionId },
      _max: { displayOrder: true },
    });

    const created = await this.prisma.homeSectionItem.create({
      data: {
        id: UniqueIdentifier.generateV7(),
        sectionId,
        label: dto.label.trim(),
        query: dto.query.trim(),
        bgColor: dto.bgColor?.trim() || "#F5F3FF",
        visualType: dto.visualType?.trim() || (dto.imageUrl ? "image" : "daily"),
        visualKey: dto.visualKey?.trim() || null,
        imageUrl: dto.imageUrl?.trim() || null,
        displayOrder: dto.displayOrder ?? (maxOrder._max.displayOrder ?? 0) + 1,
        isActive: dto.isActive ?? true,
      },
    });
    return { success: true, data: created };
  }

  @Put("items/:itemId")
  @ApiOperation({ summary: "Admin: Update a tile in a Home section" })
  async updateItem(@Param("itemId") itemId: string, @Body() dto: UpdateHomeSectionItemDto) {
    await this.ensureSchema();
    const existing = await this.prisma.homeSectionItem.findUnique({ where: { id: itemId } });
    if (!existing) throw new NotFoundException(`HomeSectionItem '${itemId}' not found`);

    const updated = await this.prisma.homeSectionItem.update({
      where: { id: itemId },
      data: {
        ...(dto.label !== undefined && { label: dto.label.trim() }),
        ...(dto.query !== undefined && { query: dto.query.trim() }),
        ...(dto.bgColor !== undefined && { bgColor: dto.bgColor.trim() }),
        ...(dto.visualType !== undefined && { visualType: dto.visualType.trim() }),
        ...(dto.visualKey !== undefined && { visualKey: dto.visualKey?.trim() || null }),
        ...(dto.imageUrl !== undefined && { imageUrl: dto.imageUrl?.trim() || null }),
        ...(dto.displayOrder !== undefined && { displayOrder: dto.displayOrder }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return { success: true, data: updated };
  }

  @Delete("items/:itemId")
  @ApiOperation({ summary: "Admin: Delete a tile from a Home section" })
  async removeItem(@Param("itemId") itemId: string) {
    await this.ensureSchema();
    const existing = await this.prisma.homeSectionItem.findUnique({ where: { id: itemId } });
    if (!existing) throw new NotFoundException(`HomeSectionItem '${itemId}' not found`);
    await this.prisma.homeSectionItem.delete({ where: { id: itemId } });
    return { success: true, data: { deleted: true, id: itemId } };
  }
}
