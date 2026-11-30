"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AdminRole,
  Enquiry,
  EnquiryStatus,
  GalleryItem,
  PortfolioItem,
  ServiceCategory,
  SiteSettings,
} from "@/types";
import { cmsService } from "@/services/cms.service";
import { cmsKeys } from "./queryKeys";

/* ---------------- Enquiries ---------------- */
export function useEnquiriesQuery() {
  return useQuery({
    queryKey: cmsKeys.enquiries(),
    queryFn: () => cmsService.getEnquiries(),
    staleTime: 15 * 1000,
  });
}

export function useCreateEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      customerName: string;
      phone: string;
      service: string;
      details: string;
      source?: string;
    }) => cmsService.createEnquiry(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cmsKeys.enquiries() });
    },
  });
}

export function useUpdateEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      patch,
    }: {
      id: string;
      patch: {
        status?: EnquiryStatus;
        notes?: string;
        isPinned?: boolean;
        tags?: string[];
      };
    }) => cmsService.updateEnquiry(id, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: cmsKeys.enquiries() });
      const previous = qc.getQueryData<Enquiry[]>(cmsKeys.enquiries());
      if (previous) {
        qc.setQueryData<Enquiry[]>(
          cmsKeys.enquiries(),
          previous.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          )
        );
      }
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) {
        qc.setQueryData(cmsKeys.enquiries(), ctx.previous);
      }
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: cmsKeys.enquiries() });
    },
  });
}

export function useDeleteEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cmsService.deleteEnquiry(id),
    onSuccess: (next) => {
      qc.setQueryData(cmsKeys.enquiries(), next);
    },
  });
}

/* ---------------- Services ---------------- */
export function useAdminServicesQuery() {
  return useQuery({
    queryKey: cmsKeys.services(false),
    queryFn: () => cmsService.getServices(false),
  });
}

export function useSaveServicesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: ServiceCategory[]) => cmsService.saveServices(items),
    onSuccess: (saved) => {
      qc.setQueryData(cmsKeys.services(false), saved);
      void qc.invalidateQueries({ queryKey: cmsKeys.all });
    },
  });
}

/* ---------------- Showcase / Portfolio ---------------- */
export function useAdminPortfolioQuery() {
  return useQuery({
    queryKey: cmsKeys.portfolio(false),
    queryFn: () => cmsService.getPortfolio(false),
  });
}

export function useSavePortfolioMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: PortfolioItem[]) => cmsService.savePortfolio(items),
    onSuccess: (saved) => {
      qc.setQueryData(cmsKeys.portfolio(false), saved);
      void qc.invalidateQueries({ queryKey: cmsKeys.all });
    },
  });
}

/* ---------------- Gallery ---------------- */
export function useAdminGalleryQuery() {
  return useQuery({
    queryKey: cmsKeys.gallery(false),
    queryFn: () => cmsService.getGallery(false),
  });
}

export function useSaveGalleryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: GalleryItem[]) => cmsService.saveGallery(items),
    onSuccess: (saved) => {
      qc.setQueryData(cmsKeys.gallery(false), saved);
      void qc.invalidateQueries({ queryKey: cmsKeys.all });
    },
  });
}

/* ---------------- Site Settings ---------------- */
export function useAdminSettingsQuery() {
  return useQuery({
    queryKey: cmsKeys.settings(),
    queryFn: () => cmsService.getSettings(),
  });
}

export function useSaveSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: SiteSettings) => cmsService.saveSettings(settings),
    onSuccess: (saved) => {
      qc.setQueryData(cmsKeys.settings(), saved);
      void qc.invalidateQueries({ queryKey: cmsKeys.all });
    },
  });
}

/* ---------------- Team Users ---------------- */
export function useAdminUsersQuery(enabled = true) {
  return useQuery({
    queryKey: cmsKeys.users(),
    queryFn: () => cmsService.getTeamUsers(),
    enabled,
  });
}

export function useCreateUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      email: string;
      password: string;
      role: AdminRole;
    }) => cmsService.createTeamUser(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cmsKeys.users() });
    },
  });
}

export function useUpdateUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        name?: string;
        role?: AdminRole;
        isActive?: boolean;
        password?: string;
      };
    }) => cmsService.updateTeamUser(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cmsKeys.users() });
    },
  });
}

export function useDeleteUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cmsService.deleteTeamUser(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: cmsKeys.users() });
    },
  });
}
