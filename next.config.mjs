/** @type {import('next').NextConfig} */
const nextConfig = {
  // eslint option removed: Next.js no longer supports `eslint` in next.config.
  // If you want to ignore ESLint during CI/builds, use the `next lint` CLI or
  // configure ESLint via its own config files (.eslintrc.*) and CI scripts.

  // Keep the typescript option (optional, but present in the original config).
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: process.cwd(),
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/login',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
