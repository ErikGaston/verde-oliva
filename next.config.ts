import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// Headers de seguridad para todas las respuestas (VO-47). Son protecciones por
// defecto, del mismo tipo que el rate limit: endurecen el sitio sin pedir nada al
// usuario. No incluyen un CSP de script-src/connect-src (lockdown de scripts), que
// necesitaría nonces por los scripts inline de Next y el cliente de Sentry: eso es
// una pieza aparte, más grande. Acá va lo seguro que cubre el riesgo real.
const headersDeSeguridad = [
  // Clickjacking: nadie puede meter el sitio (ni el login del admin) en un iframe.
  // frame-ancestors es el reemplazo moderno; X-Frame-Options cubre navegadores viejos.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  // El navegador respeta el content-type declarado y no adivina (evita que un
  // archivo se interprete como script).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No filtrar la URL completa (con query) a sitios externos.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Forzar HTTPS por un año. Solo lo honran los navegadores sobre HTTPS, así que en
  // dev (localhost, HTTP) se ignora. Sin preload: es difícil de revertir.
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  // Apagar APIs del navegador que la app no usa.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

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
  async headers() {
    return [{ source: "/:path*", headers: headersDeSeguridad }];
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
