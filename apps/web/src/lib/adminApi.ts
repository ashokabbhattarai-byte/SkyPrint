import type {
  Enquiry,
  EnquiryStatus,
  GalleryItem,
  PortfolioItem,
  ServiceCategory,
  SiteSettings,
} from "@/types";

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    cache: "no-store",
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = (await res.json()) as { message?: string; error?: string };
      message = err.message || err.error || message;
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

/* ---------------- Orders & Enquiries ---------------- */
export function fetchEnquiries(): Promise<Enquiry[]> {
  return requestJson<Enquiry[]>("/api/enquiries");
}

export function createEnquiryApi(input: {
  customerName: string;
  phone: string;
  service: string;
  details: string;
}): Promise<Enquiry> {
  return requestJson<Enquiry>("/api/enquiries", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateEnquiryApi(
  id: string,
  patch: { status?: EnquiryStatus; notes?: string }
): Promise<Enquiry[]> {
  return requestJson<Enquiry[]>(`/api/enquiries/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export function deleteEnquiryApi(id: string): Promise<Enquiry[]> {
  return requestJson<Enquiry[]>(`/api/enquiries/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

/* ---------------- Services ---------------- */
export function fetchServices(): Promise<ServiceCategory[]> {
  return requestJson<ServiceCategory[]>("/api/services");
}

export function saveServicesApi(
  items: ServiceCategory[]
): Promise<ServiceCategory[]> {
  return requestJson<ServiceCategory[]>("/api/services", {
    method: "PUT",
    body: JSON.stringify(items),
  });
}

/* ---------------- Showcase / Portfolio ---------------- */
export function fetchPortfolio(): Promise<PortfolioItem[]> {
  return requestJson<PortfolioItem[]>("/api/portfolio");
}

export function savePortfolioApi(
  items: PortfolioItem[]
): Promise<PortfolioItem[]> {
  return requestJson<PortfolioItem[]>("/api/portfolio", {
    method: "PUT",
    body: JSON.stringify(items),
  });
}

/* ---------------- Gallery ---------------- */
export function fetchGallery(): Promise<GalleryItem[]> {
  return requestJson<GalleryItem[]>("/api/gallery");
}

export function saveGalleryApi(items: GalleryItem[]): Promise<GalleryItem[]> {
  return requestJson<GalleryItem[]>("/api/gallery", {
    method: "PUT",
    body: JSON.stringify(items),
  });
}

/* ---------------- Site Settings ---------------- */
export function fetchSettings(): Promise<SiteSettings> {
  return requestJson<SiteSettings>("/api/settings");
}

export function saveSettingsApi(settings: SiteSettings): Promise<SiteSettings> {
  return requestJson<SiteSettings>("/api/settings", {
    method: "PUT",
    body: JSON.stringify(settings),
  });
}

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "In Production",
  "Completed",
];
