import { Controller, Get, Param, Res } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { MerchantDocumentStorageService } from "../../../infrastructure/storage/merchant-document-storage.service";

@ApiTags("Merchant Document Storage")
@Controller("api/v1/merchants/storage")
export class MerchantStorageController {
  constructor(private readonly storage: MerchantDocumentStorageService) {}

  @Get("docs/:folder/:fileName")
  @ApiOperation({ summary: "Serve stored compressed merchant onboarding/KYC document" })
  async getDocument(
    @Param("folder") folder: string,
    @Param("fileName") fileName: string,
    @Res() res: any
  ) {
    const file = await this.storage.readDocument(folder, fileName);
    res.setHeader("Content-Type", file.mimeType);
    res.setHeader("Content-Disposition", `inline; filename="${file.fileName}"`);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(file.buffer);
  }
}
