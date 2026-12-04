import type { MetadataRoute } from "next";
import { THEME } from "@/ui/palette";

/** Sur téléphone, « Ajouter à l'écran d'accueil » ouvre le musée en plein écran, à ses couleurs. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Héritage 2046 : le musée des réussites de l'Humanité",
    short_name: "Héritage 2046",
    description: "Musée 3D des réussites humaines de 2006 à 2046.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: THEME.fond,
    theme_color: THEME.fond,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
