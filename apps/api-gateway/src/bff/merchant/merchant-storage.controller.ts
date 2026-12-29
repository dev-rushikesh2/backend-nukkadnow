import {
  BadRequestException,
  Controller,
  Get,
  Headers,
  NotFoundException,
  Param,
  Res,
  ServiceUnavailableException,
  UnauthorizedException,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Response } from "express";
import * as jwt from "jsonwebtoken";

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;
const PUBLIC_FOLDER_PREFIXES = ["products", "product-media", "banners", "categories", "home-sections"];

@ApiTags("Merchant Storage Proxy")
@Controller("api/v1/storage/merchant-docs")
export class MerchantStorageProxyController {
  private readonly merchantServiceUrl = process.env.MERCHANT_SERVICE_URL as string;

  @Get(":folder/:fileName")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Stream stored merchant KYC/onboarding document from merchant-service" })
  async getDocument(
    @Param("folder") folder: string,
    @Param("fileName") fileName: string,
    @Headers() headers: Record<string, any>,
    @Res() res: Response
  ) {
    if (!SAFE_SEGMENT_RE.test(folder) || !SAFE_SEGMENT_RE.test(fileName) || folder.includes("..") || fileName.includes("..")) {
      throw new BadRequestException("Invalid document path parameters.");
    }

    const isPublicMedia = PUBLIC_FOLDER_PREFIXES.some(
      (p) => folder === p || folder.startsWith(`${p}_`) || folder.startsWith(`${p}-`)
    );

    if (!isPublicMedia) {
      const authHeader = headers?.authorization;
      if (!authHeader?.startsWith("Bearer ") || !process.env.JWT_SECRET) {
        throw new UnauthorizedException("Authentication required to access merchant KYC documents");
      }
      try {
        jwt.verify(authHeader.substring(7), process.env.JWT_SECRET, {
          issuer: process.env.JWT_ISSUER,
          audience: process.env.JWT_AUDIENCE,
        });
      } catch {
        throw new UnauthorizedException("Invalid or expired token");
      }
    }

    const upstreamUrl = `${this.merchantServiceUrl}/api/v1/merchants/storage/docs/${encodeURIComponent(folder)}/${encodeURIComponent(fileName)}`;
    let upstream: globalThis.Response;
    try {
      upstream = await fetch(upstreamUrl, {
        signal: AbortSignal.timeout(10_000),
        headers: headers?.authorization ? { authorization: headers.authorization } : undefined,
      });
    } catch {
      throw new ServiceUnavailableException("Document storage service is temporarily unavailable");
    }

    if (upstream.status === 404) {
      await upstream.body?.cancel().catch(() => {});
      throw new NotFoundException(`Document '${folder}/${fileName}' not found`);
    }
    if (!upstream.ok) {
      return res.status(upstream.status).send(await upstream.text());
    }

    const contentType = upstream.headers.get("content-type") || "application/octet-stream";
    const safeFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const disposition = isPublicMedia ? `inline; filename="${safeFileName}"` : `attachment; filename="${safeFileName}"`;
    const cacheControl = isPublicMedia ? "public, max-age=86400" : "private, no-store";
    const arrayBuffer = await upstream.arrayBuffer();

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Disposition", disposition);
    res.setHeader("Cache-Control", cacheControl);
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.send(Buffer.from(arrayBuffer));
  }
}
