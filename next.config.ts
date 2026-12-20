import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is NOT turned on (create-next-app --no-cache-components),
  // as in the course: caching is decided per fetch with `cache: "no-store"` or
  // `next: { revalidate }`, and per route with `export const dynamic`.

  // Tailwind v4 runs as a Turbopack loader (there's no tailwind.config file)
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
