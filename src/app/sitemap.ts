import type { MetadataRoute } from "next";
import { PAGES_PUBLIQUES, URL_SITE } from "@/site";

/** Plan du site : les 4 pages publiques, l'accueil en premier. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES_PUBLIQUES.map((page, i) => ({
    url: page === "/" ? URL_SITE : `${URL_SITE}${page}`,
    priority: i === 0 ? 1 : 0.8,
  }));
}
