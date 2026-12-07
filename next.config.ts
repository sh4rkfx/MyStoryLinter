import type { NextConfig } from "next";

/*
 * Static export: the page has no server code. The check runs entirely in the browser.
 * ASSET_PREFIX (set by `npm run build:embed`) moves all assets to /lintmystory/_next/, so the export can be
 * copied into johannesvollmer.de without clashing with the website's own /_next/ folder.
 */
const assetPrefix = process.env.ASSET_PREFIX || undefined;

const nextConfig: NextConfig = {
  output: "export",
  assetPrefix,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
