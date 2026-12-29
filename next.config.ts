import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  rewrites: async () => [{ source: "/design-system", destination: "/design-system.html" }],
};

export default nextConfig;
