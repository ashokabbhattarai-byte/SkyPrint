"use client";

import { useState } from "react";
import { MessageCircle, Pin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { Enquiry, EnquiryStatus } from "@/types";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminAlert } from "@/components/admin/ui/AdminAlert";
import { AdminFilterBar } from "@/components/admin/ui/AdminFilterBar";
import { AdminSkeleton } from "@/components/admin/ui/AdminSkeleton";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";
import { ENQUIRY_STATUSES } from "@/services/cms.service";
import {
  useDeleteEnquiryMutation,
  useEnquiriesQuery,
  useUpdateEnquiryMutation,
} from "@/hooks/queries/useAdminData";
import { useDebounce } from "use-debounce";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

export function EnquiriesManager() {
  const {
    data: enquiries = [],
    isLoading: loading,
    error: queryError,
  } = useEnquiriesQuery();
  const updateMutation = useUpdateEnquiryMutation();
  const deleteMutation = useDeleteEnquiryMutation();

  const [filter, setFilter] = useState<"All" | EnquiryStatus>("All");
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [debouncedQuery] = useDebounce(query, 250);
  const [deleteTarget, setDeleteTarget] = useState<Enquiry | null>(null);
  const [actionError, setActionError] = useState("");

  const error =
    actionError || (queryError instanceof Error ? queryError.message : "");

  const filtered = enquiries.filter((q) => {
    const matchesStatus = filter === "All" || q.status === filter;
    const matchesPinned = !pinnedOnly || Boolean(q.isPinned);
    const text =
      `${q.customerName} ${q.phone} ${q.service} ${q.details} ${(q.tags ?? []).join(" ")}`.toLowerCase();
    const matchesQuery =
      !debouncedQuery.trim() ||
      text.includes(debouncedQuery.trim().toLowerCase());
    return matchesStatus && matchesPinned && matchesQuery;
  });

  const filterOptions = [
    { value: "All" as const, label: "All", count: enquiries.length },
    ...ENQUIRY_STATUSES.map((st) => ({
      value: st,
      label: st,
      count: enquiries.filter((e) => e.status === st).length,
    })),
  ];

  const handlePatch = async (
    id: string,
    patch: {
      status?: EnquiryStatus;
      notes?: string;
      isPinned?: boolean;
      tags?: string[];
    }
  ) => {
    setActionError("");
    try {
      await updateMutation.mutateAsync({ id, patch });
      toast.success("Enquiry updated.");
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to update enquiry.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  const handleDelete = async (id: string) => {
    setActionError("");
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Enquiry removed.");
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error ? err.message : "Failed to delete enquiry.";
      setActionError(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <AdminShell
      title="Orders & Enquiries"
      subtitle="Track, pin, and respond to customer print orders and enquiries in Supabase PostgreSQL."
      toolbar={
        <div className="space-y-3">
          <AdminAlert variant="error" message={error} />
          <AdminFilterBar
            options={filterOptions}
            activeValue={filter}
            onSelect={setFilter}
            searchValue={query}
            onSearchChange={setQuery}
            searchPlaceholder="Search name, phone, service..."
            extraControls={
              <button
                type="button"
                onClick={() => setPinnedOnly((v) => !v)}
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  pinnedOnly
                    ? "border-brand-accent bg-brand-accent/15 text-heading"
                    : "border-border-subtle bg-surface-subtle text-heading hover:border-brand"
                )}
              >
                <Pin className="h-3.5 w-3.5 text-brand-accent" />
                <span>Pinned</span>
              </button>
            }
          />
        </div>
      }
    >

      {loading ? (
        <AdminSkeleton variant="list" count={3} />
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-10 text-center text-sm text-body/70">
          No orders or enquiries match your current filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q) => (
            <article
              key={q.id}
              className={cn(
                "rounded-xl border bg-surface p-5 shadow-xs transition-shadow hover:shadow-md",
                q.isPinned
                  ? "border-brand-accent/60 ring-1 ring-brand-accent/20"
                  : "border-border-subtle"
              )}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        void handlePatch(q.id, { isPinned: !q.isPinned })
                      }
                      aria-label={q.isPinned ? "Unpin enquiry" : "Pin enquiry"}
                      title={q.isPinned ? "Unpin" : "Pin to top"}
                      className={cn(
                        "inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors",
                        q.isPinned
                          ? "border-brand-accent bg-brand-accent text-white"
                          : "border-border-subtle bg-surface-subtle text-slate-400 hover:text-heading"
                      )}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>

                    <h2 className="font-display text-lg font-bold text-heading">
                      {q.customerName}
                    </h2>
                    <span className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs font-semibold text-brand">
                      {q.service}
                    </span>
                    <span className="text-xs text-body/60">
                      {new Date(q.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-heading/85">
                    Phone / WhatsApp:{" "}
                    <a
                      href={`tel:${q.phone}`}
                      className="text-brand hover:underline"
                    >
                      {q.phone}
                    </a>
                  </p>

                  <p className="rounded-lg bg-surface-subtle p-3 text-sm text-body/85">
                    {q.details}
                  </p>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`note-${q.id}`}
                        className="mb-1 block text-xs font-semibold text-heading/75"
                      >
                        Internal Studio Notes (saves on blur)
                      </label>
                      <input
                        id={`note-${q.id}`}
                        type="text"
                        defaultValue={q.notes ?? ""}
                        onBlur={(e) => {
                          if (e.target.value !== (q.notes ?? "")) {
                            void handlePatch(q.id, { notes: e.target.value });
                          }
                        }}
                        placeholder="Add pricing, paper stock, or follow-up note..."
                        className="min-h-[40px] w-full rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-base text-body outline-none focus:border-brand sm:text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`tags-${q.id}`}
                        className="mb-1 block text-xs font-semibold text-heading/75"
                      >
                        Tags (comma-separated, saves on blur)
                      </label>
                      <input
                        id={`tags-${q.id}`}
                        type="text"
                        defaultValue={(q.tags ?? []).join(", ")}
                        onBlur={(e) => {
                          const nextTags = e.target.value
                            .split(",")
                            .map((t) => t.trim())
                            .filter(Boolean);
                          const prevTags = (q.tags ?? []).join(", ");
                          if (nextTags.join(", ") !== prevTags) {
                            void handlePatch(q.id, { tags: nextTags });
                          }
                        }}
                        placeholder="urgent, vip, festival, quote-sent"
                        className="min-h-[40px] w-full rounded-md border border-border-subtle bg-surface px-3 py-1.5 text-base text-body outline-none focus:border-brand sm:text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:flex-row lg:w-56 lg:flex-col">
                  <select
                    aria-label={`Status for ${q.customerName}`}
                    value={q.status}
                    onChange={(e) =>
                      void handlePatch(q.id, {
                        status: e.target.value as EnquiryStatus,
                      })
                    }
                    className="min-h-[44px] w-full rounded-md border border-border-subtle bg-surface-subtle px-3 py-2 text-base font-semibold text-heading outline-none focus:border-brand sm:text-sm"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <a
                    href={buildWhatsAppUrl(
                      `Hello ${q.customerName}, regarding your ${q.service} enquiry at Sky Print & Advertising:`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-brand-action px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-secondary"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Reply WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(q)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-red-600 transition-colors hover:border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          void handleDelete(deleteTarget.id).then(() => setDeleteTarget(null));
        }}
        title="Remove Enquiry?"
        description={`Are you sure you want to remove the enquiry from "${deleteTarget?.customerName ?? "this customer"}"?`}
        confirmLabel="Remove Enquiry"
        variant="danger"
        loading={deleteMutation.isPending}
      />
    </AdminShell>
  );
}
