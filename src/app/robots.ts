import type { MetadataRoute } from "next";
import { URL_SITE } from "@/site";

/** Tout le musée est public ; seule l'API du copilote n'a rien à faire dans un moteur de recherche. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${URL_SITE}/sitemap.xml`,
  };
}
