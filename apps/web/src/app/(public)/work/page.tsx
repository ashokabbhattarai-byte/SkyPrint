"use client";

import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { CTASection } from "@/components/sections/CTASection";
import { usePublicPortfolioQuery } from "@/hooks/queries/usePublicData";

export default function WorkPage() {
  const { data: portfolioItems } = usePublicPortfolioQuery();

  return (
    <PageShell>
      {(openQuoteFor) => (
        <>
          <section className="border-b border-border-subtle bg-surface-subtle pt-28 pb-10 sm:pt-32">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Breadcrumbs
                items={[{ label: "Home", href: "/" }, { label: "Our Work" }]}
              />
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] text-heading sm:text-5xl">
                Our Work &amp;{" "}
                <span className="text-brand">Showcase.</span>
              </h1>
            </div>
          </section>

          <PortfolioSection
            items={portfolioItems}
            onRequestSimilar={(title) => openQuoteFor(title)}
          />
          <CTASection onRequestQuote={() => openQuoteFor("Printing Works")} />
        </>
      )}
    </PageShell>
  );
}
