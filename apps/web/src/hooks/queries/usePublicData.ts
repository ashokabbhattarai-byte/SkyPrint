"use client";

import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { PublicBootstrapData } from "@/types";
import { COMPANY_INFO } from "@/data/company";
import { GALLERY_ITEMS } from "@/data/gallery";
import { PORTFOLIO_ITEMS } from "@/data/portfolio";
import { SERVICES } from "@/data/services";
import { cmsService } from "@/services/cms.service";
import { cmsKeys } from "./queryKeys";

const PUBLIC_STALE_TIME = 5 * 60 * 1000;

const FALLBACK_HOME: PublicBootstrapData = {
  services: SERVICES,
  portfolio: PORTFOLIO_ITEMS,
  gallery: GALLERY_ITEMS,
  settings: {
    companyName: COMPANY_INFO.name,
    shortName: COMPANY_INFO.shortName,
    tagline: COMPANY_INFO.tagline,
    phone: COMPANY_INFO.phone,
    mobilePrimary: COMPANY_INFO.mobilePrimary,
    mobileSecondary: COMPANY_INFO.mobileSecondary,
    email: COMPANY_INFO.email,
    fullAddress: COMPANY_INFO.fullAddress,
    googleMapsUrl: COMPANY_INFO.googleMapsUrl,
    heroTitle: "Turning Ideas Into Impressions.",
    heroSubtitle:
      "Flex banners, visiting cards, LED signboards, packaging and custom gifts: designed, printed and finished under one roof.",
  },
};

export function usePublicHomeQuery() {
  const qc = useQueryClient();

  return useQuery({
    queryKey: cmsKeys.publicHome(),
    staleTime: PUBLIC_STALE_TIME,
    queryFn: async () => {
      const data = await cmsService.getPublicHome();
      qc.setQueryData(cmsKeys.services(true), data.services);
      qc.setQueryData(cmsKeys.portfolio(true), data.portfolio);
      qc.setQueryData(cmsKeys.gallery(true), data.gallery);
      qc.setQueryData(cmsKeys.settings(), data.settings);
      return data;
    },
    placeholderData: FALLBACK_HOME,
  });
}

export function usePublicServicesQuery() {
  return useQuery({
    queryKey: cmsKeys.services(true),
    staleTime: PUBLIC_STALE_TIME,
    queryFn: () => cmsService.getServices(true),
    placeholderData: SERVICES,
  });
}

export function usePublicPortfolioQuery() {
  return useQuery({
    queryKey: cmsKeys.portfolio(true),
    staleTime: PUBLIC_STALE_TIME,
    queryFn: () => cmsService.getPortfolio(true),
    placeholderData: PORTFOLIO_ITEMS,
  });
}

export function usePublicGalleryQuery() {
  return useQuery({
    queryKey: cmsKeys.gallery(true),
    staleTime: PUBLIC_STALE_TIME,
    queryFn: () => cmsService.getGallery(true),
    placeholderData: GALLERY_ITEMS,
  });
}

export function usePublicGalleryInfiniteQuery(
  category = "All",
  limit = 50
) {
  return useInfiniteQuery({
    queryKey: cmsKeys.galleryInfinite({ activeOnly: true, category, limit }),
    initialPageParam: 0,
    staleTime: PUBLIC_STALE_TIME,
    queryFn: ({ pageParam }) =>
      cmsService.getGalleryPaginated({
        activeOnly: true,
        category,
        limit,
        offset: pageParam,
      }),
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
  });
}

export function usePublicSettingsQuery() {
  return useQuery({
    queryKey: cmsKeys.settings(),
    staleTime: PUBLIC_STALE_TIME,
    queryFn: () => cmsService.getSettings(),
    placeholderData: FALLBACK_HOME.settings,
  });
}
