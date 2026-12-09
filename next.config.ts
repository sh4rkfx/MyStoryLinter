import type { NextConfig } from "next";

/*
 * Static export: the page has no server code. The check runs entirely in the browser.
 * PAGES=1 (set by `npm run build:pages`) builds for GitHub Pages: every URL gets the path /MyStoryLinter and the
 * start page is the tool (see src/app/site.ts).
 */
const pages = process.env.PAGES === "1";

const nextConfig: NextConfig = {
  output: "export",
  ...(pages ? { basePath: "/MyStoryLinter" } : {}),
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
