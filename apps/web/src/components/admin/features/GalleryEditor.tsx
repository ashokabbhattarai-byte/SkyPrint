"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Maximize2, Pin } from "lucide-react";
import { toast } from "sonner";
import type { GalleryItem } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFormActions } from "@/components/admin/ui/AdminFormActions";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ui/ImageUploadField";
import {
  useAdminGalleryQuery,
  useSaveGalleryMutation,
} from "@/hooks/queries/useAdminData";
import { cn } from "@/lib/utils";

const SUGGESTED_CATEGORIES = [
  "Major Projects",
  "Events & Festivals",
  "Client Work",
  "Studio & Team",
  "Other",
];

interface GalleryEditorProps {
  photoId?: string;
}

export function GalleryEditor({ photoId }: GalleryEditorProps) {
  const router = useRouter();
  const isNew = !photoId || photoId === "new";
  const {
    data: items = [],
    isLoading,
    error: queryError,
  } = useAdminGalleryQuery();
  const saveMutation = useSaveGalleryMutation();

  const existing = !isNew ? items.find((i) => i.id === photoId) ?? null : null;

  const [draft, setDraft] = useState<GalleryItem | null>(() =>
    isNew
      ? {
          id: `gallery-${Date.now()}`,
          title: "",
          category: "",
          image: "",
          caption: "",
          spec: "",
          aspect: "standard",
          tags: [],
          isActive: true,
          isPinned: false,
        }
      : null
  );

  const [tagsText, setTagsText] = useState<string | null>(isNew ? "" : null);
  const [actionError, setActionError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);

  const current: GalleryItem | null = draft ?? existing;
  const currentTagsText =
    tagsText !== null ? tagsText : (existing?.tags ?? []).join(", ");

  const updateCurrent = (patch: Partial<GalleryItem>) => {
    if (!current) return;
    setDraft({ ...current, ...patch });
  };

  const parsedTags = currentTagsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setActionError("");

    if (!current.image.trim()) {
      setActionError("Please upload or paste a photo before saving.");
      toast.error("Please upload or paste a photo before saving.");
      return;
    }

    setConfirmOpen(true);
  };

  const executeSave = async () => {
    if (!current) return;
    setActionError("");

    const nextItem: GalleryItem = {
      ...current,
      title: current.title.trim(),
      category: current.category.trim() || "General",
      caption: current.caption.trim(),
      spec: current.spec?.trim() || undefined,
      tags: parsedTags,
    };

    const exists = items.some((i) => i.id === nextItem.id);
    const nextList = exists
      ? items.map((i) => (i.id === nextItem.id ? nextItem : i))
      : [nextItem, ...items];

    try {
      await saveMutation.mutateAsync(nextList);
      setConfirmOpen(false);
      toast.success(
        isNew ? "Photo added to gallery." : "Gallery photo updated."
      );
      router.push("/admin/gallery");
    } catch (err: unknown) {
      setConfirmOpen(false);
      const errMsg =
        err instanceof Error ? err.message : "Failed to save gallery photo.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  return (
    <AdminShell
      title={
        isNew
          ? "Add Gallery Photo"
          : `Edit Photo${current?.title ? `: ${current.title}` : ""}`
      }
      subtitle="Drop a photo, optionally add details, and check the live preview."
      actions={
        <Link
          href="/admin/gallery"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-border-subtle bg-surface px-3.5 py-2 text-sm font-semibold text-heading hover:border-brand hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Gallery</span>
        </Link>
      }
      toolbar={error ? <AdminAlert variant="error" message={error} /> : undefined}
    >
      {!isNew && isLoading ? (
        <AdminSkeleton variant="form" />
      ) : !current ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
          <p className="text-sm font-medium text-heading">
            Gallery photo not found.
          </p>
          <Link
            href="/admin/gallery"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Studio Gallery</span>
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSaveRequest}
          className="grid grid-cols-1 gap-6 xl:grid-cols-12"
        >
          {/* Left Column: Clean 2-Step Form */}
          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
              <ImageUploadField
                label="Upload Photo"
                value={current.image}
                onChange={(image) => updateCurrent({ image })}
              />
            </section>

            <section className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  Details &amp; Visibility{" "}
                  <span className="text-xs font-normal text-body/60">
                    (All fields below are optional)
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Title
                  </label>
                  <input
                    type="text"
                    value={current.title}
                    onChange={(e) => updateCurrent({ title: e.target.value })}
                    placeholder="e.g. Dashain Wishes, Client Project..."
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Category / Label
                  </label>
                  <select
                    value={
                      SUGGESTED_CATEGORIES.slice(0, -1).includes(
                        current.category
                      )
                        ? current.category
                        : current.category
                          ? "Other"
                          : ""
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "Other") {
                        updateCurrent({ category: "Other" });
                      } else {
                        updateCurrent({ category: val });
                      }
                    }}
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  >
                    <option value="">General (No Category)</option>
                    {SUGGESTED_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  {(current.category === "Other" ||
                    (current.category !== "" &&
                      !SUGGESTED_CATEGORIES.slice(0, -1).includes(
                        current.category
                      ))) && (
                    <input
                      type="text"
                      value={current.category === "Other" ? "" : current.category}
                      onChange={(e) =>
                        updateCurrent({ category: e.target.value })
                      }
                      placeholder="Type custom category (e.g. Festival Wishes)..."
                      className="mt-2 min-h-[40px] w-full rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-base text-body sm:text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Subtitle / Event / Client
                  </label>
                  <input
                    type="text"
                    value={current.spec ?? ""}
                    onChange={(e) => updateCurrent({ spec: e.target.value })}
                    placeholder="e.g. Birtamode · 2083"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={currentTagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="festival, project, highlight"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={current.caption}
                  onChange={(e) => updateCurrent({ caption: e.target.value })}
                  placeholder="Optional note or story behind this photo..."
                  className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-heading">
                  <input
                    type="checkbox"
                    checked={current.aspect === "wide"}
                    onChange={(e) =>
                      updateCurrent({
                        aspect: e.target.checked ? "wide" : "standard",
                      })
                    }
                    className="h-4 w-4 rounded accent-brand"
                  />
                  <span>Wide Tile (Span 2 Columns)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-heading">
                  <input
                    type="checkbox"
                    checked={current.isActive !== false}
                    onChange={(e) =>
                      updateCurrent({ isActive: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-brand"
                  />
                  <span>Visible on Public Site</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-heading">
                  <input
                    type="checkbox"
                    checked={Boolean(current.isPinned)}
                    onChange={(e) =>
                      updateCurrent({ isPinned: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-brand"
                  />
                  <span>Pin to Top</span>
                </label>
              </div>

              <AdminFormActions
                saving={saveMutation.isPending}
                saveLabel={isNew ? "Add Photo" : "Save Changes"}
                onCancel={() => router.push("/admin/gallery")}
              />
            </section>
          </div>

          {/* Right Column: Live Card Preview */}
          <aside className="xl:col-span-5">
            <div className="space-y-3 xl:sticky xl:top-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-heading uppercase">
                  Live Card Preview
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-body/70">
                  {current.isActive !== false ? (
                    <>
                      <Eye className="h-3 w-3 text-emerald-600" />
                      <span>Publicly Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3 w-3 text-slate-500" />
                      <span>Hidden Draft</span>
                    </>
                  )}
                </span>
              </div>

              <article
                className={cn(
                  "overflow-hidden rounded-xl border bg-surface shadow-sm",
                  current.isPinned
                    ? "border-brand-accent/60 ring-1 ring-brand-accent/20"
                    : "border-border-subtle",
                  current.isActive === false && "opacity-75"
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  {current.image ? (
                    <Image
                      src={current.image}
                      alt={current.title || "Gallery preview"}
                      fill
                      unoptimized={current.image.startsWith("data:")}
                      sizes="(max-width: 1280px) 100vw, 480px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-body/50">
                      Upload a photo on the left to preview
                    </div>
                  )}

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    {current.isPinned && (
                      <span className="inline-flex items-center gap-1 rounded bg-brand-accent px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        <Pin className="h-2.5 w-2.5" /> Pinned
                      </span>
                    )}
                    {current.aspect === "wide" && (
                      <span className="inline-flex items-center gap-1 rounded bg-surface-navy/85 px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        <Maximize2 className="h-3 w-3 text-brand-cyan" /> Wide
                      </span>
                    )}
                  </div>
                </div>

                {(current.category ||
                  current.title ||
                  current.spec ||
                  current.caption ||
                  parsedTags.length > 0) && (
                  <div className="p-5">
                    {current.category && (
                      <span className="text-[11px] font-bold text-brand uppercase">
                        {current.category}
                      </span>
                    )}
                    {current.title && (
                      <h3 className="mt-1 font-display text-lg font-bold text-heading">
                        {current.title}
                      </h3>
                    )}
                    {current.spec && (
                      <p className="mt-0.5 text-xs font-medium text-body/70">
                        {current.spec}
                      </p>
                    )}
                    {current.caption && (
                      <p className="mt-2 text-sm leading-relaxed text-body/80">
                        {current.caption}
                      </p>
                    )}

                    {parsedTags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border-subtle pt-3">
                        {parsedTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-brand/8 px-2 py-0.5 text-[11px] font-semibold text-brand"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </article>
            </div>
          </aside>
        </form>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void executeSave()}
        title={isNew ? "Add Photo to Gallery?" : "Save Gallery Photo?"}
        description={
          isNew
            ? `Publish "${current?.title || "this photo"}" to the gallery?`
            : `Save updates to "${current?.title || "this photo"}"?`
        }
        confirmLabel={isNew ? "Add Photo" : "Save Changes"}
        loading={saveMutation.isPending}
      />
    </AdminShell>
  );
}
