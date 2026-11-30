"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Pin, Star } from "lucide-react";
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
          image: "/images/studio-press.webp",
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

  const handleSaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setActionError("");
    setConfirmOpen(true);
  };

  const executeSave = async () => {
    if (!current) return;
    setActionError("");

    const nextItem: ServiceCategory = {
      ...current,
      items: parsedItems,
      tags: parsedTags,
    };

    const exists = services.some((s) => s.id === nextItem.id);
    const nextList = exists
      ? services.map((s) => (s.id === nextItem.id ? nextItem : s))
      : [...services, nextItem];

    try {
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
    }
  };

  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  return (
    <AdminShell
      title={isNew ? "Add New Service" : `Edit Service${current?.title ? `: ${current.title}` : ""}`}
      subtitle="Fill in the service details on the left, adjust the cover photo, and check the live preview on the right."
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
          {/* Left Column: Structured Form */}
          <div className="space-y-5 xl:col-span-7">
            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  1. Basic Information
                </h2>
                <p className="text-xs text-body/70">
                  Name and short summary shown to customers on the Services page.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Display Number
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
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={current.description}
                  onChange={(e) =>
                    updateCurrent({ description: e.target.value })
                  }
                  placeholder="Describe the materials, print quality, and turnaround customers can expect."
                  className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                />
              </div>
            </section>

            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs space-y-3">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  2. Cover Photo &amp; Image Adjustment
                </h2>
                <p className="text-xs text-body/70">
                  Upload a photo, choose a studio preset, or open &ldquo;Adjust &amp; Crop Image&rdquo; to zoom, pan, rotate, and tune brightness/contrast.
                </p>
              </div>
              <ImageUploadField
                label="Service Cover Photo"
                value={current.image}
                onChange={(image) => updateCurrent({ image })}
              />
            </section>

            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  3. Products Included &amp; Search Tags
                </h2>
                <p className="text-xs text-body/70">
                  Separate items with commas so each one appears as a clean pill badge.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Products / Deliverables
                  </label>
                  <textarea
                    rows={3}
                    value={currentItemsText}
                    onChange={(e) => setItemsText(e.target.value)}
                    placeholder="Visiting Cards, Letterheads, Brochures, Flyers"
                    className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-heading">
                    Search Tags
                  </label>
                  <textarea
                    rows={3}
                    value={currentTagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="offset, digital, urgent, birtamode"
                    className="w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base text-body sm:text-sm"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-border-subtle bg-surface p-5 shadow-xs space-y-4">
              <div>
                <h2 className="font-display text-base font-bold text-heading">
                  4. Visibility &amp; Placement
                </h2>
              </div>

              <div className="flex flex-wrap gap-5">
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
                saving={saveMutation.isPending}
                saveLabel={isNew ? "Create Service" : "Save Changes"}
                onCancel={() => router.push("/admin/services")}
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
                <span className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-body/70 border border-border-subtle">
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
                  "overflow-hidden rounded-xl border bg-surface p-5 shadow-sm",
                  current.isPinned
                    ? "border-brand-accent/60 ring-1 ring-brand-accent/20"
                    : "border-border-subtle",
                  current.isActive === false && "opacity-75"
                )}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border-subtle bg-slate-100">
                  {current.image ? (
                    <Image
                      src={current.image}
                      alt={current.title || "Service preview"}
                      fill
                      unoptimized={current.image.startsWith("data:")}
                      sizes="(max-width: 1280px) 100vw, 480px"
                      className="object-cover"
                    />
                  ) : null}

                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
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
                  <p className="mt-1 text-xs font-semibold text-brand">
                    {current.tagline || "Short service tagline appears here"}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-body/80">
                    {current.description ||
                      "Your full service description will appear here for customers."}
                  </p>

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
        loading={saveMutation.isPending}
      />
    </AdminShell>
  );
}
