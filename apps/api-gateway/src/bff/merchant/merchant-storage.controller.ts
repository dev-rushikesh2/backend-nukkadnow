import { BadRequestException, Controller, Get, NotFoundException, Param, Res, ServiceUnavailableException } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Response } from "express";

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;

@ApiTags("Public Storage Proxy")
@Controller("api/v1/storage/merchant-docs")
export class MerchantStorageProxyController {
  private readonly merchantServiceUrl = process.env.MERCHANT_SERVICE_URL as string;

  @Get(":folder/:fileName")
  @ApiOperation({ summary: "Stream stored merchant KYC/onboarding document from merchant-service" })
  async getDocument(
    @Param("folder") folder: string,
    @Param("fileName") fileName: string,
    @Res() res: Response
  ) {
    if (!SAFE_SEGMENT_RE.test(folder) || !SAFE_SEGMENT_RE.test(fileName) || folder.includes("..") || fileName.includes("..")) {
      throw new BadRequestException("Invalid document path parameters.");
    }

    const upstreamUrl = `${this.merchantServiceUrl}/api/v1/merchants/storage/docs/${encodeURIComponent(folder)}/${encodeURIComponent(fileName)}`;
    let upstream: globalThis.Response;
    try {
      upstream = await fetch(upstreamUrl);
    } catch {
      throw new ServiceUnavailableException("Document storage service is temporarily unavailable");
    }

    if (upstream.status === 404) {
      throw new NotFoundException(`Document '${folder}/${fileName}' not found`);
    }
    if (!upstream.ok) {
      return res.status(upstream.status).send(await upstream.text());
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const disposition = upstream.headers.get("content-disposition") || `inline; filename="${fileName}"`;
    const cacheControl = upstream.headers.get("cache-control") || "public, max-age=86400";
    const arrayBuffer = await upstream.arrayBuffer();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", disposition);
    res.setHeader("Cache-Control", cacheControl);
    return res.send(Buffer.from(arrayBuffer));
  }
}
