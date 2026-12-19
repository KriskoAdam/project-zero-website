import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  experimental: {
    // Smaller client bundles: only the icons actually used are shipped.
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
