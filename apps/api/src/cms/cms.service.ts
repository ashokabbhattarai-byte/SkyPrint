import { Injectable } from "@nestjs/common";
import type {
  Enquiry,
  EnquiryStatus,
  GalleryItem,
  PaginatedGalleryResponse,
  PortfolioItem,
  PublicBootstrapData,
  ServiceCategory,
  SiteSettings,
} from "@skyprint/shared";
import { PrismaService } from "../prisma/prisma.service";
import {
  DEFAULT_GALLERY,
  DEFAULT_PORTFOLIO,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from "./default-seed";

@Injectable()
export class CmsService {
  constructor(private readonly prisma: PrismaService) {}

  async health() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { status: "ok", service: "skyprint-api", database: "postgresql" };
  }

  /**
   * Single aggregated payload for the public website.
   * Executes all 4 queries in parallel over the warm Mumbai PgBouncer pool.
   */
  async getPublicBootstrap(): Promise<PublicBootstrapData> {
    const [services, portfolio, gallery, settings] = await Promise.all([
      this.getServices(true),
      this.getPortfolio(true),
      this.getGallery(true),
      this.getSettings(),
    ]);

    return { services, portfolio, gallery, settings };
  }

  /* ---------------- Orders & Enquiries ---------------- */
  async getEnquiries(): Promise<Enquiry[]> {
    const rows = await this.prisma.enquiry.findMany({
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    });
    return rows.map((r) => ({
      id: r.id,
      customerName: r.customerName,
      phone: r.phone,
      service: r.service,
      details: r.details,
      status: r.status as EnquiryStatus,
      source: r.source,
      isPinned: r.isPinned,
      tags: r.tags,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      notes: r.notes ?? undefined,
    }));
  }

  async createEnquiry(input: {
    customerName: string;
    phone: string;
    service: string;
    details: string;
    source?: string;
  }): Promise<Enquiry> {
    const created = await this.prisma.enquiry.create({
      data: {
        customerName: input.customerName,
        phone: input.phone,
        service: input.service,
        details: input.details,
        source: input.source ?? "website",
        status: "New",
      },
    });
    return {
      id: created.id,
      customerName: created.customerName,
      phone: created.phone,
      service: created.service,
      details: created.details,
      status: created.status as EnquiryStatus,
      source: created.source,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
      notes: created.notes ?? undefined,
    };
  }

  async updateEnquiry(
    id: string,
    patch: {
      status?: EnquiryStatus;
      notes?: string;
      isPinned?: boolean;
      tags?: string[];
    }
  ): Promise<Enquiry[]> {
    await this.prisma.enquiry.update({
      where: { id },
      data: {
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
        ...(patch.isPinned !== undefined ? { isPinned: patch.isPinned } : {}),
        ...(patch.tags !== undefined ? { tags: patch.tags } : {}),
      },
    });
    return this.getEnquiries();
  }

  async deleteEnquiry(id: string): Promise<Enquiry[]> {
    await this.prisma.enquiry.delete({ where: { id } });
    return this.getEnquiries();
  }

  /* ---------------- Services ---------------- */
  async getServices(activeOnly = false): Promise<ServiceCategory[]> {
    const count = await this.prisma.serviceCategory.count();
    if (count === 0) {
      await this.saveServices(DEFAULT_SERVICES);
    }
    const rows = await this.prisma.serviceCategory.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }],
    });
    return rows.map((r) => ({
      id: r.id,
      number: r.number,
      title: r.title,
      tagline: r.tagline,
      description: r.description,
      image: r.image,
      accent: r.accent as ServiceCategory["accent"],
      layoutVariant: r.layoutVariant as ServiceCategory["layoutVariant"],
      items: r.items,
      tags: r.tags,
      isActive: r.isActive,
      isFeatured: r.isFeatured,
      isPinned: r.isPinned,
      sortOrder: r.sortOrder,
    }));
  }

  async saveServices(items: ServiceCategory[]): Promise<ServiceCategory[]> {
    await this.prisma.$transaction([
      this.prisma.serviceCategory.deleteMany(),
      this.prisma.serviceCategory.createMany({
        data: items.map((s, idx) => ({
          id: s.id,
          number: s.number,
          title: s.title,
          tagline: s.tagline,
          description: s.description,
          image: s.image,
          accent: s.accent,
          layoutVariant: s.layoutVariant,
          items: s.items,
          tags: s.tags ?? [],
          isActive: s.isActive ?? true,
          isFeatured: s.isFeatured ?? idx < 4,
          isPinned: s.isPinned ?? false,
          sortOrder: s.sortOrder ?? idx,
        })),
      }),
    ]);
    return this.getServices();
  }

  /* ---------------- Portfolio / Showcase ---------------- */
  async getPortfolio(activeOnly = false): Promise<PortfolioItem[]> {
    const count = await this.prisma.portfolioItem.count();
    if (count === 0) {
      await this.savePortfolio(DEFAULT_PORTFOLIO);
    }
    const rows = await this.prisma.portfolioItem.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }],
    });
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category as PortfolioItem["category"],
      image: r.image,
      finishSpec: r.finishSpec,
      dimensions: r.dimensions,
      description: r.description,
      tags: r.tags,
      isRepresentativeSample: r.isRepresentativeSample,
      isActive: r.isActive,
      isFeatured: r.isFeatured,
      isPinned: r.isPinned,
      sortOrder: r.sortOrder,
    }));
  }

  async savePortfolio(items: PortfolioItem[]): Promise<PortfolioItem[]> {
    await this.prisma.$transaction([
      this.prisma.portfolioItem.deleteMany(),
      this.prisma.portfolioItem.createMany({
        data: items.map((p, idx) => ({
          id: p.id,
          title: p.title,
          category: p.category,
          image: p.image,
          finishSpec: p.finishSpec,
          dimensions: p.dimensions,
          description: p.description,
          tags: p.tags ?? [],
          isRepresentativeSample: p.isRepresentativeSample,
          isActive: p.isActive ?? true,
          isFeatured: p.isFeatured ?? idx < 3,
          isPinned: p.isPinned ?? false,
          sortOrder: p.sortOrder ?? idx,
        })),
      }),
    ]);
    return this.getPortfolio();
  }

  /* ---------------- Gallery ---------------- */
  async getGallery(activeOnly = false): Promise<GalleryItem[]> {
    const count = await this.prisma.galleryItem.count();
    if (count === 0) {
      await this.saveGallery(DEFAULT_GALLERY);
    }
    const rows = await this.prisma.galleryItem.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }],
    });
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category as GalleryItem["category"],
      image: r.image,
      caption: r.caption,
      spec: r.spec ?? undefined,
      aspect: (r.aspect as GalleryItem["aspect"]) ?? "standard",
      tags: r.tags,
      isActive: r.isActive,
      isFeatured: r.isFeatured,
      isPinned: r.isPinned,
      sortOrder: r.sortOrder,
    }));
  }

  async getGalleryPaginated(params: {
    activeOnly?: boolean;
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedGalleryResponse> {
    const count = await this.prisma.galleryItem.count();
    if (count === 0) {
      await this.saveGallery(DEFAULT_GALLERY);
    }

    const limit = Math.min(Math.max(params.limit ?? 50, 1), 100);
    const offset = Math.max(params.offset ?? 0, 0);
    const trimmedSearch = params.search?.trim();

    const where: Record<string, unknown> = {};
    if (params.activeOnly) {
      where.isActive = true;
    }
    if (params.category && params.category !== "All") {
      where.category = params.category;
    }
    if (trimmedSearch) {
      where.OR = [
        { title: { contains: trimmedSearch, mode: "insensitive" } },
        { caption: { contains: trimmedSearch, mode: "insensitive" } },
        { spec: { contains: trimmedSearch, mode: "insensitive" } },
        { category: { contains: trimmedSearch, mode: "insensitive" } },
        { tags: { has: trimmedSearch.toLowerCase() } },
      ];
    }

    const [rows, total] = await Promise.all([
      this.prisma.galleryItem.findMany({
        where,
        orderBy: [{ isPinned: "desc" }, { sortOrder: "asc" }],
        take: limit,
        skip: offset,
      }),
      this.prisma.galleryItem.count({ where }),
    ]);

    const items: GalleryItem[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category as GalleryItem["category"],
      image: r.image,
      caption: r.caption,
      spec: r.spec ?? undefined,
      aspect: (r.aspect as GalleryItem["aspect"]) ?? "standard",
      tags: r.tags,
      isActive: r.isActive,
      isFeatured: r.isFeatured,
      isPinned: r.isPinned,
      sortOrder: r.sortOrder,
    }));

    const hasMore = offset + items.length < total;
    return {
      items,
      total,
      limit,
      offset,
      hasMore,
      nextOffset: hasMore ? offset + items.length : null,
    };
  }

  async saveGallery(items: GalleryItem[]): Promise<GalleryItem[]> {
    await this.prisma.$transaction([
      this.prisma.galleryItem.deleteMany(),
      this.prisma.galleryItem.createMany({
        data: items.map((g, idx) => ({
          id: g.id,
          title: g.title,
          category: g.category,
          image: g.image,
          caption: g.caption,
          spec: g.spec ?? null,
          aspect: g.aspect ?? "standard",
          tags: g.tags ?? [],
          isActive: g.isActive ?? true,
          isFeatured: g.isFeatured ?? false,
          isPinned: g.isPinned ?? false,
          sortOrder: g.sortOrder ?? idx,
        })),
      }),
    ]);
    return this.getGallery();
  }

  /* ---------------- Site Settings ---------------- */
  async getSettings(): Promise<SiteSettings> {
    const row = await this.prisma.siteSettings.findUnique({ where: { id: 1 } });
    if (!row) {
      return this.saveSettings(DEFAULT_SETTINGS);
    }
    return {
      companyName: row.companyName,
      shortName: row.shortName,
      tagline: row.tagline,
      phone: row.phone,
      mobilePrimary: row.mobilePrimary,
      mobileSecondary: row.mobileSecondary,
      email: row.email,
      fullAddress: row.fullAddress,
      googleMapsUrl: row.googleMapsUrl,
      heroTitle: row.heroTitle,
      heroSubtitle: row.heroSubtitle,
    };
  }

  async saveSettings(settings: SiteSettings): Promise<SiteSettings> {
    await this.prisma.siteSettings.upsert({
      where: { id: 1 },
      update: settings,
      create: { id: 1, ...settings },
    });
    return settings;
  }
}
