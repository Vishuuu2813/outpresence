/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
  // sharp is a native module: keep it out of the bundler.
  serverExternalPackages: ['sharp', 'mongoose'],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
