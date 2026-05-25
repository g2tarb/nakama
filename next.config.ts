import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    return [
      { source: '/recherche', destination: '/accueil', permanent: true },
      { source: '/recherche/:path*', destination: '/accueil', permanent: true },
    ];
  },
};

export default nextConfig;
