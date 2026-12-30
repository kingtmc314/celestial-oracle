import type { NextConfig } from 'next';

const isGithubPages = process.env.GITHUB_PAGES === 'true';
const repoBasePath = process.env.NEXT_PUBLIC_BASE_PATH || (isGithubPages ? '/celestial-oracle' : '');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(isGithubPages
    ? {
        output: 'export',
        trailingSlash: true,
        basePath: repoBasePath,
        assetPrefix: `${repoBasePath}/`,
        images: { unoptimized: true },
      }
    : {
        async headers() {
          return [
            {
              source: '/(.*)',
              headers: [
                {
                  key: 'X-Privacy-Mode',
                  value: 'LOCAL-ONLY-ZERO-CLOUD',
                },
                {
                  key: 'Referrer-Policy',
                  value: 'no-referrer',
                },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
