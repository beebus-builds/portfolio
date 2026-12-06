import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dev-only convenience: set DEV_ORIGINS in .env (e.g. your LAN IP) to reach
  // the dev server from other devices.
  allowedDevOrigins: process.env.DEV_ORIGINS
    ? process.env.DEV_ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : [],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
