"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Compass,
  Image as ImageIcon,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";

const QUICK_LINKS = [
  {
    title: "Home Studio",
    desc: "Overview, live press preview & quick enquiry",
    href: "/",
    icon: Compass,
  },
  {
    title: "All Services",
    desc: "Flex banners, offset print, LED boards & packaging",
    href: "/services",
    icon: Layers,
  },
  {
    title: "Work & Showcase",
    desc: "Completed proofs, materials & finishes",
    href: "/work",
    icon: Sparkles,
  },
  {
    title: "About & Gallery",
    desc: "Our Birtamode studio, projects & festival highlights",
    href: "/about",
    icon: ImageIcon,
  },
];

export default function NotFound() {
  const [cmykShift, setCmykShift] = useState(6);
  const [query, setQuery] = useState("");

  const filteredLinks = QUICK_LINKS.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q)
    );
  });

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-surface-subtle px-4 py-16 text-body sm:px-6 lg:px-8">
      {/* Subtle CMYK Registration Grid Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-40"
      />

      <div className="relative z-10 mx-auto w-full max-w-3xl rounded-2xl border border-border-subtle bg-surface p-6 shadow-xl sm:p-10">
        {/* Interactive CMYK Plate Misalignment Display */}
        <div className="flex flex-col items-center text-center">
          <div
            className="relative select-none py-2"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = (e.clientX - rect.left) / rect.width - 0.5;
              setCmykShift(Math.round(ratio * 18));
            }}
            onMouseLeave={() => setCmykShift(6)}
          >
            <span
              aria-hidden="true"
              style={{ transform: `translate(${-cmykShift}px, -3px)` }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-7xl font-black tracking-tighter text-cyan-500/45 transition-transform duration-150 sm:text-8xl"
            >
              404
            </span>
            <span
              aria-hidden="true"
              style={{ transform: `translate(${cmykShift}px, 3px)` }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-7xl font-black tracking-tighter text-amber-500/45 transition-transform duration-150 sm:text-8xl"
            >
              404
            </span>
            <span className="relative font-display text-7xl font-black tracking-tighter text-heading sm:text-8xl">
              404
            </span>
          </div>

          <span className="mt-2 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface-subtle px-3.5 py-1 text-[11px] font-bold tracking-wider text-brand uppercase">
            <span className="h-2 w-2 rounded-full bg-brand-cyan" />
            <span>Off-Register Page · Move Cursor or Tap Below</span>
          </span>

          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
            Looks like this print plate isn&apos;t in the press.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-body/75 sm:text-base">
            The link you followed may have moved or expired. Use the quick
            directory below to jump straight to what you need.
          </p>

          {/* Interactive Quick Search */}
          <div className="relative mt-6 w-full max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a page (e.g. Services, Showcase, Gallery)..."
              aria-label="Search Sky Print pages"
              className="min-h-[44px] w-full rounded-xl border border-border-subtle bg-surface-subtle py-2 pr-4 pl-10 text-sm text-body outline-none transition-colors focus:border-brand focus:bg-surface"
            />
          </div>
        </div>

        {/* Interactive Destination Cards */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-surface-subtle p-4 transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:bg-surface hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand transition-colors group-hover:bg-brand-action group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-heading">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-body/70">{item.desc}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
              </Link>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-5">
          <Link
            href="/"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-brand-action px-5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-secondary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Homepage</span>
          </Link>
          <span className="text-xs font-medium text-body/60">
            Sky Print &amp; Advertising · Birtamode, Jhapa
          </span>
        </div>
      </div>
    </main>
  );
}
