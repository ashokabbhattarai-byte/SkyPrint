import type {
  AdminAccountSummary,
  AdminRole,
  Enquiry,
  EnquiryStatus,
  GalleryItem,
  MediaUploadResult,
  PaginatedGalleryResponse,
  PortfolioItem,
  PublicBootstrapData,
  ServiceCategory,
  SiteSettings,
} from "@/types";
import { requestJson } from "./apiClient";

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "In Production",
  "Completed",
];

export const cmsService = {
  getPublicHome(): Promise<PublicBootstrapData> {
    return requestJson<PublicBootstrapData>("/api/public/home");
  },

  /* ---------------- Enquiries ---------------- */
  getEnquiries(): Promise<Enquiry[]> {
    return requestJson<Enquiry[]>("/api/enquiries", { cache: "no-store" });
  },

  createEnquiry(input: {
    customerName: string;
    phone: string;
    service: string;
    details: string;
    source?: string;
  }): Promise<Enquiry> {
    return requestJson<Enquiry>("/api/enquiries", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  updateEnquiry(
    id: string,
    patch: {
      status?: EnquiryStatus;
      notes?: string;
      isPinned?: boolean;
      tags?: string[];
    }
  ): Promise<Enquiry[]> {
    return requestJson<Enquiry[]>(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
  },

  deleteEnquiry(id: string): Promise<Enquiry[]> {
    return requestJson<Enquiry[]>(`/api/enquiries/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },

  /* ---------------- Services ---------------- */
  getServices(activeOnly = false): Promise<ServiceCategory[]> {
    const q = activeOnly ? "?activeOnly=true" : "";
    return requestJson<ServiceCategory[]>(`/api/services${q}`);
  },

  saveServices(items: ServiceCategory[]): Promise<ServiceCategory[]> {
    return requestJson<ServiceCategory[]>("/api/services", {
      method: "PUT",
      body: JSON.stringify(items),
    });
  },

  /* ---------------- Showcase / Portfolio ---------------- */
  getPortfolio(activeOnly = false): Promise<PortfolioItem[]> {
    const q = activeOnly ? "?activeOnly=true" : "";
    return requestJson<PortfolioItem[]>(`/api/portfolio${q}`);
  },

  savePortfolio(items: PortfolioItem[]): Promise<PortfolioItem[]> {
    return requestJson<PortfolioItem[]>("/api/portfolio", {
      method: "PUT",
      body: JSON.stringify(items),
    });
  },

  /* ---------------- Gallery ---------------- */
  getGallery(activeOnly = false): Promise<GalleryItem[]> {
    const q = activeOnly ? "?activeOnly=true" : "";
    return requestJson<GalleryItem[]>(`/api/gallery${q}`);
  },

  getGalleryPaginated(params: {
    activeOnly?: boolean;
    category?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<PaginatedGalleryResponse> {
    const sp = new URLSearchParams();
    if (params.activeOnly) sp.set("activeOnly", "true");
    if (params.category && params.category !== "All") {
      sp.set("category", params.category);
    }
    if (params.search?.trim()) sp.set("search", params.search.trim());
    sp.set("limit", String(params.limit ?? 50));
    sp.set("offset", String(params.offset ?? 0));
    return requestJson<PaginatedGalleryResponse>(
      `/api/gallery/paginated?${sp.toString()}`
    );
  },

  saveGallery(items: GalleryItem[]): Promise<GalleryItem[]> {
    return requestJson<GalleryItem[]>("/api/gallery", {
      method: "PUT",
      body: JSON.stringify(items),
    });
  },

  /* ---------------- Site Settings ---------------- */
  getSettings(): Promise<SiteSettings> {
    return requestJson<SiteSettings>("/api/settings");
  },

  saveSettings(settings: SiteSettings): Promise<SiteSettings> {
    return requestJson<SiteSettings>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    });
  },

  /* ---------------- Team Users ---------------- */
  getTeamUsers(): Promise<AdminAccountSummary[]> {
    return requestJson<AdminAccountSummary[]>("/api/auth/users");
  },

  createTeamUser(payload: {
    name: string;
    email: string;
    password: string;
    role: AdminRole;
  }): Promise<AdminAccountSummary> {
    return requestJson<AdminAccountSummary>("/api/auth/users", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateTeamUser(
    id: string,
    payload: {
      name?: string;
      role?: AdminRole;
      isActive?: boolean;
      password?: string;
    }
  ): Promise<AdminAccountSummary> {
    return requestJson<AdminAccountSummary>(
      `/api/auth/users/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    );
  },

  deleteTeamUser(id: string): Promise<{ ok: true }> {
    return requestJson<{ ok: true }>(
      `/api/auth/users/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
  },

  /* ---------------- Media Storage ---------------- */
  async uploadImage(
    file: File | Blob,
    folder: "gallery" | "services" | "showcase" | "general" = "general"
  ): Promise<MediaUploadResult> {
    const formData = new FormData();
    formData.append(
      "file",
      file,
      file instanceof File ? file.name : "upload.webp"
    );

    const res = await fetch(
      `/api/media/upload?folder=${encodeURIComponent(folder)}`,
      {
        method: "POST",
        credentials: "include",
        body: formData,
      }
    );

    if (!res.ok) {
      let message = `Upload failed (${res.status})`;
      try {
        const body = (await res.json()) as { message?: string | string[] };
        if (Array.isArray(body.message)) message = body.message.join(", ");
        else if (body.message) message = body.message;
      } catch {
        // ignore JSON parse errors
      }
      const err = new Error(message) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }

    return (await res.json()) as MediaUploadResult;
  },

  deleteMedia(url: string): Promise<{ ok: true }> {
    return requestJson<{ ok: true }>("/api/media", {
      method: "DELETE",
      body: JSON.stringify({ url }),
    });
  },

  async uploadPendingImageIfNeeded(
    imageValue: string,
    folder: "gallery" | "services" | "showcase" | "general" = "general"
  ): Promise<string> {
    if (!imageValue.startsWith("data:image/")) {
      return imageValue;
    }
    const res = await fetch(imageValue);
    const blob = await res.blob();
    const uploaded = await this.uploadImage(blob, folder);
    return uploaded.url;
  },
};
