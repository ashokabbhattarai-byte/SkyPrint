import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from "@nestjs/common";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as crypto from "node:crypto";
import sharp from "sharp";
import type { MediaUploadResult } from "@skyprint/shared";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_FORMATS = new Set([
  "jpeg",
  "png",
  "webp",
  "avif",
  "tiff",
  "gif",
]);
const ALLOWED_FOLDERS = new Set([
  "gallery",
  "services",
  "showcase",
  "general",
]);

@Injectable()
export class MediaService {
  private readonly supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
  private readonly serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
  private readonly bucket =
    process.env.SUPABASE_STORAGE_BUCKET?.trim() || "skyprint-media";

  private client: SupabaseClient | null = null;
  private bucketReady = false;

  isConfigured(): boolean {
    return Boolean(this.supabaseUrl && this.serviceRoleKey);
  }

  getStatus() {
    return {
      configured: this.isConfigured(),
      bucket: this.bucket,
    };
  }

  private getClient(): SupabaseClient {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        "Supabase Storage is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to apps/api/.env."
      );
    }
    if (!this.client) {
      this.client = createClient(this.supabaseUrl, this.serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }
    return this.client;
  }

  private async ensureBucket(supabase: SupabaseClient) {
    if (this.bucketReady) return;
    const { data, error } = await supabase.storage.getBucket(this.bucket);
    if (data && !error) {
      this.bucketReady = true;
      return;
    }

    const { error: createError } = await supabase.storage.createBucket(
      this.bucket,
      {
        public: true,
        fileSizeLimit: MAX_UPLOAD_BYTES,
        allowedMimeTypes: [
          "image/webp",
          "image/jpeg",
          "image/png",
          "image/avif",
        ],
      }
    );

    if (
      createError &&
      !createError.message.toLowerCase().includes("already exists")
    ) {
      throw new InternalServerErrorException(
        `Failed to initialize Supabase Storage bucket: ${createError.message}`
      );
    }
    this.bucketReady = true;
  }

  async uploadImage(
    file: Express.Multer.File | undefined,
    folder = "general"
  ): Promise<MediaUploadResult> {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException("No image file provided.");
    }
    if (file.buffer.length > MAX_UPLOAD_BYTES) {
      throw new BadRequestException("Image exceeds 10 MB upload limit.");
    }

    const metadata = await sharp(file.buffer)
      .metadata()
      .catch(() => {
        throw new BadRequestException("Uploaded file is not a valid image.");
      });

    if (!metadata.format || !ALLOWED_FORMATS.has(metadata.format)) {
      throw new BadRequestException(
        "Unsupported image format. Please upload JPG, PNG, WebP, or AVIF."
      );
    }

    const optimized = await sharp(file.buffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 82,
        effort: 6,
        smartSubsample: true,
      })
      .toBuffer({ resolveWithObject: true });

    const supabase = this.getClient();
    await this.ensureBucket(supabase);

    const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : "general";
    const now = new Date();
    const ym = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
    const objectPath = `${safeFolder}/${ym}/${crypto.randomUUID()}.webp`;

    const { error: uploadError } = await supabase.storage
      .from(this.bucket)
      .upload(objectPath, optimized.data, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      throw new InternalServerErrorException(
        `Storage upload failed: ${uploadError.message}`
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(this.bucket).getPublicUrl(objectPath);

    const originalSizeBytes = file.buffer.length;
    const sizeBytes = optimized.data.length;
    const savingsPercent =
      originalSizeBytes > 0
        ? Math.max(
            0,
            Math.round(((originalSizeBytes - sizeBytes) / originalSizeBytes) * 100)
          )
        : 0;

    return {
      url: publicUrl,
      path: objectPath,
      width: optimized.info.width,
      height: optimized.info.height,
      sizeBytes,
      originalSizeBytes,
      savingsPercent,
    };
  }

  async deleteMedia(urlOrPath: string): Promise<{ ok: true }> {
    const trimmed = urlOrPath.trim();
    if (!trimmed) {
      throw new BadRequestException("Media path or URL is required.");
    }

    const marker = `/storage/v1/object/public/${this.bucket}/`;
    const idx = trimmed.indexOf(marker);
    const objectPath =
      idx !== -1 ? trimmed.slice(idx + marker.length) : trimmed;

    if (!objectPath || objectPath.includes("..")) {
      throw new BadRequestException("Invalid media path.");
    }

    const supabase = this.getClient();
    const { error } = await supabase.storage
      .from(this.bucket)
      .remove([objectPath]);

    if (error) {
      throw new InternalServerErrorException(
        `Failed to delete media: ${error.message}`
      );
    }
    return { ok: true };
  }
}
