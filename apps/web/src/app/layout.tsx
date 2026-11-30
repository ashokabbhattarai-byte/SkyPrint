import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { COMPANY_INFO } from "@/data/company";
import { QueryProvider } from "@/providers/QueryProvider";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://skyprint.com.np";

const SITE_TITLE =
  "Sky Print & Advertising Pvt. Ltd. | Birtamode, Jhapa, Nepal";
const SITE_DESCRIPTION =
  "From a Blank Canvas to a Brilliant Impression. Commercial digital & offset printing, flex & large-format banners, 3D acrylic & LED signboards, graphic design, finishing, and custom packaging in Birtamode, Jhapa, Nepal.";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Sky Print & Advertising",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Sky Print & Advertising",
    "Printing Birtamode",
    "Flex Printing Jhapa",
    "LED Signboard Nepal",
    "Commercial Printing",
    "Packaging Printing",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: COMPANY_INFO.name,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/images/studio-press.webp",
        width: 1200,
        height: 630,
        alt: "Sky Print & Advertising Pvt. Ltd. press and studio in Birtamode, Jhapa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/images/studio-press.webp"],
  },
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: COMPANY_INFO.name,
  url: SITE_URL,
  logo: `${SITE_URL}/logo/sky-print-logo.png`,
  image: `${SITE_URL}/images/studio-press.webp`,
  description: SITE_DESCRIPTION,
  telephone: COMPANY_INFO.phone,
  email: COMPANY_INFO.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Behind Siddhartha Bank & Janata Bank, Bhadrapur Road",
    addressLocality: "Birtamode",
    addressRegion: "Jhapa",
    addressCountry: "NP",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: `+977-${COMPANY_INFO.mobilePrimary}`,
    contactType: "customer service",
    areaServed: "NP",
  },
  hasMap: COMPANY_INFO.googleMapsUrl,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-dvh bg-surface text-body antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd),
          }}
        />
        <QueryProvider>
          {children}
          <Toaster richColors position="top-right" closeButton />
        </QueryProvider>
      </body>
    </html>
  );
}
