import { Injectable, BadRequestException, NotFoundException, Logger } from "@nestjs/common";
import * as fs from "fs/promises";
import * as path from "path";

export interface StoredMerchantDocument {
  storeFolder: string;
  storedFileName: string;
  relativeUrl: string;
  byteSize: number;
  mimeType: string;
}

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

@Injectable()
export class MerchantDocumentStorageService {
  private readonly logger = new Logger(MerchantDocumentStorageService.name);
  private readonly storageRoot: string;

  constructor() {
    this.storageRoot = path.resolve(
      process.env.MERCHANT_STORAGE_DIR || path.join(process.cwd(), "storage", "merchants")
    );
  }

  getStorageRoot(): string {
    return this.storageRoot;
  }

  buildStoreFolderName(businessName?: string, identifier?: string): string {
    const rawSlug = String(businessName || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);
    const storeSlug = rawSlug && rawSlug !== "pending-name" ? rawSlug : "merchant-store";

    const safeId = String(identifier || "app")
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "app";

    return `${storeSlug}_${safeId}`;
  }

  async saveDocument(input: {
    businessName?: string;
    applicationId: string;
    documentType: string;
    originalFileName: string;
    mimeType?: string;
    base64Content: string;
  }): Promise<StoredMerchantDocument> {
    const rawPayload = String(input.base64Content || "").trim();
    const dataUrlMatch = rawPayload.match(/^data:([^;]+);base64,(.+)$/s);
    const cleanBase64 = dataUrlMatch ? dataUrlMatch[2] : rawPayload;
    const headerMime = dataUrlMatch ? dataUrlMatch[1] : input.mimeType;

    if (!cleanBase64) {
      throw new BadRequestException("Document payload is empty.");
    }

    const buffer = Buffer.from(cleanBase64, "base64");
    if (!buffer.length) {
      throw new BadRequestException("Decoded document file is empty.");
    }
    if (buffer.length > MAX_UPLOAD_BYTES) {
      throw new BadRequestException("Document exceeds maximum allowed 8 MB limit after compression.");
    }

    const detected = this.detectFormat(buffer, input.originalFileName, headerMime);
    const storeFolder = this.buildStoreFolderName(input.businessName, input.applicationId);
    const folderPath = path.resolve(this.storageRoot, storeFolder);
    if (!folderPath.startsWith(this.storageRoot + path.sep)) {
      throw new BadRequestException("Invalid merchant storage folder path.");
    }

    await fs.mkdir(folderPath, { recursive: true });

    const safeDocType = String(input.documentType || "DOC")
      .toUpperCase()
      .replace(/[^A-Z0-9_-]+/g, "_");
    const storedFileName = `${safeDocType}_${Date.now()}.${detected.ext}`;
    const fullFilePath = path.resolve(folderPath, storedFileName);
    if (!fullFilePath.startsWith(folderPath + path.sep)) {
      throw new BadRequestException("Invalid document filename.");
    }

    await fs.writeFile(fullFilePath, buffer);
    this.logger.log(`Stored ${detected.mimeType} (${buffer.length} bytes) at ${storeFolder}/${storedFileName}`);

    return {
      storeFolder,
      storedFileName,
      relativeUrl: `/api/v1/storage/merchant-docs/${encodeURIComponent(storeFolder)}/${encodeURIComponent(storedFileName)}`,
      byteSize: buffer.length,
      mimeType: detected.mimeType,
    };
  }

  async readDocument(folder: string, fileName: string): Promise<{
    buffer: Buffer;
    mimeType: string;
    fileName: string;
  }> {
    if (!SAFE_SEGMENT_RE.test(folder) || !SAFE_SEGMENT_RE.test(fileName) || folder.includes("..") || fileName.includes("..")) {
      throw new BadRequestException("Invalid document path parameters.");
    }

    const targetPath = path.resolve(this.storageRoot, folder, fileName);
    if (!targetPath.startsWith(this.storageRoot + path.sep)) {
      throw new BadRequestException("Access outside merchant storage directory denied.");
    }

    let buffer: Buffer;
    try {
      buffer = await fs.readFile(targetPath);
    } catch {
      throw new NotFoundException(`Document '${folder}/${fileName}' not found`);
    }

    const detected = this.detectFormat(buffer, fileName);
    return {
      buffer,
      mimeType: detected.mimeType,
      fileName,
    };
  }

  private detectFormat(
    buffer: Buffer,
    fileName?: string,
    hintMime?: string
  ): { ext: string; mimeType: string } {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return { ext: "jpg", mimeType: "image/jpeg" };
    }
    if (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return { ext: "png", mimeType: "image/png" };
    }
    if (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    ) {
      return { ext: "webp", mimeType: "image/webp" };
    }
    if (buffer.length >= 4 && buffer.subarray(0, 4).toString("ascii") === "%PDF") {
      return { ext: "pdf", mimeType: "application/pdf" };
    }

    const lower = String(fileName || "").toLowerCase();
    if (lower.endsWith(".pdf") || hintMime === "application/pdf") {
      return { ext: "pdf", mimeType: "application/pdf" };
    }
    if (lower.endsWith(".png") || hintMime === "image/png") {
      return { ext: "png", mimeType: "image/png" };
    }
    if (lower.endsWith(".webp") || hintMime === "image/webp") {
      return { ext: "webp", mimeType: "image/webp" };
    }
    return { ext: "jpg", mimeType: "image/jpeg" };
  }
}
