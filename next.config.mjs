/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['mongoose', 'bcrypt'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
