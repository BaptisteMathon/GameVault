import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.igdb.com',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com', // Utile pour les photos de profil
      }
    ],
  },
};

export default nextConfig;