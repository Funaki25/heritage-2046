import type { Metadata, Viewport } from "next";
import { URL_SITE } from "@/site";
import { THEME } from "@/ui/palette";
import "./globals.css";

export const metadata: Metadata = {
  title: "Héritage 2046 : le musée des réussites de l'Humanité",
  description:
    "Musée 3D des inventions, découvertes et aventures humaines de 2006 à 2046. Nuit de l'Info 2026.",
  metadataBase: new URL(URL_SITE),
  // Aperçu du lien quand on le partage (messagerie, réseau social).
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Héritage 2046",
    url: "/",
  },
};

/** Mobile : barre du navigateur aux couleurs du musée, contrôles natifs sombres, clavier qui ne masque rien. */
export const viewport: Viewport = {
  themeColor: THEME.fond,
  colorScheme: "dark",
  // Le clavier du téléphone réduit la page au lieu de cacher le champ du copilote.
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-fond font-sans text-texte">
        {/* Clavier : premier Tab, on saute directement au contenu de la page. */}
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-texte focus:px-4 focus:py-2 focus:font-semibold focus:text-fond"
        >
          Aller au contenu
        </a>
        <div id="contenu" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          {children}
        </div>
      </body>
    </html>
  );
}
