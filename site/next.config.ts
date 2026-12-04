import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // پیش‌نمایش محلی با 127.0.0.1 باز می‌شود؛ بدون این، Next منابع توسعه را
  // برای این مبدأ مسدود می‌کند و صفحه hydrate نمی‌شود (دکمه‌ها بی‌اثر می‌شوند).
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
