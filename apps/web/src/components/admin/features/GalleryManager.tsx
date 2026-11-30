"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GripVertical,
  Maximize2,
  Pin,
  Plus,
  Trash2,
} from "lucide-react";
import type { GalleryItem } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFilterBar } from "@/components/admin/ui/AdminFilterBar";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import {
  useAdminGalleryQuery,
  useSaveGalleryMutation,
} from "@/hooks/queries/useAdminData";
import { useDebounce } from "use-debounce";
import { cn } from "@/lib/utils";

type GalleryFilter = "All" | string;

export function GalleryManager() {
  const {
    data: items = [],
    isLoading: loading,
    error: queryError,
  } = useAdminGalleryQuery();
  const saveMutation = useSaveGalleryMutation();

  const [filter, setFilter] = useState<GalleryFilter>("All");
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 250);
  const [dragId, setDragId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [visibleCount, setVisibleCount] = useState(50);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [savedMsg, setSavedMsg] = useState("");
  const [actionError, setActionError] = useState("");

  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  const filtered = items.filter((item) => {
    const active = item.isActive !== false;
    if (filter === "Hidden" && active) return false;
    if (filter === "Pinned" && !item.isPinned) return false;
    if (
      filter !== "All" &&
      filter !== "Hidden" &&
      filter !== "Pinned" &&
      item.category !== filter
    ) {
      return false;
    }
    const text =
      `${item.title} ${item.category} ${item.caption} ${item.spec ?? ""} ${(item.tags ?? []).join(" ")}`.toLowerCase();
    return (
      !debouncedQuery.trim() ||
      text.includes(debouncedQuery.trim().toLowerCase())
    );
  });

  const activeCategories = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.category).filter(Boolean))),
    [items]
  );

  const filterOptions: { value: GalleryFilter; label: string; count: number }[] = [
    { value: "All", label: "All", count: items.length },
    ...activeCategories.map((c) => ({
      value: c,
      label: c,
      count: items.filter((i) => i.category === c).length,
    })),
    {
      value: "Pinned",
      label: "Pinned",
      count: items.filter((i) => i.isPinned).length,
    },
    ...(items.some((i) => i.isActive === false)
      ? [
        {
          value: "Hidden" as const,
          label: "Hidden",
          count: items.filter((i) => i.isActive === false).length,
        },
      ]
      : []),
  ];

  const persistList = async (next: GalleryItem[], msg: string) => {
    setActionError("");
    setSavedMsg("");
    const ordered = next.map((item, idx) => ({ ...item, sortOrder: idx }));
    try {
      await saveMutation.mutateAsync(ordered);
      setSavedMsg(msg);
      toast.success(msg);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to save gallery.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleReorder = (fromId: string, toId: string) => {
    if (fromId === toId) return;
    const fromIdx = items.findIndex((i) => i.id === fromId);
    const toIdx = items.findIndex((i) => i.id === toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...items];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    void persistList(next, "Gallery display order updated.");
  };

  const visibleItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => prev + 50);
        }
      },
      { rootMargin: "320px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore]);

  const handleStepMove = (id: string, delta: -1 | 1) => {
    const idx = items.findIndex((i) => i.id === id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= items.length) return;
    handleReorder(id, items[target].id);
  };

  return (
    <AdminShell
      title="Studio Gallery"
      subtitle="Showcase major projects, festival campaigns, client installations, and studio moments."
      actions={
        <Link
          href="/admin/gallery/new"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-brand-action px-4 py-2 text-sm font-semibold text-white hover:bg-brand-secondary"
        >
          <Plus className="h-4 w-4" />
          <span>Add Photo</span>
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
            searchPlaceholder="Search titles, captions, events, tags..."
          />
        </div>
      }
    >
      {loading ? (
        <AdminSkeleton variant="grid" count={6} />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-10 text-center text-sm text-body/70">
          No gallery photos match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleItems.map((item, idx) => {
            const active = item.isActive !== false;
            return (
              <article
                key={item.id}
                draggable
                onDragStart={() => setDragId(item.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragId) handleReorder(dragId, item.id);
                  setDragId(null);
                }}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-xl border bg-surface transition-all hover:shadow-lg",
                  dragId === item.id && "opacity-60 ring-2 ring-brand",
                  item.isPinned
                    ? "border-brand-accent/60"
                    : "border-border-subtle",
                  !active && "opacity-70"
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    loading={idx < 3 ? "eager" : "lazy"}
                    unoptimized={item.image.startsWith("data:")}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <span
                    title="Drag to reorder"
                    className="absolute top-2.5 left-2.5 inline-flex h-8 w-8 cursor-grab items-center justify-center rounded-md bg-white/90 text-heading shadow-xs"
                  >
                    <GripVertical className="h-4 w-4" />
                  </span>

                  {item.aspect === "wide" && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded bg-surface-navy/85 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      <Maximize2 className="h-3 w-3 text-brand-cyan" />
                      Wide
                    </span>
                  )}

                  {/* Hover Details Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-surface-navy/95 via-surface-navy/70 to-transparent p-4 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <p className="line-clamp-3 text-xs leading-relaxed text-slate-100">
                      {item.caption}
                    </p>
                    {item.tags && item.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="text-[11px] font-bold text-brand uppercase">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-heading">
                      {item.title}
                    </h3>
                    {item.spec && (
                      <p className="mt-0.5 text-xs text-body/70">{item.spec}</p>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          void persistList(
                            items.map((x) =>
                              x.id === item.id
                                ? { ...x, isPinned: !x.isPinned }
                                : x
                            ),
                            item.isPinned ? "Unpinned." : "Pinned to top."
                          )
                        }
                        title={item.isPinned ? "Unpin" : "Pin to top"}
                        className={cn(
                          "inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                          item.isPinned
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
                            items.map((x) =>
                              x.id === item.id
                                ? { ...x, isActive: !active }
                                : x
                            ),
                            active ? "Hidden from public." : "Published."
                          )
                        }
                        title={active ? "Hide" : "Show"}
                        className={cn(
                          "inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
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
                        onClick={() => handleStepMove(item.id, -1)}
                        aria-label={`Move ${item.title} earlier`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepMove(item.id, 1)}
                        aria-label={`Move ${item.title} later`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/admin/gallery/${encodeURIComponent(item.id)}`}
                        className="inline-flex min-h-[34px] items-center rounded-md bg-surface-subtle px-3 text-xs font-semibold text-heading hover:bg-brand hover:text-white"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        aria-label={`Delete ${item.title || "photo"}`}
                        className="inline-flex min-h-[34px] items-center rounded-md px-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {hasMore && (
        <div ref={sentinelRef} className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 50)}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-border-subtle bg-surface px-4 py-2 text-xs font-semibold text-heading hover:border-brand hover:text-brand"
          >
            Load Next 50 Photos ({visibleItems.length} / {filtered.length})
          </button>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void persistList(
            items.filter((x) => x.id !== deleteTarget.id),
            "Gallery photo removed."
          ).then(() => setDeleteTarget(null));
        }}
        title="Delete Gallery Photo?"
        description={`Are you sure you want to delete "${deleteTarget?.title || "this photo"}"? This action cannot be undone.`}
        confirmLabel="Delete Photo"
        variant="danger"
        loading={saveMutation.isPending}
      />
    </AdminShell>
  );
}
