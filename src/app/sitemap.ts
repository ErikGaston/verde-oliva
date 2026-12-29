import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Mapa del sitio para los buscadores: solo las páginas públicas. Next lo sirve en
// /sitemap.xml y robots.ts lo referencia.
export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();
  return [
    { url: SITE_URL, lastModified: ahora, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/menu`, lastModified: ahora, changeFrequency: "daily", priority: 0.9 },
  ];
}
