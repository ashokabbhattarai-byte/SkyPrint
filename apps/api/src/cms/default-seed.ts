import type {
  GalleryItem,
  PortfolioItem,
  ServiceCategory,
  SiteSettings,
} from "@skyprint/shared";

export const DEFAULT_SETTINGS: SiteSettings = {
  companyName: "Sky Print & Advertising Pvt. Ltd.",
  shortName: "Sky Print",
  tagline: "From a Blank Canvas to a Brilliant Impression.",
  phone: "023-590505",
  mobilePrimary: "9852682481",
  mobileSecondary: "9817072805",
  email: "skyprintadv.pvtltd@gmail.com",
  fullAddress:
    "Behind Siddhartha Bank & Janata Bank, Bhadrapur Road, Birtamode, Jhapa, Nepal",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Sky+Print+%26+Advertising+Pvt.+Ltd.+Bhadrapur+Road+Birtamode+Jhapa+Nepal",
  heroTitle: "Turning Ideas Into Impressions.",
  heroSubtitle:
    "Flex banners, visiting cards, LED signboards, packaging and custom gifts: designed, printed and finished under one roof.",
};

export const DEFAULT_SERVICES: ServiceCategory[] = [
  {
    id: "printing-works",
    number: "01",
    title: "Printing Works",
    tagline: "Crisp Commercial & Corporate Print",
    description:
      "High-definition offset and digital paper printing engineered for sharp typography, true color fidelity, and consistent stock weight across every batch.",
    image: "/images/packaging-and-cards.webp",
    accent: "blue",
    layoutVariant: "wide",
    items: [
      "Visiting Cards",
      "Letterheads",
      "Bills and Invoices",
      "Brochures and Catalogues",
      "Flyers and Pamphlets",
      "Posters",
      "Books and Magazines",
      "Calendars",
      "Stickers and Labels",
      "Invitation Cards",
      "Certificates",
    ],
  },
  {
    id: "flex-large-format",
    number: "02",
    title: "Flex & Large Format Printing",
    tagline: "High-Impact Outdoor & Event Scale",
    description:
      "Weather-resistant wide-format flex, vinyl, and architectural media printed with industrial inkjet precision for vivid visibility from street to stage.",
    image: "/images/studio-press.webp",
    accent: "cyan",
    layoutVariant: "tall",
    items: [
      "Flex Printing",
      "Flex Banners",
      "Event Backdrops",
      "Promotional Banners",
      "Hoardings",
      "Vinyl Printing",
      "One-Way Vision",
      "Sunboard Printing",
      "Photo Printing",
    ],
  },
  {
    id: "advertising-signboards",
    number: "03",
    title: "Advertising & Signboard Works",
    tagline: "Architectural Signage & Illuminated Branding",
    description:
      "Custom-fabricated indoor and outdoor sign systems combining ACP cladding, laser-cut acrylic, 3D channel lettering, and precision LED illumination.",
    image: "/images/large-format-signage.webp",
    accent: "deep",
    layoutVariant: "wide",
    items: [
      "2D Signboards",
      "3D Letter Boards",
      "ACP Boards",
      "Acrylic Boards",
      "LED Signboards",
      "Neon Signs",
      "Glow Signs",
      "Directional Signs",
      "Indoor and Outdoor Branding",
    ],
  },
  {
    id: "design-graphics",
    number: "04",
    title: "Design & Graphics",
    tagline: "Brand Identity & Print-Ready Prepress",
    description:
      "Studio graphic design built specifically for real-world print tolerances, color separation, die-lines, and cohesive visual identity.",
    image: "/images/design-prepress.webp",
    accent: "orange",
    layoutVariant: "square",
    items: [
      "Logo Design",
      "Branding Design",
      "Graphic Design",
      "Social Media Post Design",
      "Print Layout Design",
      "Advertisement Design",
    ],
  },
  {
    id: "finishing-binding",
    number: "05",
    title: "Finishing & Binding",
    tagline: "Tactile Protection & Precision Assembly",
    description:
      "Commercial post-press finishing that elevates durability and hand-feel through controlled lamination, clean creasing, and structured binding.",
    image: "/images/finishing-binding.webp",
    accent: "blue",
    layoutVariant: "square",
    items: [
      "Lamination (Matte, Glossy, Thermal)",
      "Spiral Binding",
      "Wiro Binding",
      "Hard Binding",
      "Perfect Binding",
      "Creasing",
      "Perforation",
      "Numbering",
      "Die-Cutting",
    ],
  },
  {
    id: "promotional-customized",
    number: "06",
    title: "Promotional & Customized Products",
    tagline: "Branded Merchandise, IDs & Corporate Gifting",
    description:
      "Custom-imprinted apparel, drinkware, recognition plaques, and event merchandise produced with vibrant sublimation, UV, and transfer workflows.",
    image: "/images/promotional-gifts.webp",
    accent: "orange",
    layoutVariant: "tall",
    items: [
      "T-Shirt Printing",
      "Mug Printing",
      "Cap Printing",
      "Pen Printing",
      "Keyring Printing",
      "ID Card Printing",
      "Lanyard Printing",
      "Award and Trophy Printing",
      "Stamp Making (Rubber Stamp, Self-Ink Stamp)",
      "Corporate Gifts",
      "Custom Merchandise",
    ],
  },
  {
    id: "packaging-product",
    number: "07",
    title: "Packaging & Product Printing",
    tagline: "Retail Packaging, Labels & Branded Bags",
    description:
      "Structural packaging boxes, retail carry bags, and custom product labels engineered to protect goods and command shelf attention.",
    image: "/images/packaging-and-cards.webp",
    accent: "cyan",
    layoutVariant: "wide",
    items: [
      "Box Printing",
      "Paper Bag Printing",
      "Non-Woven Bag Printing",
      "Product Label Printing",
      "Barcode and QR Sticker Printing",
      "Custom Packaging Design",
    ],
  },
];

export const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: "flex-hoarding-system",
    title: "Wide-Format Commercial Press & Banner Suite",
    category: "Large Format & Flex",
    image: "/images/studio-press.webp",
    finishSpec: "Starflex / Solvent Outdoor Ink",
    dimensions: "Custom Roll up to 10 ft Wide",
    description:
      "Representative showcase demonstrating high-density CMYK wide-format flex banners, event backdrops, and outdoor hoarding output built for high contrast and weather resistance.",
    isRepresentativeSample: true,
  },
  {
    id: "corporate-stationery-pack",
    title: "Corporate Stationery, Cards & Catalogues",
    category: "Print & Stationery",
    image: "/images/packaging-and-cards.webp",
    finishSpec: "350 GSM Matte Laminated + Spot Accent",
    dimensions: "Standard 90×54mm & A4 Tri-Fold",
    description:
      "Representative showcase of matte-laminated visiting cards, folded brochures, branded stationery, and coordinated print collateral.",
    isRepresentativeSample: true,
  },
  {
    id: "acrylic-led-signage",
    title: "Illuminated 3D Acrylic & ACP Facade Signage",
    category: "Signboards & LED",
    image: "/images/large-format-signage.webp",
    finishSpec: "Laser-Cut Acrylic + Brushed ACP + LED",
    dimensions: "Architectural Custom Fabrication",
    description:
      "Representative showcase illustrating 3D backlit channel signage, ACP board backing, and taut exterior banner displays.",
    isRepresentativeSample: true,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "flex-press-line-1",
    title: "Wide-Format Flex Printing Press",
    category: "Large Format",
    image: "/images/gallery/flex-press-1.webp",
    caption:
      "Active wide-format solvent press on our Birtamode production floor for outdoor flex banners, hoardings, and event backdrops.",
    spec: "High-Density CMYK · Up to 10 ft Roll",
    aspect: "wide",
  },
  {
    id: "digital-press-unit-1",
    title: "Commercial Digital Production Press",
    category: "Press Floor",
    image: "/images/gallery/digital-press-1.webp",
    caption:
      "Precision digital press calibrated for sharp typography on visiting cards, brochures, letterheads, and short-run catalogs.",
    spec: "Up to 350 GSM Art Card",
    aspect: "standard",
  },
  {
    id: "cutting-plotter-bay",
    title: "Precision Vinyl Cutting Plotter",
    category: "Print & Finishing",
    image: "/images/gallery/cutting-plotter.webp",
    caption:
      "Contour cutting and die-line plotter for custom stickers, vehicle graphics, frosted glass vinyl, and retail labels.",
    spec: "Optical Contour Registration",
    aspect: "standard",
  },
  {
    id: "flex-press-line-2",
    title: "High-Speed Solvent Banner Line",
    category: "Large Format",
    image: "/images/gallery/flex-press-2.webp",
    caption:
      "Dedicated roll-to-roll solvent printer engineered for weather-resistant outdoor signage and multi-panel backdrops.",
    spec: "UV-Stable Outdoor Ink",
    aspect: "standard",
  },
  {
    id: "cmyk-printhead-detail",
    title: "CMYK Printhead & Nozzle Calibration",
    category: "Press Floor",
    image: "/images/cmyk-printheads.webp",
    caption:
      "Continuous ink delivery and ICC-profiled droplet calibration ensuring consistent brand colors across reprints.",
    spec: "4-Channel CMYK Calibration",
    aspect: "standard",
  },
  {
    id: "digital-press-unit-2",
    title: "Color Proofing & Sheet-Fed Unit",
    category: "Press Floor",
    image: "/images/gallery/digital-press-2.webp",
    caption:
      "Sheet-fed digital unit handling corporate stationery, certificates, flyers, and urgent same-day commercial print runs.",
    spec: "Fast Turnaround Sheet-Fed",
    aspect: "wide",
  },
  {
    id: "illuminated-led-signage",
    title: "3D Acrylic & Illuminated LED Facade",
    category: "Print & Finishing",
    image: "/images/large-format-signage.webp",
    caption:
      "Custom laser-cut acrylic letters, brushed ACP cladding, and backlit LED storefront boards fabricated in-house.",
    spec: "ACP + Laser Acrylic + LED",
    aspect: "wide",
  },
  {
    id: "studio-printer-bay",
    title: "Birtamode Press & Finishing Bay",
    category: "Print & Finishing",
    image: "/images/gallery/printer-bay.webp",
    caption:
      "Our in-house production floor behind Siddhartha Bank & Janata Bank, Bhadrapur Road, Birtamode.",
    spec: "End-to-End In-House Production",
    aspect: "wide",
  },
];
