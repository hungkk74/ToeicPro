import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mascotAssetsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'src', 'assets', 'mascot');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  webpack(config) {
    // Mascot SVGs are imported as raw markup (`?raw`) and inlined, so CSS can animate their layer ids.
    const imageRule = config.module.rules.find((rule) => rule?.loader === 'next-image-loader');
    imageRule?.resourceQuery?.not?.push(/raw/);
    config.module.rules.push({ include: mascotAssetsDir, resourceQuery: /raw/, type: 'asset/source' });
    return config;
  },
};

export default nextConfig;
