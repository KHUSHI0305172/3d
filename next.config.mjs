/** @type {import('next').NextConfig} */
const longCache = [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }];
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/projects/:path*', headers: longCache },
      { source: '/occt/:path*', headers: longCache },
      { source: '/:file(logo-.*\\.png)', headers: longCache },
      { source: '/:file(.*\\.(?:png|jpg|jpeg|webp|svg|ico))', headers: longCache },
    ];
  },
};
export default nextConfig;
