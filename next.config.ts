import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // English and Japanese pages have separate root layouts, so unmatched URLs need their own 404 page.
    globalNotFound: true,
  },
};

export default nextConfig;
