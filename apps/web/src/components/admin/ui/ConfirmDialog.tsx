"use client";

import { useEffect, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary" | "warning";
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, loading, onClose]);

  const Icon =
    variant === "danger"
      ? AlertTriangle
      : variant === "warning"
        ? Info
        : CheckCircle2;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={() => {
            if (!loading) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 p-5 sm:p-6">
              <div className="flex items-start gap-3.5">
                <div
                  className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                    variant === "danger"
                      ? "bg-red-100 text-red-600"
                      : variant === "warning"
                        ? "bg-amber-100 text-amber-700"
                        : "bg-brand/10 text-brand"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>

                <div>
                  <h2
                    id={titleId}
                    className="font-display text-base font-bold text-heading sm:text-lg"
                  >
                    {title}
                  </h2>
                  <p
                    id={descId}
                    className="mt-1.5 text-sm leading-relaxed text-body/80"
                  >
                    {description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                aria-label="Close confirmation dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-body/60 hover:bg-surface-subtle hover:text-heading disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-border-subtle bg-surface-subtle px-5 py-3.5 sm:px-6">
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-border-subtle bg-surface px-4 py-2 text-xs font-semibold text-heading transition-colors hover:bg-surface-muted disabled:opacity-50"
              >
                {cancelLabel}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className={cn(
                  "inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-60",
                  variant === "danger"
                    ? "bg-red-600 hover:bg-red-700"
                    : variant === "warning"
                      ? "bg-amber-600 hover:bg-amber-700"
                      : "bg-brand-action hover:bg-brand-secondary"
                )}
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{confirmLabel}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
