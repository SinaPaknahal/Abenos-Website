/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Static export keeps hosting simple (any static host / CDN). Remove when a backend is added.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Dev only: lets phones on the same private network (home/office Wi-Fi) load the dev server.
  // Wildcards cover the private IPv4 ranges, so no machine-specific IP is stored. Ignored in production.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};
export default nextConfig;
