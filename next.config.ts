import type { NextConfig } from "next";

/* Static export: the page has no server code. The check runs entirely in the browser. */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
