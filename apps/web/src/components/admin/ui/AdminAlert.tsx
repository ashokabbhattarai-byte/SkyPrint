import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AdminAlertProps {
  variant?: "error" | "success";
  message?: string | null;
  children?: ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<"error" | "success", string> = {
  error: "border-red-200 bg-red-50 text-red-700",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
};

export function AdminAlert({
  variant = "error",
  message,
  children,
  className,
}: AdminAlertProps) {
  const content = children ?? message;
  if (!content) return null;

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-4 py-3 text-sm font-medium",
        VARIANT_STYLES[variant],
        className
      )}
    >
      {content}
    </div>
  );
}
