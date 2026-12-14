import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/design.html",
        destination: "/design",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
