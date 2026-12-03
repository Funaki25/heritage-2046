import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Image Docker légère : serveur Node autonome (pas d'export statique, la fonction serveur du copilote en a besoin).
  output: "standalone",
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
