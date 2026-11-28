import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http', hostname: '**' },
    ],
  },
  // Categories merged into others (RETIRED_CATEGORIES in src/lib/categories.ts)
  async redirects() {
    return [
      { source: '/category/ipo', destination: '/category/markets', permanent: true },
      { source: '/category/economy', destination: '/category/finance', permanent: true },
    ];
  },
};

export default nextConfig;
