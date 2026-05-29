import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.1.18'],
  async redirects() {
    return [
      {
        source: "/predictor",
        destination: "/tracker",
        permanent: true,
      },
      {
        source: "/readiness",
        destination: "/tracker",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
