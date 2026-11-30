export const cmsKeys = {
  all: ["cms"] as const,
  publicHome: () => [...cmsKeys.all, "publicHome"] as const,
  enquiries: () => [...cmsKeys.all, "enquiries"] as const,
  services: (activeOnly = false) =>
    [...cmsKeys.all, "services", { activeOnly }] as const,
  portfolio: (activeOnly = false) =>
    [...cmsKeys.all, "portfolio", { activeOnly }] as const,
  gallery: (activeOnly = false) =>
    [...cmsKeys.all, "gallery", { activeOnly }] as const,
  galleryInfinite: (params: {
    activeOnly: boolean;
    category?: string;
    search?: string;
    limit: number;
  }) => [...cmsKeys.all, "gallery", "infinite", params] as const,
  settings: () => [...cmsKeys.all, "settings"] as const,
  users: () => [...cmsKeys.all, "users"] as const,
};
