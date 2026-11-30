"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Loader2,
  Pin,
  Sparkles,
  X,
} from "lucide-react";
import type { GalleryCategory, GalleryItem } from "@/types";
import { GALLERY_ITEMS } from "@/data/gallery";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/animations/Reveal";
import { usePublicGalleryInfiniteQuery } from "@/hooks/queries/usePublicData";
import { cn } from "@/lib/utils";

interface GallerySectionProps {
  /** Initial / fallback gallery items from bootstrap or static data. */
  items?: GalleryItem[];
  onRequestQuote?: (serviceTitle?: string) => void;
}

const PAGE_LIMIT = 50;

export function GallerySection({
  items: fallbackItems = GALLERY_ITEMS,
  onRequestQuote,
}: GallerySectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = usePublicGalleryInfiniteQuery(activeCategory, PAGE_LIMIT);

  const loadedItems = useMemo(() => {
    const pages = data?.pages;
    if (pages && pages.length > 0) {
      return pages.flatMap((p) => p.items);
    }
    return activeCategory === "All"
      ? fallbackItems
      : fallbackItems.filter((item) => item.category === activeCategory);
  }, [data?.pages, fallbackItems, activeCategory]);

  const totalCount = data?.pages?.[0]?.total ?? loadedItems.length;

  const categories: GalleryCategory[] = useMemo(() => {
    const base = loadedItems.length > 0 ? loadedItems : fallbackItems;
    return [
      "All",
      ...Array.from(
        new Set([...fallbackItems, ...base].map((item) => item.category))
      ),
    ];
  }, [fallbackItems, loadedItems]);

  const activeItem =
    lightboxIdx !== null ? loadedItems[lightboxIdx] ?? null : null;

  // Infinite scroll observer: fetches next 50 photos when sentinel enters viewport
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: "320px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Lightbox keyboard navigation + auto-prefetch next page near end
  useEffect(() => {
    if (lightboxIdx === null) return;
    if (
      hasNextPage &&
      !isFetchingNextPage &&
      lightboxIdx >= loadedItems.length - 4
    ) {
      void fetchNextPage();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight" && loadedItems.length > 0) {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % loadedItems.length
        );
      }
      if (e.key === "ArrowLeft" && loadedItems.length > 0) {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + loadedItems.length) % loadedItems.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    lightboxIdx,
    loadedItems.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  return (
    <section
      id="gallery"
      aria-label="Sky Print Gallery"
      className="relative z-10 border-t border-border-subtle bg-surface-subtle py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow="Our Gallery"
            title="Projects, Events & Studio Highlights."
            accentWord="Highlights."
            description="Major client installations, festival campaigns, behind-the-scenes production, and studio moments from Sky Print & Advertising. Tap any photo to inspect."
          />

          {/* Category Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter gallery by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIdx(null);
                  }}
                  className={cn(
                    "relative min-h-[44px] rounded-lg border px-4 py-2 text-xs font-semibold transition-colors sm:min-h-[40px]",
                    selected
                      ? "border-brand-action text-white"
                      : "border-border-subtle bg-surface text-heading hover:border-brand hover:text-brand"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId="gallery-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 360,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-[7px] bg-brand-action"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Photo Count Indicator */}
        <div className="mt-6 flex items-center justify-between text-xs font-medium text-body/65">
          <span>
            Showing{" "}
            <strong className="font-semibold text-heading">
              {loadedItems.length}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-heading">{totalCount}</strong>{" "}
            highlights
          </span>
          {hasNextPage && (
            <span className="hidden sm:inline">
              Scroll down to load more automatically
            </span>
          )}
        </div>

        {/* Responsive Editorial Bento Grid */}
        {isLoading && loadedItems.length === 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className={cn(
                  "animate-pulse rounded-2xl border border-border-subtle bg-surface",
                  idx % 5 === 0
                    ? "col-span-2 aspect-[16/10] lg:col-span-6"
                    : "col-span-1 aspect-[4/3] lg:col-span-3 lg:min-h-[260px]"
                )}
              />
            ))}
          </div>
        ) : loadedItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-border-subtle bg-surface p-12 text-center text-sm text-body/70">
            No gallery highlights found in this category yet.
          </div>
        ) : (
          <motion.div
            layout
            className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12"
          >
            <AnimatePresence mode="popLayout">
              {loadedItems.map((item, idx) => {
                const isWide = item.aspect === "wide";
                return (
                  <motion.button
                    key={item.id}
                    layout
                    type="button"
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min((idx % PAGE_LIMIT) * 0.02, 0.16),
                    }}
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Inspect ${item.title}`}
                    className={cn(
                      "group relative overflow-hidden rounded-2xl border border-border-subtle bg-surface text-left shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_24px_48px_-18px_rgba(21,59,96,0.35)]",
                      isWide
                        ? "col-span-2 lg:col-span-6"
                        : "col-span-1 lg:col-span-3"
                    )}
                  >
                    <div
                      className={cn(
                        "relative h-full w-full overflow-hidden bg-slate-100",
                        isWide
                          ? "aspect-[16/10]"
                          : "aspect-[4/3] lg:aspect-auto lg:min-h-[270px]"
                      )}
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        loading={idx < 3 ? "eager" : "lazy"}
                        unoptimized={item.image.startsWith("data:")}
                        sizes={
                          isWide
                            ? "(max-width: 1024px) 100vw, 50vw"
                            : "(max-width: 1024px) 50vw, 25vw"
                        }
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-surface-navy/90 via-surface-navy/25 to-transparent opacity-90 transition-opacity group-hover:opacity-95"
                      />

                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        {item.isPinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand-accent/95 px-2.5 py-0.5 text-[10px] font-bold text-surface-navy uppercase shadow-xs backdrop-blur-xs">
                            <Pin className="h-2.5 w-2.5" />
                            <span>Pinned</span>
                          </span>
                        )}
                        {item.isFeatured && !item.isPinned && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-brand/90 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase shadow-xs backdrop-blur-xs">
                            <Sparkles className="h-2.5 w-2.5" />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>

                      <span
                        aria-hidden="true"
                        className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-heading opacity-90 shadow-sm backdrop-blur-xs transition-all group-hover:scale-105 group-hover:bg-brand-action group-hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <Expand className="h-4 w-4" />
                      </span>

                      <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4">
                        <span className="inline-block rounded-md bg-brand-accent px-2 py-0.5 text-[10px] font-bold tracking-wide text-surface-navy uppercase">
                          {item.category}
                        </span>
                        <h3 className="mt-1.5 line-clamp-2 font-display text-sm font-bold leading-snug text-white sm:text-base">
                          {item.title}
                        </h3>
                        {item.spec && (
                          <p className="mt-0.5 hidden line-clamp-1 text-xs text-slate-200 sm:block">
                            {item.spec}
                          </p>
                        )}
                        {item.tags && item.tags.length > 0 && (
                          <div className="mt-2 hidden flex-wrap gap-1 opacity-0 transition-opacity duration-200 group-hover:opacity-100 sm:flex">
                            {item.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Infinite Scroll Sentinel & Load More Controls */}
        <div
          ref={sentinelRef}
          className="mt-8 flex flex-col items-center justify-center gap-3 py-2"
        >
          {isFetchingNextPage && (
            <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-4 py-2 text-xs font-semibold text-heading shadow-xs">
              <Loader2 className="h-4 w-4 animate-spin text-brand" />
              <span>Loading next batch of photos...</span>
            </div>
          )}

          {hasNextPage && !isFetchingNextPage && (
            <button
              type="button"
              onClick={() => void fetchNextPage()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-5 py-2 text-xs font-semibold text-heading shadow-xs transition-colors hover:border-brand hover:text-brand"
            >
              <span>Load More Photos</span>
            </button>
          )}

          {!hasNextPage && loadedItems.length > 0 && totalCount > PAGE_LIMIT && (
            <p className="text-xs font-medium text-body/55">
              You&apos;ve reached the end of the gallery ({totalCount} photos).
            </p>
          )}
        </div>
      </div>

      {/* Accessible Lightbox Modal */}
      <AnimatePresence>
        {activeItem && lightboxIdx !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-surface-navy/85 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-surface text-body shadow-2xl"
            >
              <div className="relative aspect-[16/10] w-full bg-surface-navy">
                <Image
                  src={activeItem.image}
                  alt={activeItem.title}
                  fill
                  unoptimized={activeItem.image.startsWith("data:")}
                  sizes="(max-width: 768px) 100vw, 896px"
                  className="object-contain"
                />

                <div className="absolute top-3 left-3 rounded-full bg-surface-navy/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                  {lightboxIdx + 1} / {totalCount}
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label="Close gallery preview"
                  className="absolute top-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface/95 text-heading shadow-md transition-colors hover:bg-brand-action hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>

                {loadedItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + loadedItems.length) %
                            loadedItems.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-heading shadow-md transition-colors hover:bg-brand-action hover:text-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx + 1) % loadedItems.length)
                      }
                      aria-label="Next photo"
                      className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-heading shadow-md transition-colors hover:bg-brand-action hover:text-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand uppercase">
                    <span>{activeItem.category}</span>
                    {activeItem.spec && (
                      <>
                        <span className="text-body/40">•</span>
                        <span className="text-body/70 normal-case">
                          {activeItem.spec}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-heading sm:text-xl">
                    {activeItem.title}
                  </h3>
                  <p className="text-sm text-body/80">{activeItem.caption}</p>
                  {activeItem.tags && activeItem.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {activeItem.tags.map((tag) => (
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

                {onRequestQuote && (
                  <button
                    type="button"
                    onClick={() => {
                      const title = activeItem.title;
                      setLightboxIdx(null);
                      onRequestQuote(title);
                    }}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-md bg-brand-action px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-secondary"
                  >
                    <span>Order / Enquire</span>
                    <ArrowUpRight className="h-4 w-4 text-brand-accent" />
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
