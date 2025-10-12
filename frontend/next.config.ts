import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  output: 'export',
  eslint: {
    // ✅ Warning: This disables linting completely during builds
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
