/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // GitHub Pages: الموقع بينشر تحت /gaza-learn/
  basePath: '/gaza-learn',
  assetPrefix: '/gaza-learn/',
};

module.exports = nextConfig;
