import { BadRequestException, Body, Controller, Get, Param, Post, Res } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MerchantDocumentStorageService } from "../../../infrastructure/storage/merchant-document-storage.service";

@ApiTags("Merchant Document Storage")
@Controller("api/v1/merchants/storage")
export class MerchantStorageController {
  constructor(private readonly storage: MerchantDocumentStorageService) {}

  @Post("product-media")
  @ApiOperation({ summary: "Store compressed merchant product photo for storefront & customer visibility" })
  async uploadProductMedia(
    @Body()
    body: {
      tenantId: string;
      productName?: string;
      fileName: string;
      mimeType?: string;
      fileContentBase64: string;
    }
  ) {
    if (!body?.tenantId || !body?.fileContentBase64) {
      throw new BadRequestException("tenantId and fileContentBase64 are required.");
    }
    const saved = await this.storage.saveDocument({
      businessName: "product-media",
      applicationId: body.tenantId,
      documentType: body.productName ? `PROD_${body.productName.slice(0, 24)}` : "PRODUCT",
      originalFileName: body.fileName || "product.jpg",
      mimeType: body.mimeType,
      base64Content: body.fileContentBase64,
    });
    return {
      success: true,
      relativeUrl: saved.relativeUrl,
      storedFileName: saved.storedFileName,
      mimeType: saved.mimeType,
      byteSize: saved.byteSize,
    };
  }

  @Get("docs/:folder/:fileName")
  @ApiOperation({ summary: "Serve stored compressed merchant onboarding/KYC document" })
  async getDocument(
    @Param("folder") folder: string,
    @Param("fileName") fileName: string,
    @Res() res: any
  ) {
    const file = await this.storage.readDocument(folder, fileName);
    const safeFileName = String(file.fileName || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
    const isPublicMedia = ["products", "product-media", "banners", "categories", "home-sections"].some(
      (p) => folder === p || folder.startsWith(`${p}_`) || folder.startsWith(`${p}-`)
    );
    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Disposition", `${isPublicMedia ? "inline" : "attachment"}; filename="${safeFileName}"`);
    res.setHeader("Cache-Control", isPublicMedia ? "public, max-age=86400" : "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.send(file.buffer);
  }
}
