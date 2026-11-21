import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
export default function nextConfig(phase) {
  return {
    // Keep dev artifacts separate from production builds so `npm run build` never corrupts a running `npm run dev`.
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
    reactStrictMode: true,
    images: {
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
