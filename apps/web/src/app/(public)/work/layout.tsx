import type { Metadata } from "next";

const title = "Our Work & Portfolio Showcase";
const description =
  "Browse completed flex banners, 3D acrylic & LED signboards, commercial offset print runs, packaging, and branding projects by Sky Print & Advertising Pvt. Ltd. in Jhapa, Nepal.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/work",
  },
  openGraph: {
    title: `${title} | Sky Print & Advertising`,
    description,
    url: "/work",
    type: "website",
    images: [
      {
        url: "/images/large-format-signage.webp",
        width: 1200,
        height: 630,
        alt: "Sky Print & Advertising signage and portfolio showcase",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Sky Print & Advertising`,
    description,
    images: ["/images/large-format-signage.webp"],
  },
};

export default function WorkLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
