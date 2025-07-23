/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'localhost',
      'your-convex-deployment.convex.cloud',
      'img.clerk.com', // Clerk profile images
    ],
    formats: ['image/webp', 'image/avif'],
  },
  experimental: {
    serverComponentsExternalPackages: ['convex'],
  },
};

export default nextConfig;
