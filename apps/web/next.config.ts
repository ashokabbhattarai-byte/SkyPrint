import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next 16 blocks cross-origin requests to dev assets (/_next/*, HMR).
  // Without this, the page loads over an ngrok tunnel but its JS returns 403,
  // so React never hydrates and scroll-driven sections (GSAP, Lenis) stay frozen.
  allowedDevOrigins: [
    "*.ngrok-free.dev",
    "*.ngrok-free.app",
    "*.ngrok.app",
    "*.ngrok.io",
  ],
  async rewrites() {
    // On Vercel there is no localhost API: proxy to the deployed API project.
    // Set API_INTERNAL_URL to override (e.g. a custom API domain).
    const apiBase =
      process.env.API_INTERNAL_URL ||
      (process.env.VERCEL
        ? "https://sky-print-hxhz.vercel.app/api"
        : "http://localhost:5000/api");
    return [
      {
        source: "/api/:path*",
        destination: `${apiBase}/:path*`,
      },
    ];
  },
  // public/ files are served with max-age=0 by default, so every visit
  // re-requests all ~240 hero frames. Let browsers keep them for a week.
  async headers() {
    const cache = [
      {
        key: "Cache-Control",
        value: "public, max-age=604800, stale-while-revalidate=86400",
      },
    ];
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
    ];
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/sequences/:path*", headers: cache },
      { source: "/images/:path*", headers: cache },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
