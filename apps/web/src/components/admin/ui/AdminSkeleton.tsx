import { cn } from "@/lib/utils";

export interface AdminSkeletonProps {
  variant?: "list" | "cards" | "grid" | "form" | "users" | "dashboard";
  count?: number;
  heightClass?: string;
  className?: string;
}

export function AdminSkeleton({
  variant = "list",
  count = 4,
  heightClass,
  className,
}: AdminSkeletonProps) {
  const items = Array.from({ length: count }, (_, idx) => idx);

  if (variant === "form") {
    return (
      <div
        aria-hidden="true"
        className={cn("grid grid-cols-1 gap-6 xl:grid-cols-12", className)}
      >
        <div className="space-y-5 xl:col-span-7">
          <div className="animate-pulse rounded-xl border border-border-subtle bg-surface p-5 space-y-4">
            <div className="h-4 w-40 rounded bg-slate-200" />
            <div className="h-40 w-full rounded-xl border-2 border-dashed border-slate-200 bg-surface-subtle" />
          </div>
          <div className="animate-pulse rounded-xl border border-border-subtle bg-surface p-5 space-y-4">
            <div className="h-4 w-48 rounded bg-slate-200" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="h-11 rounded-md bg-slate-200/80" />
              <div className="h-11 rounded-md bg-slate-200/80" />
              <div className="h-11 rounded-md bg-slate-200/80" />
              <div className="h-11 rounded-md bg-slate-200/80" />
            </div>
            <div className="h-20 rounded-md bg-slate-200/70" />
          </div>
        </div>
        <div className="xl:col-span-5">
          <div className="animate-pulse overflow-hidden rounded-xl border border-border-subtle bg-surface">
            <div className="aspect-[16/10] w-full bg-slate-200" />
            <div className="space-y-3 p-5">
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="h-5 w-3/4 rounded bg-slate-200" />
              <div className="h-3 w-full rounded bg-slate-200/70" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4",
          className
        )}
      >
        {items.map((idx) => (
          <div
            key={idx}
            className={cn(
              "animate-pulse rounded-xl border border-border-subtle bg-surface p-5 space-y-3",
              heightClass
            )}
          >
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 rounded bg-slate-200" />
              <div className="h-5 w-5 rounded bg-slate-200" />
            </div>
            <div className="h-8 w-16 rounded bg-slate-200" />
            <div className="h-3 w-28 rounded bg-slate-200/70" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "dashboard") {
    return (
      <div aria-hidden="true" className={cn("space-y-6", className)}>
        <AdminSkeleton variant="cards" count={4} />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="animate-pulse rounded-xl border border-border-subtle bg-surface p-6 space-y-4 lg:col-span-8">
            <div className="h-5 w-48 rounded bg-slate-200" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-14 rounded-lg bg-surface-subtle" />
            ))}
          </div>
          <div className="animate-pulse rounded-xl border border-border-subtle bg-surface p-6 space-y-3 lg:col-span-4">
            <div className="h-5 w-36 rounded bg-slate-200" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 rounded-lg bg-surface-subtle" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "grid") {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
          className
        )}
      >
        {items.map((idx) => (
          <div
            key={idx}
            className={cn(
              "animate-pulse overflow-hidden rounded-xl border border-border-subtle bg-surface",
              heightClass
            )}
          >
            <div className="aspect-[16/10] w-full bg-slate-200" />
            <div className="space-y-2.5 p-4">
              <div className="h-3 w-20 rounded bg-slate-200" />
              <div className="h-4 w-3/4 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-200/70" />
              <div className="flex items-center justify-between border-t border-border-subtle pt-3">
                <div className="flex gap-1.5">
                  <div className="h-7 w-7 rounded bg-slate-200" />
                  <div className="h-7 w-7 rounded bg-slate-200" />
                </div>
                <div className="h-7 w-14 rounded bg-slate-200" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "users") {
    return (
      <div aria-hidden="true" className={cn("space-y-3", className)}>
        {items.map((idx) => (
          <div
            key={idx}
            className="animate-pulse flex items-center justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-4 w-32 rounded bg-slate-200" />
                <div className="h-4 w-14 rounded-full bg-slate-200" />
              </div>
              <div className="h-3 w-48 rounded bg-slate-200/70" />
            </div>
            <div className="flex gap-2">
              <div className="h-9 w-20 rounded-md bg-slate-200" />
              <div className="h-9 w-9 rounded-md bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={cn("space-y-4", className)}>
      {items.map((idx) => (
        <div
          key={idx}
          className={cn(
            "animate-pulse rounded-xl border border-border-subtle bg-surface p-5 space-y-3",
            heightClass
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-md bg-slate-200" />
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="h-4 w-24 rounded bg-slate-200/80" />
            </div>
            <div className="h-9 w-36 rounded-md bg-slate-200" />
          </div>
          <div className="h-14 w-full rounded-lg bg-surface-subtle" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="h-10 rounded-md bg-slate-200/70" />
            <div className="h-10 rounded-md bg-slate-200/70" />
          </div>
        </div>
      ))}
    </div>
  );
}
