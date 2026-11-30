import { Save } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminFormActionsProps {
  saving?: boolean;
  disabled?: boolean;
  saveLabel?: string;
  savingLabel?: string;
  cancelLabel?: string;
  onCancel?: () => void;
  className?: string;
}

export function AdminFormActions({
  saving = false,
  disabled = false,
  saveLabel = "Save",
  savingLabel = "Saving...",
  cancelLabel = "Cancel",
  onCancel,
  className,
}: AdminFormActionsProps) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-col-reverse gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:justify-end",
        className
      )}
    >
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md border border-border-subtle bg-surface-subtle px-5 py-2.5 text-sm font-semibold text-heading transition-colors hover:border-brand hover:text-brand disabled:opacity-60 sm:w-auto"
        >
          {cancelLabel}
        </button>
      )}
      <button
        type="submit"
        disabled={saving || disabled}
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-brand-action px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary disabled:opacity-60 sm:w-auto"
      >
        <Save className="h-4 w-4" />
        <span>{saving ? savingLabel : saveLabel}</span>
      </button>
    </div>
  );
}
