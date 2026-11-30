"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Move,
  Pin,
  RotateCcw,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import type { ServiceCategory } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFormActions } from "@/components/admin/ui/AdminFormActions";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ui/ImageUploadField";
import {
  useAdminServicesQuery,
  useSaveServicesMutation,
} from "@/hooks/queries/useAdminData";
import { cmsService } from "@/services/cms.service";
import { cropFramedWebP } from "@/lib/imageFraming";
import { cn } from "@/lib/utils";

interface ServiceEditorProps {
  serviceId?: string;
}

export function ServiceEditor({ serviceId }: ServiceEditorProps) {
  const router = useRouter();
  const isNew = !serviceId || serviceId === "new";
  const {
    data: services = [],
    isLoading,
    error: queryError,
  } = useAdminServicesQuery();
  const saveMutation = useSaveServicesMutation();

  const existing = !isNew
    ? services.find((s) => s.id === serviceId) ?? null
    : null;

  const [draft, setDraft] = useState<ServiceCategory | null>(() =>
    isNew
      ? {
          id: `service-${Date.now()}`,
          number: "08",
          title: "",
          tagline: "",
          description: "",
          image: "",
          accent: "blue",
          layoutVariant: "wide",
          items: [],
          tags: [],
          isActive: true,
          isFeatured: false,
          isPinned: false,
        }
      : null
  );

  const [itemsText, setItemsText] = useState<string | null>(
    isNew ? "" : null
  );
  const [tagsText, setTagsText] = useState<string | null>(isNew ? "" : null);
  const [actionError, setActionError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(50);
  const [panY, setPanY] = useState(50);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);

  const current: ServiceCategory | null = draft ?? existing;
  const currentItemsText =
    itemsText !== null ? itemsText : (existing?.items ?? []).join(", ");
  const currentTagsText =
    tagsText !== null ? tagsText : (existing?.tags ?? []).join(", ");

  const updateCurrent = (patch: Partial<ServiceCategory>) => {
    if (!current) return;
    setDraft({ ...current, ...patch });
  };

  const parsedItems = currentItemsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const parsedTags = currentTagsText
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const hasCustomFraming = zoom !== 1 || panX !== 50 || panY !== 50;

  const handleSaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setActionError("");
    if (!current.image.trim()) {
      setActionError("Please upload or paste a cover photo before saving.");
      toast.error("Please upload or paste a cover photo before saving.");
      return;
    }
    setConfirmOpen(true);
  };

  const executeSave = async () => {
    if (!current) return;
    setActionError("");
    setSubmitting(true);

    try {
      let imageToUpload = current.image;
      if (hasCustomFraming) {
        imageToUpload = await cropFramedWebP(
          current.image,
          "16/10",
          zoom,
          panX,
          panY
        );
      }

      const finalImageUrl = await cmsService.uploadPendingImageIfNeeded(
        imageToUpload,
        "services"
      );

      const nextItem: ServiceCategory = {
        ...current,
        image: finalImageUrl,
        items: parsedItems,
        tags: parsedTags,
      };

      const exists = services.some((s) => s.id === nextItem.id);
      const nextList = exists
        ? services.map((s) => (s.id === nextItem.id ? nextItem : s))
        : [...services, nextItem];

      await saveMutation.mutateAsync(nextList);
      setConfirmOpen(false);
      toast.success(isNew ? "Service created." : "Service updated.");
      router.push("/admin/services");
    } catch (err: unknown) {
      setConfirmOpen(false);
      const errMsg =
        err instanceof Error ? err.message : "Failed to save service.";
      setActionError(errMsg);
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  return (
    <AdminShell
      title={
        isNew
          ? "Add New Service"
          : `Edit Service${current?.title ? `: ${current.title}` : ""}`
      }
      subtitle="Upload a cover photo, drag the preview to position it, and save."
      actions={
        <Link
          href="/admin/services"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-border-subtle bg-surface px-3.5 py-2 text-sm font-semibold text-heading hover:border-brand hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Services</span>
        </Link>
      }
      toolbar={error ? <AdminAlert variant="error" message={error} /> : undefined}
    >
      {!isNew && isLoading ? (
        <AdminSkeleton variant="form" />
      ) : !current ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
          <p className="text-sm font-medium text-heading">
            Service not found.
          </p>
          <Link
            href="/admin/services"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Services list</span>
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
                label="Upload Service Cover Photo"
                allowAdjust={false}
                value={current.image}
                onChange={(image) => {
                  updateCurrent({ image });
                  setZoom(1);
                  setPanX(50);
                  setPanY(50);
                }}
              />
            </section>

            <section className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5 shadow-xs">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  Service Details &amp; Visibility
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Number
                  </label>
                  <input
                    type="text"
                    value={current.number}
                    onChange={(e) => updateCurrent({ number: e.target.value })}
                    placeholder="01"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Service Title
                  </label>
                  <input
                    type="text"
                    required
                    value={current.title}
                    onChange={(e) => updateCurrent({ title: e.target.value })}
                    placeholder="e.g. Flex & Wide-Format Printing"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Short Tagline
                </label>
                <input
                  type="text"
                  value={current.tagline}
                  onChange={(e) => updateCurrent({ tagline: e.target.value })}
                  placeholder="e.g. Outdoor hoardings, event backdrops, vinyl & backlit flex"
                  className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={current.description}
                  onChange={(e) =>
                    updateCurrent({ description: e.target.value })
                  }
                  placeholder="Optional materials, print quality, and turnaround details."
                  className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Products Included (comma-separated)
                  </label>
                  <textarea
                    rows={2}
                    value={currentItemsText}
                    onChange={(e) => setItemsText(e.target.value)}
                    placeholder="Visiting Cards, Letterheads, Brochures"
                    className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Search Tags (comma-separated)
                  </label>
                  <textarea
                    rows={2}
                    value={currentTagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="offset, digital, urgent, birtamode"
                    className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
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
                    checked={Boolean(current.isFeatured)}
                    onChange={(e) =>
                      updateCurrent({ isFeatured: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-brand"
                  />
                  <span>Featured on Homepage</span>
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
                saving={submitting || saveMutation.isPending}
                saveLabel={isNew ? "Create Service" : "Save Changes"}
                onCancel={() => router.push("/admin/services")}
              />
            </section>
          </div>

          {/* Right Column: Instagram-style Drag-to-Position Live Preview */}
          <aside className="xl:col-span-5">
            <div className="space-y-3 xl:sticky xl:top-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-heading uppercase">
                  Live Preview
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

              {current.image && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs">
                  <span className="text-[11px] font-medium text-body/70">
                    Drag image to adjust framing
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-medium text-body/70">
                      Zoom
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={2.4}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(Number(e.target.value))}
                      className="w-24 accent-brand"
                      aria-label="Zoom preview"
                    />
                    {hasCustomFraming && (
                      <button
                        type="button"
                        onClick={() => {
                          setZoom(1);
                          setPanX(50);
                          setPanY(50);
                        }}
                        title="Reset position"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-subtle text-heading hover:bg-surface-subtle"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              <article
                className={cn(
                  "overflow-hidden rounded-xl border bg-surface p-5 shadow-sm",
                  current.isPinned
                    ? "border-brand-accent/60 ring-1 ring-brand-accent/20"
                    : "border-border-subtle",
                  current.isActive === false && "opacity-75"
                )}
              >
                <div
                  onPointerDown={(e) => {
                    if (!current.image) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragStartRef.current = {
                      x: e.clientX,
                      y: e.clientY,
                      panX,
                      panY,
                    };
                  }}
                  onPointerMove={(e) => {
                    const start = dragStartRef.current;
                    if (!start) return;
                    const dx = e.clientX - start.x;
                    const dy = e.clientY - start.y;
                    setPanX(
                      Math.max(0, Math.min(100, start.panX - dx * 0.25))
                    );
                    setPanY(
                      Math.max(0, Math.min(100, start.panY - dy * 0.25))
                    );
                  }}
                  onPointerUp={() => {
                    dragStartRef.current = null;
                  }}
                  onPointerCancel={() => {
                    dragStartRef.current = null;
                  }}
                  className={cn(
                    "relative aspect-[16/10] w-full select-none overflow-hidden rounded-lg border border-border-subtle bg-slate-100 touch-none",
                    current.image && "cursor-grab active:cursor-grabbing"
                  )}
                >
                  {current.image ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={current.image}
                        alt={current.title || "Service preview"}
                        draggable={false}
                        style={{
                          objectPosition: `${panX}% ${panY}%`,
                          transform: `scale(${zoom})`,
                        }}
                        className="h-full w-full object-cover"
                      />
                      <span className="pointer-events-none absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-slate-950/65 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-xs">
                        <Move className="h-3 w-3" />
                        <span>Drag to reposition</span>
                      </span>
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-body/50">
                      Upload a photo on the left to preview
                    </div>
                  )}

                  <div className="pointer-events-none absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    <span className="rounded bg-surface-navy/85 px-2 py-0.5 font-display text-xs font-extrabold text-white">
                      {current.number || "01"}
                    </span>
                    {current.isPinned && (
                      <span className="inline-flex items-center gap-1 rounded bg-brand-accent px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        <Pin className="h-2.5 w-2.5" /> Pinned
                      </span>
                    )}
                    {current.isFeatured && (
                      <span className="inline-flex items-center gap-1 rounded bg-brand px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                        <Star className="h-2.5 w-2.5" /> Featured
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <h3 className="font-display text-xl font-bold text-heading">
                    {current.title || "Service Title"}
                  </h3>
                  {current.tagline && (
                    <p className="mt-1 text-xs font-semibold text-brand">
                      {current.tagline}
                    </p>
                  )}
                  {current.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-body/80">
                      {current.description}
                    </p>
                  )}

                  {parsedItems.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {parsedItems.map((item) => (
                        <span
                          key={item}
                          className="rounded-md bg-surface-subtle px-2.5 py-1 text-xs font-medium text-heading"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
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
              </article>
            </div>
          </aside>
        </form>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void executeSave()}
        title={isNew ? "Create New Service?" : "Save Service Changes?"}
        description={
          isNew
            ? `Publish "${current?.title || "this service"}" to the Sky Print services directory?`
            : `Update "${current?.title || "this service"}" in PostgreSQL?`
        }
        confirmLabel={isNew ? "Create Service" : "Save Changes"}
        loading={submitting || saveMutation.isPending}
      />
    </AdminShell>
  );
}
