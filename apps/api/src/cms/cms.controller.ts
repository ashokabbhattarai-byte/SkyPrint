import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from "@nestjs/common";
import { IsArray, IsBoolean, IsIn, IsOptional, IsString, MinLength } from "class-validator";
import type {
  EnquiryStatus,
  GalleryItem,
  PortfolioItem,
  ServiceCategory,
  SiteSettings,
} from "@skyprint/shared";
import { AdminAuthGuard } from "../auth/admin-auth.guard";
import { Roles, RolesGuard } from "../auth/roles.guard";
import { CmsService } from "./cms.service";

class CreateEnquiryDto {
  @IsString()
  @MinLength(1)
  customerName!: string;

  @IsString()
  @MinLength(1)
  phone!: string;

  @IsString()
  @MinLength(1)
  service!: string;

  @IsString()
  details!: string;

  @IsOptional()
  @IsString()
  source?: string;
}

class UpdateEnquiryDto {
  @IsOptional()
  @IsIn(["New", "Contacted", "In Production", "Completed"])
  status?: EnquiryStatus;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

@Controller()
export class CmsController {
  constructor(private readonly cms: CmsService) {}

  @Get("health")
  health() {
    return this.cms.health();
  }

  /* ---------------- Aggregated Public Bootstrap ---------------- */
  @Get("public/home")
  @Header("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  getPublicBootstrap() {
    return this.cms.getPublicBootstrap();
  }

  /* ---------------- Orders & Enquiries ---------------- */
  @Get("enquiries")
  @UseGuards(AdminAuthGuard)
  getEnquiries() {
    return this.cms.getEnquiries();
  }

  @Post("enquiries")
  createEnquiry(@Body() dto: CreateEnquiryDto) {
    return this.cms.createEnquiry(dto);
  }

  @Patch("enquiries/:id")
  @UseGuards(AdminAuthGuard)
  updateEnquiry(@Param("id") id: string, @Body() dto: UpdateEnquiryDto) {
    return this.cms.updateEnquiry(id, dto);
  }

  @Delete("enquiries/:id")
  @UseGuards(AdminAuthGuard)
  deleteEnquiry(@Param("id") id: string) {
    return this.cms.deleteEnquiry(id);
  }

  /* ---------------- Services ---------------- */
  @Get("services")
  @Header("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  getServices(@Query("activeOnly") activeOnly?: string) {
    return this.cms.getServices(activeOnly === "true");
  }

  @Put("services")
  @UseGuards(AdminAuthGuard)
  saveServices(@Body() items: ServiceCategory[]) {
    return this.cms.saveServices(items);
  }

  /* ---------------- Portfolio / Showcase ---------------- */
  @Get("portfolio")
  @Header("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  getPortfolio(@Query("activeOnly") activeOnly?: string) {
    return this.cms.getPortfolio(activeOnly === "true");
  }

  @Put("portfolio")
  @UseGuards(AdminAuthGuard)
  savePortfolio(@Body() items: PortfolioItem[]) {
    return this.cms.savePortfolio(items);
  }

  /* ---------------- Gallery ---------------- */
  @Get("gallery")
  @Header("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  getGallery(@Query("activeOnly") activeOnly?: string) {
    return this.cms.getGallery(activeOnly === "true");
  }

  @Get("gallery/paginated")
  @Header("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  getGalleryPaginated(
    @Query("activeOnly") activeOnly?: string,
    @Query("category") category?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 50;
    const parsedOffset = offset ? Number.parseInt(offset, 10) : 0;
    return this.cms.getGalleryPaginated({
      activeOnly: activeOnly === "true",
      category,
      search,
      limit: Number.isFinite(parsedLimit) ? parsedLimit : 50,
      offset: Number.isFinite(parsedOffset) ? parsedOffset : 0,
    });
  }

  @Put("gallery")
  @UseGuards(AdminAuthGuard)
  saveGallery(@Body() items: GalleryItem[]) {
    return this.cms.saveGallery(items);
  }

  /* ---------------- Site Settings ---------------- */
  @Get("settings")
  @Header("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300")
  getSettings() {
    return this.cms.getSettings();
  }

  @Put("settings")
  @UseGuards(AdminAuthGuard, RolesGuard)
  @Roles("Owner", "Admin")
  saveSettings(@Body() settings: SiteSettings) {
    return this.cms.saveSettings(settings);
  }
}
