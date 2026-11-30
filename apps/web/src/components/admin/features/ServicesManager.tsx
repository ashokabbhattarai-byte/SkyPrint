"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Pin,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import type { ServiceCategory } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFilterBar } from "@/components/admin/ui/AdminFilterBar";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import {
  useAdminServicesQuery,
  useSaveServicesMutation,
} from "@/hooks/queries/useAdminData";
import { useDebounce } from "use-debounce";
import { cn } from "@/lib/utils";

type ServiceFilter = "All" | "Active" | "Hidden" | "Pinned" | "Featured";

export function ServicesManager() {
  const {
    data: services = [],
    isLoading: loading,
    error: queryError,
  } = useAdminServicesQuery();
  const saveMutation = useSaveServicesMutation();

  const [filter, setFilter] = useState<ServiceFilter>("All");
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 250);
  const [dragId, setDragId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ServiceCategory | null>(
    null
  );
  const [savedMsg, setSavedMsg] = useState("");
  const [actionError, setActionError] = useState("");

  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  const filtered = services.filter((s) => {
    const active = s.isActive !== false;
    if (filter === "Active" && !active) return false;
    if (filter === "Hidden" && active) return false;
    if (filter === "Pinned" && !s.isPinned) return false;
    if (filter === "Featured" && !s.isFeatured) return false;
    const text =
      `${s.number} ${s.title} ${s.tagline} ${s.items.join(" ")} ${(s.tags ?? []).join(" ")}`.toLowerCase();
    return (
      !debouncedQuery.trim() ||
      text.includes(debouncedQuery.trim().toLowerCase())
    );
  });

  const filterOptions: { value: ServiceFilter; label: string; count: number }[] = [
    { value: "All", label: "All", count: services.length },
    {
      value: "Active",
      label: "Active",
      count: services.filter((s) => s.isActive !== false).length,
    },
    {
      value: "Hidden",
      label: "Hidden",
      count: services.filter((s) => s.isActive === false).length,
    },
    {
      value: "Pinned",
      label: "Pinned",
      count: services.filter((s) => s.isPinned).length,
    },
    {
      value: "Featured",
      label: "Featured",
      count: services.filter((s) => s.isFeatured).length,
    },
  ];

  const persistList = async (next: ServiceCategory[], msg: string) => {
    setActionError("");
    setSavedMsg("");
    const ordered = next.map((item, idx) => ({ ...item, sortOrder: idx }));
    try {
      await saveMutation.mutateAsync(ordered);
      setSavedMsg(msg);
      toast.success(msg);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to save changes.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleReorder = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromIdx = services.findIndex((s) => s.id === fromId);
    const toIdx = services.findIndex((s) => s.id === toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...services];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    void persistList(next, "Service order updated.");
  };

  const handleStepMove = (id: string, delta: -1 | 1) => {
    const idx = services.findIndex((s) => s.id === id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= services.length) return;
    handleReorder(id, services[target].id);
  };

  return (
    <AdminShell
      title="Services"
      subtitle="Manage the list of services provided, drag cards to reorder, and toggle Pin / Featured / Visibility."
      actions={
        <Link
          href="/admin/services/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-brand-action px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service</span>
        </Link>
      }
      toolbar={
        <div className="space-y-3">
          <AdminAlert variant="error" message={error} />
          <AdminAlert variant="success" message={savedMsg} />
          <AdminFilterBar
            options={filterOptions}
            activeValue={filter}
            onSelect={setFilter}
            searchValue={query}
            onSearchChange={setQuery}
            searchPlaceholder="Search services, items, tags..."
          />
        </div>
      }
    >
      {loading ? (
        <AdminSkeleton variant="grid" count={4} />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-10 text-center text-sm text-body/70">
          No services match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => {
            const active = s.isActive !== false;
            return (
              <article
                key={s.id}
                draggable
                onDragStart={() => setDragId(s.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragId) handleReorder(dragId, s.id);
                  setDragId(null);
                }}
                className={cn(
                  "group relative flex flex-col justify-between overflow-hidden rounded-xl border bg-surface p-5 transition-all hover:shadow-md",
                  dragId === s.id && "opacity-60 ring-2 ring-brand",
                  s.isPinned ? "border-brand-accent/60" : "border-border-subtle",
                  !active && "opacity-70"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      unoptimized={s.image.startsWith("data:")}
                      sizes="96px"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-brand uppercase">
                        Dept {s.number} · {s.items.length} products
                      </span>
                      <span
                        title="Drag to reorder"
                        className="cursor-grab text-slate-400 hover:text-heading"
                      >
                        <GripVertical className="h-4 w-4" />
                      </span>
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-heading">
                      {s.title}
                    </h3>
                    <p className="text-xs font-medium text-body/70">
                      {s.tagline}
                    </p>
                  </div>
                </div>

                {/* Hover-expanded details */}
                <p className="mt-3 line-clamp-2 text-sm text-body/80 group-hover:line-clamp-none">
                  {s.description}
                </p>

                {s.items.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {s.items.slice(0, 4).map((item) => (
                      <span
                        key={item}
                        className="rounded bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-heading"
                      >
                        {item}
                      </span>
                    ))}
                    {s.items.length > 4 && (
                      <span className="px-1.5 py-0.5 text-[11px] font-semibold text-brand">
                        +{s.items.length - 4} more
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        void persistList(
                          services.map((x) =>
                            x.id === s.id ? { ...x, isPinned: !x.isPinned } : x
                          ),
                          s.isPinned ? "Unpinned." : "Pinned to top."
                        )
                      }
                      title={s.isPinned ? "Unpin" : "Pin to top"}
                      className={cn(
                        "inline-flex h-9 w-9 items-center justify-center rounded-md border text-xs transition-colors",
                        s.isPinned
                          ? "border-brand-accent bg-brand-accent text-white"
                          : "border-border-subtle bg-surface-subtle text-slate-500 hover:text-heading"
                      )}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void persistList(
                          services.map((x) =>
                            x.id === s.id
                              ? { ...x, isFeatured: !x.isFeatured }
                              : x
                          ),
                          "Updated featured status."
                        )
                      }
                      title={
                        s.isFeatured ? "Featured on Home" : "Feature on Home"
                      }
                      className={cn(
                        "inline-flex h-9 w-9 items-center justify-center rounded-md border text-xs transition-colors",
                        s.isFeatured
                          ? "border-brand bg-brand text-white"
                          : "border-border-subtle bg-surface-subtle text-slate-500 hover:text-heading"
                      )}
                    >
                      <Star className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void persistList(
                          services.map((x) =>
                            x.id === s.id ? { ...x, isActive: !active } : x
                          ),
                          active ? "Hidden from public site." : "Published."
                        )
                      }
                      title={active ? "Hide from public" : "Show on public"}
                      className={cn(
                        "inline-flex h-9 w-9 items-center justify-center rounded-md border text-xs transition-colors",
                        active
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-100 text-slate-500"
                      )}
                    >
                      {active ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepMove(s.id, -1)}
                      aria-label={`Move ${s.title} up`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStepMove(s.id, 1)}
                      aria-label={`Move ${s.title} down`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/services/${encodeURIComponent(s.id)}`}
                      className="inline-flex min-h-[36px] items-center rounded-md bg-surface-subtle px-3 text-xs font-semibold text-heading hover:bg-brand hover:text-white"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(s)}
                      aria-label={`Delete ${s.title}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void persistList(
            services.filter((x) => x.id !== deleteTarget.id),
            "Service removed."
          ).then(() => setDeleteTarget(null));
        }}
        title="Delete Service?"
        description={`Are you sure you want to delete "${deleteTarget?.title ?? "this service"}"? This action cannot be undone.`}
        confirmLabel="Delete Service"
        variant="danger"
        loading={saveMutation.isPending}
      />
    </AdminShell>
  );
}
