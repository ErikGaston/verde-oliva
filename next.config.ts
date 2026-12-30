import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  /* config options here */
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

// Envuelve la config con Sentry para instrumentar el build. No se suben source maps
// (no configuramos authToken), así que no hace falta ningún secreto en el build.
export default withSentryConfig(nextConfig, {
  org: "proyectos-prod",
  project: "verde-oliva",
  // Silencioso salvo en CI (no ensucia el build local).
  silent: !process.env.CI,
});
