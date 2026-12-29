import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Le dice a los buscadores qué pueden rastrear: todo lo público, nada del admin ni
// del fichaje (privados). Next lo sirve en /robots.txt.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/fichaje"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
