import type { NextConfig } from "next";

const isStatic = process.env.WTGG_STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") ?? "";

const nextConfig: NextConfig = {
  ...(isStatic ? { output: "export", trailingSlash: true } : {}),
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  images: {
    ...(isStatic ? { unoptimized: true } : { formats: ["image/avif", "image/webp"] }),
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-**",
      },
    ],
  },
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
