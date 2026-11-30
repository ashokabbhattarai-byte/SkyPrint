export interface ServiceCategory {
  id: string;
  number: string;
  title: string;
  tagline: string;
  description: string;
  image: string;
  accent: "blue" | "cyan" | "orange" | "deep";
  layoutVariant: "wide" | "tall" | "square";
  items: string[];
  tags?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  isPinned?: boolean;
  sortOrder?: number;
}

export type PortfolioCategory =
  | "All"
  | "Large Format & Flex"
  | "Print & Stationery"
  | "Signboards & LED"
  | "Packaging"
  | "Promotional";

export interface PortfolioItem {
  id: string;
  title: string;
  category: Exclude<PortfolioCategory, "All">;
  image: string;
  finishSpec: string;
  dimensions: string;
  description: string;
  isRepresentativeSample: boolean;
  tags?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  isPinned?: boolean;
  sortOrder?: number;
}

export interface PrintingStage {
  id: string;
  step: string;
  label: string;
  heading: string;
  supportingText: string;
  progressStart: number;
  progressEnd: number;
  inkChannels: ("C" | "M" | "Y" | "K")[];
  points?: string[];
  quoteService?: string;
}

export interface CapabilityItem {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  specs: string[];
  image: string;
}

export type GalleryCategory = string;

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, "All">;
  image: string;
  caption: string;
  spec?: string;
  aspect?: "wide" | "standard";
  tags?: string[];
  isActive?: boolean;
  isFeatured?: boolean;
  isPinned?: boolean;
  sortOrder?: number;
}

export interface PaginatedGalleryResponse {
  items: GalleryItem[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
  nextOffset: number | null;
}

export type EnquiryStatus = "New" | "Contacted" | "In Production" | "Completed";

export interface Enquiry {
  id: string;
  customerName: string;
  phone: string;
  service: string;
  details: string;
  status: EnquiryStatus;
  source?: string;
  isPinned?: boolean;
  tags?: string[];
  createdAt: string;
  updatedAt?: string;
  notes?: string;
}

export interface SiteSettings {
  companyName: string;
  shortName: string;
  tagline: string;
  phone: string;
  mobilePrimary: string;
  mobileSecondary: string;
  email: string;
  fullAddress: string;
  googleMapsUrl: string;
  heroTitle: string;
  heroSubtitle: string;
}

export type AdminRole = "Owner" | "Admin" | "Editor";

export interface AdminUser {
  id?: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface AdminAccountSummary {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface MediaUploadResult {
  url: string;
  path: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalSizeBytes: number;
  savingsPercent: number;
}

export interface PublicBootstrapData {
  services: ServiceCategory[];
  portfolio: PortfolioItem[];
  gallery: GalleryItem[];
  settings: SiteSettings;
}
