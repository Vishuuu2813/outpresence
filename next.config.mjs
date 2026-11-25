import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    // Keep dev artifacts separate from production builds so `npm run build` never corrupts a running `npm run dev`.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    reactStrictMode: true,
    poweredByHeader: false,
    compress: true,
    async headers() {
      return [
        {
          source: '/(.*)',
          headers: [
            { key: 'X-Content-Type-Options', value: 'nosniff' },
            { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
            { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          ],
        },
      ];
    },
    images: {
      formats: ['image/avif', 'image/webp'],
      deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920],
      imageSizes: [32, 48, 64, 96, 128, 256, 384],
      minimumCacheTTL: 2678400,
      remotePatterns: [
        { protocol: 'https', hostname: '**' },
      ],
    },
    // sharp is a native module: keep it out of the bundler.
    serverExternalPackages: ['sharp', 'mongoose'],
    experimental: {
      optimizePackageImports: ['lucide-react', 'sweetalert2', 'qrcode'],
    },
    eslint: {
      ignoreDuringBuilds: true,
    },
  };
}
