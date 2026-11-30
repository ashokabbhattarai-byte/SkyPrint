"use client";

import { PageShell } from "@/components/layout/PageShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { AboutSection } from "@/components/sections/AboutSection";
import { WhyChooseUsSection } from "@/components/sections/WhyChooseUsSection";
import { CapabilitiesSection } from "@/components/sections/CapabilitiesSection";
import { CTASection } from "@/components/sections/CTASection";

export default function AboutPage() {
  return (
    <PageShell>
      {(openQuoteFor) => (
        <>
          <section className="border-b border-border-subtle bg-surface-subtle pt-28 pb-10 sm:pt-32">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Breadcrumbs
                items={[{ label: "Home", href: "/" }, { label: "About" }]}
              />
              <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.03em] text-heading sm:text-5xl">
                Inside Sky Print{" "}
                <span className="text-brand">Studio.</span>
              </h1>
            </div>
          </section>

          <AboutSection />
          <WhyChooseUsSection />
          <CapabilitiesSection />
          <CTASection onRequestQuote={() => openQuoteFor("Printing Works")} />
        </>
      )}
    </PageShell>
  );
}
