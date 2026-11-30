"use client";

import Link from "next/link";
import {
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Smartphone,
} from "lucide-react";
import { COMPANY_INFO, NAV_LINKS } from "@/data/company";
import { SERVICES } from "@/data/services";
import { SkyPrintLogo } from "@/components/ui/SkyPrintLogo";
import {
  usePublicServicesQuery,
  usePublicSettingsQuery,
} from "@/hooks/queries/usePublicData";
import { buildWhatsAppUrl } from "@/lib/utils";

const MAP_EMBED_URL =
  "https://maps.google.com/maps?q=Bhadrapur+Road,+Birtamode,+Jhapa,+Nepal&t=&z=16&ie=UTF8&iwloc=&output=embed";

export function Footer() {
  const { data: settings } = usePublicSettingsQuery();
  const { data: services = SERVICES } = usePublicServicesQuery();

  const companyName = settings?.companyName ?? COMPANY_INFO.name;
  const fullAddress = settings?.fullAddress ?? COMPANY_INFO.fullAddress;
  const email = settings?.email ?? COMPANY_INFO.email;
  const phone = settings?.phone ?? COMPANY_INFO.phone;
  const mobilePrimary = settings?.mobilePrimary ?? COMPANY_INFO.mobilePrimary;
  const mobileSecondary =
    settings?.mobileSecondary ?? COMPANY_INFO.mobileSecondary;
  const googleMapsUrl = settings?.googleMapsUrl ?? COMPANY_INFO.googleMapsUrl;
  return (
    <footer
      id="contact"
      className="relative z-10 border-t border-surface-navy bg-surface-navy text-white"
    >
      {/* Subtle CMYK registration hairline */}
      <div className="flex h-1 w-full" aria-hidden="true">
        <span className="flex-1 bg-brand" />
        <span className="w-24 bg-brand-cyan" />
        <span className="w-16 bg-brand-accent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Contact Details */}
          <div className="sm:col-span-2 lg:col-span-4">
            <SkyPrintLogo variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-200">
              {companyName}: From a Blank Canvas to a Brilliant
              Impression. Commercial printing, signage, and packaging under one
              roof in Birtamode, Jhapa.
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-slate-100">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[36px] items-start gap-2.5 transition-colors hover:text-brand-cyan"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                <span>{fullAddress}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex min-h-[36px] items-center gap-2.5 transition-colors hover:text-brand-cyan"
              >
                <Mail className="h-4 w-4 shrink-0 text-brand-cyan" />
                <span className="break-all">{email}</span>
              </a>
              <a
                href={`tel:${phone}`}
                className="flex min-h-[36px] items-center gap-2.5 transition-colors hover:text-brand-cyan"
              >
                <Phone className="h-4 w-4 shrink-0 text-brand-cyan" />
                <span>{phone}</span>
              </a>
              <div className="flex min-h-[36px] items-center gap-2.5">
                <Smartphone className="h-4 w-4 shrink-0 text-brand-accent" />
                <span className="flex flex-wrap items-center gap-1.5">
                  <a
                    href={`tel:${mobilePrimary}`}
                    className="transition-colors hover:text-brand-cyan"
                  >
                    {mobilePrimary}
                  </a>
                  <span className="text-white/40">/</span>
                  <a
                    href={`tel:${mobileSecondary}`}
                    className="transition-colors hover:text-brand-cyan"
                  >
                    {mobileSecondary}
                  </a>
                </span>
              </div>
            </div>
          </div>

          {/* Pages */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-brand-cyan uppercase">
              Pages
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm font-medium text-slate-200">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[38px] items-center transition-colors hover:text-brand-cyan"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-brand-cyan uppercase">
              Services
            </h3>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-200">
              {services.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services#${s.id}`}
                    className="inline-flex min-h-[38px] items-center gap-2 transition-colors hover:text-brand-cyan"
                  >
                    <span className="text-xs font-bold text-brand-accent tabular-nums">
                      {s.number}.
                    </span>
                    <span>{s.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Embedded Location Map & Quick Actions */}
          <div className="sm:col-span-2 lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.14em] text-brand-cyan uppercase">
              Find Us
            </h3>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/15 bg-white/5 shadow-lg">
              <div className="relative h-44 w-full">
                <iframe
                  title="Sky Print & Advertising Birtamode Location Map"
                  src={MAP_EMBED_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-brand-accent hover:bg-brand-accent"
              >
                <Navigation className="h-3.5 w-3.5 text-brand-accent" />
                <span>Directions</span>
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md bg-brand-action px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-8 text-center text-xs text-slate-300 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {companyName} All rights reserved.
          </p>
          <p>Birtamode, Jhapa, Nepal · Commercial Print &amp; Advertising</p>
        </div>
      </div>
    </footer>
  );
}
