import type { Metadata } from "next";

const title = "Printing & Advertising Services";
const description =
  "Explore the complete list of services provided by Sky Print & Advertising Pvt. Ltd. in Birtamode, Jhapa: offset & digital printing, flex banners, 3D acrylic & LED signboards, graphic design, finishing, and custom packaging.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: `${title} | Sky Print & Advertising`,
    description,
    url: "/services",
    type: "website",
    images: [
      {
        url: "/images/cmyk-printheads.webp",
        width: 1200,
        height: 630,
        alt: "Sky Print & Advertising CMYK commercial printing services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Sky Print & Advertising`,
    description,
    images: ["/images/cmyk-printheads.webp"],
  },
};

export default function ServicesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
