import type { Metadata } from "next";

const title = "About Our Press & Studio";
const description =
  "Learn about Sky Print & Advertising Pvt. Ltd. on Bhadrapur Road, Birtamode, Jhapa, Nepal: our in-house printing equipment, prepress studio, finishing capabilities, and quality standards.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `${title} | Sky Print & Advertising`,
    description,
    url: "/about",
    type: "website",
    images: [
      {
        url: "/images/studio-press.webp",
        width: 1200,
        height: 630,
        alt: "Inside Sky Print & Advertising studio and press in Birtamode",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Sky Print & Advertising`,
    description,
    images: ["/images/studio-press.webp"],
  },
};

export default function AboutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
