import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  trailingSlash: true,
  serverExternalPackages: ["web-push"],
  images: { unoptimized: true },
  // Dev only: lets phones on the same private network (home/office Wi-Fi) load the dev server.
  // Wildcards cover the private IPv4 ranges, so no machine-specific IP is stored. Ignored in production.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};
export default (phase) => ({
  ...nextConfig,
  // Keep production builds from replacing files used by the running dev server.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
});
