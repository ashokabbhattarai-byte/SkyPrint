"use client";

import Link from "next/link";
import {
  ArrowRight,
  Image as ImageIcon,
  Layers,
  MessageSquareText,
  Settings,
  Sparkles,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import {
  useAdminGalleryQuery,
  useAdminPortfolioQuery,
  useAdminServicesQuery,
  useEnquiriesQuery,
} from "@/hooks/queries/useAdminData";

export function DashboardOverview() {
  const enquiriesQ = useEnquiriesQuery();
  const servicesQ = useAdminServicesQuery();
  const portfolioQ = useAdminPortfolioQuery();
  const galleryQ = useAdminGalleryQuery();

  const enquiries = enquiriesQ.data ?? [];
  const stats = {
    services: servicesQ.data?.length ?? 0,
    portfolio: portfolioQ.data?.length ?? 0,
    gallery: galleryQ.data?.length ?? 0,
  };
  const loading =
    enquiriesQ.isLoading ||
    servicesQ.isLoading ||
    portfolioQ.isLoading ||
    galleryQ.isLoading;
  const firstError =
    enquiriesQ.error || servicesQ.error || portfolioQ.error || galleryQ.error;
  const error =
    firstError instanceof Error ? firstError.message : "";

  const newCount = enquiries.filter((q) => q.status === "New").length;

  const cards = [
    {
      label: "Orders & Enquiries",
      value: enquiries.length,
      note: `${newCount} new pending`,
      href: "/admin/enquiries",
      icon: MessageSquareText,
      accent: "text-brand-accent",
    },
    {
      label: "Services Provided",
      value: stats.services,
      note: "Manage services & items",
      href: "/admin/services",
      icon: Layers,
      accent: "text-brand",
    },
    {
      label: "Showcase Proofs",
      value: stats.portfolio,
      note: "Selected work & specs",
      href: "/admin/showcase",
      icon: Sparkles,
      accent: "text-brand-cyan",
    },
    {
      label: "Gallery Photos",
      value: stats.gallery,
      note: "Projects, events & studio",
      href: "/admin/gallery",
      icon: ImageIcon,
      accent: "text-heading",
    },
  ];

  return (
    <AdminShell
      title="Studio Dashboard"
      subtitle="Manage incoming orders, enquiries, and dynamic content stored in Supabase PostgreSQL."
      actions={
        <Link
          href="/admin/enquiries"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-brand-action px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
        >
          <MessageSquareText className="h-4 w-4" />
          <span>Review Enquiries ({newCount})</span>
        </Link>
      }
    >
      <AdminAlert variant="error" message={error} className="mb-6" />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-xl border border-border-subtle bg-surface p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wider text-body/70 uppercase">
                  {card.label}
                </span>
                <Icon className={`h-5 w-5 ${card.accent}`} />
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-heading tabular-nums">
                {loading ? "..." : card.value}
              </p>
              <p className="mt-1 flex items-center justify-between text-xs font-medium text-brand">
                <span>{card.note}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent Enquiries + Quick Links */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-6 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-heading">
              Recent Orders &amp; Enquiries
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-brand hover:text-heading"
            >
              View All →
            </Link>
          </div>

          {loading ? (
            <AdminSkeleton variant="list" count={3} className="mt-4" />
          ) : enquiries.length === 0 ? (
            <p className="mt-4 rounded-lg bg-surface-subtle p-4 text-sm text-body/70">
              No orders or enquiries yet. Customer submissions from the website
              will appear here.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border-subtle">
              {enquiries.slice(0, 5).map((q) => (
                <div
                  key={q.id}
                  className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-heading">
                        {q.customerName}
                      </p>
                      <span className="rounded bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-brand">
                        {q.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-body/75">
                      {q.service} · {q.phone}
                    </p>
                  </div>
                  <Link
                    href="/admin/enquiries"
                    className="inline-flex min-h-[36px] shrink-0 items-center text-xs font-semibold text-brand hover:text-heading"
                  >
                    Open →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-border-subtle bg-surface p-5 sm:p-6 lg:col-span-4 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-heading">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-body/75">
              Jump straight to adding content or managing team access.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <Link
              href="/admin/services/new"
              className="inline-flex min-h-[40px] items-center justify-between rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
            >
              <span>+ Add Service</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/showcase/new"
              className="inline-flex min-h-[40px] items-center justify-between rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
            >
              <span>+ Add Showcase Proof</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/gallery/new"
              className="inline-flex min-h-[40px] items-center justify-between rounded-lg border border-border-subtle bg-surface-subtle px-3.5 py-2 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
            >
              <span>+ Add Gallery Photo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/settings"
              className="inline-flex min-h-[40px] items-center justify-between rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
            >
              <span className="inline-flex items-center gap-2">
                <Settings className="h-4 w-4 text-brand" />
                <span>Site Settings &amp; Team Accounts</span>
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
