import "dotenv/config";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import {
  DEFAULT_GALLERY,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "../src/cms/default-seed";

const prisma = new PrismaClient();

const supabaseUrl = process.env.SUPABASE_URL?.trim() ?? "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ?? "";
const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "skyprint-media";

const supabase =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const uploadedCache = new Map<string, string>();

async function ensureBucket() {
  if (!supabase) return;
  const { data } = await supabase.storage.getBucket(bucket);
  if (!data) {
    await supabase.storage.createBucket(bucket, {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes: [
        "image/webp",
        "image/jpeg",
        "image/png",
        "image/avif",
      ],
    });
  }
}

async function uploadSeedImage(
  imagePath: string,
  folder: string
): Promise<string> {
  if (!supabase || !imagePath.startsWith("/")) {
    return imagePath;
  }
  const cacheKey = `${folder}:${imagePath}`;
  const cached = uploadedCache.get(cacheKey);
  if (cached) return cached;

  const fullPath = path.resolve(
    __dirname,
    "../../web/public",
    imagePath.replace(/^\//, "")
  );

  if (!fs.existsSync(fullPath)) {
    return imagePath;
  }

  const rawBuffer = fs.readFileSync(fullPath);
  const optimized = await sharp(rawBuffer)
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
    .toBuffer();

  const fileName = `${path.basename(imagePath, path.extname(imagePath))}.webp`;
  const objectPath = `${folder}/seed/${fileName}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(objectPath, optimized, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: true,
    });

  if (error) {
    console.warn(`Seed upload warning for ${imagePath}: ${error.message}`);
    return imagePath;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(bucket).getPublicUrl(objectPath);

  uploadedCache.set(cacheKey, publicUrl);
  return publicUrl;
}

async function main() {
  await ensureBucket();

  const ownerEmail = (
    process.env.ADMIN_EMAIL || "admin@skyprint.com.np"
  ).toLowerCase();
  const ownerPassword = process.env.ADMIN_PASSWORD || "SkyPrint@2026";
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(ownerPassword, salt, 64).toString("hex");

  await prisma.adminAccount.upsert({
    where: { email: ownerEmail },
    update: {
      name: "Sky Print Owner",
      role: "Owner",
      isActive: true,
    },
    create: {
      email: ownerEmail,
      name: "Sky Print Owner",
      role: "Owner",
      passwordHash: hash,
      passwordSalt: salt,
      isActive: true,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: DEFAULT_SETTINGS,
    create: { id: 1, ...DEFAULT_SETTINGS },
  });

  const serviceRows = await Promise.all(
    DEFAULT_SERVICES.map(async (s, idx) => ({
      id: s.id,
      number: s.number,
      title: s.title,
      tagline: s.tagline,
      description: s.description,
      image: await uploadSeedImage(s.image, "services"),
      accent: s.accent,
      layoutVariant: s.layoutVariant,
      items: s.items,
      tags: s.tags ?? [],
      isActive: s.isActive ?? true,
      isFeatured: s.isFeatured ?? false,
      isPinned: s.isPinned ?? false,
      sortOrder: s.sortOrder ?? idx,
    }))
  );

  await prisma.serviceCategory.deleteMany();
  await prisma.serviceCategory.createMany({ data: serviceRows });

  const portfolioRows = await Promise.all(
    DEFAULT_PORTFOLIO.map(async (p, idx) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      image: await uploadSeedImage(p.image, "showcase"),
      finishSpec: p.finishSpec,
      dimensions: p.dimensions,
      description: p.description,
      tags: p.tags ?? [],
      isRepresentativeSample: p.isRepresentativeSample,
      isActive: p.isActive ?? true,
      isFeatured: p.isFeatured ?? false,
      isPinned: p.isPinned ?? false,
      sortOrder: p.sortOrder ?? idx,
    }))
  );

  await prisma.portfolioItem.deleteMany();
  await prisma.portfolioItem.createMany({ data: portfolioRows });

  const galleryRows = await Promise.all(
    DEFAULT_GALLERY.map(async (g, idx) => ({
      id: g.id,
      title: g.title,
      category: g.category,
      image: await uploadSeedImage(g.image, "gallery"),
      caption: g.caption,
      spec: g.spec ?? null,
      aspect: g.aspect ?? "standard",
      tags: g.tags ?? [],
      isActive: g.isActive ?? true,
      isFeatured: g.isFeatured ?? false,
      isPinned: g.isPinned ?? false,
      sortOrder: g.sortOrder ?? idx,
    }))
  );

  await prisma.galleryItem.deleteMany();
  await prisma.galleryItem.createMany({ data: galleryRows });

  console.log(
    `Seeded Owner (${ownerEmail}), SiteSettings, ${serviceRows.length} Services, ${portfolioRows.length} Showcase proofs, ${galleryRows.length} Gallery items (${uploadedCache.size} images uploaded to Supabase Storage "${bucket}").`
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
