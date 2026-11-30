"use client";

import { PageShell } from "@/components/layout/PageShell";
import { HeroScrollExperience } from "@/components/sections/HeroScrollExperience";
import { TopServicesPreview } from "@/components/sections/TopServicesPreview";
import { GallerySection } from "@/components/sections/GallerySection";
import { CTASection } from "@/components/sections/CTASection";
import { usePublicHomeQuery } from "@/hooks/queries/usePublicData";

export default function HomePage() {
  const { data } = usePublicHomeQuery();

  const featuredServices = data?.services
    ? (() => {
        const featured = data.services.filter((s) => s.isFeatured);
        return (featured.length > 0 ? featured : data.services).slice(0, 4);
      })()
    : undefined;

  return (
    <PageShell>
      {(openQuoteFor) => (
        <>
          <HeroScrollExperience
            onRequestQuote={openQuoteFor}
            settings={data?.settings}
          />
          <TopServicesPreview
            onSelectService={openQuoteFor}
            services={featuredServices}
            portfolioItems={data?.portfolio}
          />
          <GallerySection
            items={data?.gallery}
            onRequestQuote={openQuoteFor}
          />
          <CTASection onRequestQuote={() => openQuoteFor("Printing Works")} />
        </>
      )}
    </PageShell>
  );
}
