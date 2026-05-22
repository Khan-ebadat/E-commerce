import type { NextConfig } from 'next';
import withPWAInit from 'next-pwa';

const withPWA = withPWAInit({
  dest: 'public',
  register: true,
  skipWaiting: true,
});

const nextConfig: NextConfig = {
  images: {
    // Allow all HTTPS images (covers Supabase, placehold.co, and any other CDN)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
    // Disable Next.js image optimization for external URLs fetched at runtime
    // so <img> tags always work without needing domain whitelisting
    unoptimized: false,
  },
};

export default withPWA(nextConfig);