"use client";

import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { CTASection } from "@/components/sections/CTASection";
import { usePublicServicesQuery } from "@/hooks/queries/usePublicData";

export default function ServicesPage() {
  const { data: services = [] } = usePublicServicesQuery();

  return (
    <PageShell>
      {(openQuoteFor) => (
        <>
          <section className="border-b border-border-subtle bg-surface pt-28 pb-12 sm:pt-32">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Breadcrumbs
                items={[{ label: "Home", href: "/" }, { label: "Services" }]}
              />

              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] text-heading sm:text-5xl">
                All Printing &amp; Advertising{" "}
                <span className="text-brand">Services.</span>
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-body/80">
                Complete directory of the services we provide. Jump directly to
                any service or request a custom production quote.
              </p>

              <div className="mt-7 flex flex-wrap gap-2">
                {services.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="inline-flex min-h-[40px] items-center rounded-md border border-border-subtle bg-surface-subtle px-3.5 py-1.5 text-xs font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
                  >
                    <span className="mr-1.5 text-brand-accent">{s.number}.</span>
                    {s.title}
                  </a>
                ))}
              </div>
            </div>
          </section>

          <ServicesSection services={services} onSelectService={openQuoteFor} />
          <CTASection onRequestQuote={() => openQuoteFor("Printing Works")} />
        </>
      )}
    </PageShell>
  );
}
