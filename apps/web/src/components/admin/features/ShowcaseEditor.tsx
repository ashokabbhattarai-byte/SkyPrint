"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Move, Pin, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import type { PortfolioItem } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFormActions } from "@/components/admin/ui/AdminFormActions";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ui/ImageUploadField";
import {
  useAdminPortfolioQuery,
  useSavePortfolioMutation,
} from "@/hooks/queries/useAdminData";
import { cmsService } from "@/services/cms.service";
import { cropFramedWebP } from "@/lib/imageFraming";
import { cn } from "@/lib/utils";

const CATEGORIES: PortfolioItem["category"][] = [
  "Large Format & Flex",
  "Print & Stationery",
  "Signboards & LED",
  "Packaging",
  "Promotional",
];

interface ShowcaseEditorProps {
  proofId?: string;
}

export function ShowcaseEditor({ proofId }: ShowcaseEditorProps) {
  const router = useRouter();
  const isNew = !proofId || proofId === "new";
  const {
    data: items = [],
    isLoading,
    error: queryError,
  } = useAdminPortfolioQuery();
  const saveMutation = useSavePortfolioMutation();

  const existing = !isNew ? items.find((i) => i.id === proofId) ?? null : null;

  const [draft, setDraft] = useState<PortfolioItem | null>(() =>
    isNew
      ? {
          id: `proof-${Date.now()}`,
          title: "",
          category: "Large Format & Flex",
          image: "",
          finishSpec: "",
          dimensions: "",
          description: "",
          tags: [],
          isRepresentativeSample: true,
          isActive: true,
          isFeatured: false,
          isPinned: false,
        }
      : null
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

  const current: PortfolioItem | null = draft ?? existing;
  const currentTagsText =
    tagsText !== null ? tagsText : (existing?.tags ?? []).join(", ");

  const updateCurrent = (patch: Partial<PortfolioItem>) => {
    if (!current) return;
    setDraft({ ...current, ...patch });
  };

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
      setActionError("Please upload or paste a proof image before saving.");
      toast.error("Please upload or paste a proof image before saving.");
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
        "showcase"
      );

      const nextItem: PortfolioItem = {
        ...current,
        image: finalImageUrl,
        tags: parsedTags,
      };
      const exists = items.some((i) => i.id === nextItem.id);
      const nextList = exists
        ? items.map((i) => (i.id === nextItem.id ? nextItem : i))
        : [nextItem, ...items];

      await saveMutation.mutateAsync(nextList);
      setConfirmOpen(false);
      toast.success(
        isNew ? "Showcase proof created." : "Showcase proof updated."
      );
      router.push("/admin/showcase");
    } catch (err: unknown) {
      setConfirmOpen(false);
      const errMsg =
        err instanceof Error ? err.message : "Failed to save showcase proof.";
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
          ? "Add Showcase Proof"
          : `Edit Proof${current?.title ? `: ${current.title}` : ""}`
      }
      subtitle="Upload a proof photo, drag the preview to position it, and save."
      actions={
        <Link
          href="/admin/showcase"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-border-subtle bg-surface px-3.5 py-2 text-sm font-semibold text-heading hover:border-brand hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Showcase</span>
        </Link>
      }
      toolbar={error ? <AdminAlert variant="error" message={error} /> : undefined}
    >
      {!isNew && isLoading ? (
        <AdminSkeleton variant="form" />
      ) : !current ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
          <p className="text-sm font-medium text-heading">
            Showcase proof not found.
          </p>
          <Link
            href="/admin/showcase"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Showcase list</span>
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
                label="Upload Proof Photo"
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
                  Proof Details &amp; Visibility
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Proof Title
                  </label>
                  <input
                    type="text"
                    required
                    value={current.title}
                    onChange={(e) => updateCurrent({ title: e.target.value })}
                    placeholder="e.g. Wide-Format Commercial Press Suite"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Category
                  </label>
                  <select
                    value={
                      CATEGORIES.includes(current.category)
                        ? current.category
                        : "Other"
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      updateCurrent({
                        category: val as PortfolioItem["category"],
                      });
                    }}
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                  {(!CATEGORIES.includes(current.category) ||
                    (current.category as string) === "Other") && (
                    <input
                      type="text"
                      value={
                        (current.category as string) === "Other"
                          ? ""
                          : current.category
                      }
                      onChange={(e) =>
                        updateCurrent({
                          category: e.target.value as PortfolioItem["category"],
                        })
                      }
                      placeholder="Type custom category..."
                      className="mt-2 min-h-[40px] w-full rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-base text-body sm:text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Finish / Material Spec
                  </label>
                  <input
                    type="text"
                    value={current.finishSpec}
                    onChange={(e) =>
                      updateCurrent({ finishSpec: e.target.value })
                    }
                    placeholder="e.g. Starflex / Solvent Outdoor Ink"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Dimensions / Run Size
                  </label>
                  <input
                    type="text"
                    value={current.dimensions}
                    onChange={(e) =>
                      updateCurrent({ dimensions: e.target.value })
                    }
                    placeholder="e.g. Custom Roll up to 10 ft Wide"
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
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
                  placeholder="Optional materials, finish quality, and use case."
                  className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-heading">
                  Search Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={currentTagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="flex, outdoor, banner, led"
                  className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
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
                saveLabel={isNew ? "Create Proof" : "Save Changes"}
                onCancel={() => router.push("/admin/showcase")}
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
                  "overflow-hidden rounded-xl border bg-surface shadow-sm",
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
                    "relative aspect-[16/10] w-full select-none overflow-hidden bg-slate-100 touch-none",
                    current.image && "cursor-grab active:cursor-grabbing"
                  )}
                >
                  {current.image ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={current.image}
                        alt={current.title || "Proof preview"}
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

                  {current.isPinned && (
                    <span className="pointer-events-none absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-brand-accent px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      <Pin className="h-2.5 w-2.5" /> Pinned
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-brand uppercase">
                      {current.category}
                    </span>
                    {current.dimensions && (
                      <span className="text-[11px] font-semibold text-body/65">
                        {current.dimensions}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-1.5 font-display text-lg font-bold text-heading">
                    {current.title || "Showcase Proof Title"}
                  </h3>
                  {current.finishSpec && (
                    <p className="mt-1 text-xs font-medium text-brand">
                      {current.finishSpec}
                    </p>
                  )}
                  {current.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-body/80">
                      {current.description}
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
              </article>
            </div>
          </aside>
        </form>
      )}

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void executeSave()}
        title={isNew ? "Add Showcase Proof?" : "Save Showcase Proof?"}
        description={
          isNew
            ? `Publish "${current?.title || "this proof"}" to the Showcase?`
            : `Save changes to "${current?.title || "this proof"}"?`
        }
        confirmLabel={isNew ? "Create Proof" : "Save Changes"}
        loading={submitting || saveMutation.isPending}
      />
    </AdminShell>
  );
}
