import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'https://dummyjson.com',
      },
    ],
  },
};

export default nextConfig;
