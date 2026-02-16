/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use Next's standalone output so we can upload a self-contained server to low-memory hosts
  // Standalone bundles the minimal production server + required packages into
  // `.next/standalone` so the remote server doesn't need to run `npm install` or `next build`.
  output: 'standalone',
  // by default we only serve images that are stored in the
  // application itself (under public/ or uploads/).  external URLs are not
  // permitted so that the site can run completely offline and users must
  // upload their own assets.
  images: {
    remotePatterns: [],
  },
  compress: true,
  devIndicators: {
    buildActivity: false,
  },
  experimental: {
    optimizeCss: true,
    scrollRestoration: true,
  },
};

module.exports = nextConfig;
