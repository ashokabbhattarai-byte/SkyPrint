"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

interface AdminFilterBarProps<T extends string> {
  options: FilterOption<T>[];
  activeValue: T;
  onSelect: (value: T) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  extraControls?: React.ReactNode;
}

export function AdminFilterBar<T extends string>({
  options,
  activeValue,
  onSelect,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  extraControls,
}: AdminFilterBarProps<T>) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-1.5">
        {options.map((opt) => {
          const active = opt.value === activeValue;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelect(opt.value)}
              className={cn(
                "inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                active
                  ? "border-brand-action bg-brand-action text-white shadow-xs"
                  : "border-border-subtle bg-surface-subtle text-heading hover:border-brand hover:bg-surface"
              )}
            >
              <span>{opt.label}</span>
              {opt.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white text-body/70"
                  )}
                >
                  {opt.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {extraControls}
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="min-h-[40px] w-full rounded-lg border border-border-subtle bg-surface-subtle py-1.5 pr-3 pl-9 text-base text-body placeholder:text-slate-400 outline-none focus:border-brand focus:bg-surface sm:text-sm"
          />
        </div>
      </div>
    </div>
  );
}
