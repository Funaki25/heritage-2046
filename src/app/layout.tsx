import type { Metadata, Viewport } from "next";
import { THEME } from "@/ui/palette";
import "./globals.css";

export const metadata: Metadata = {
  title: "Héritage 2046 : le musée des réussites de l'Humanité",
  description:
    "Musée 3D des inventions, découvertes et aventures humaines de 2006 à 2046. Nuit de l'Info 2026.",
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
      <body className="flex min-h-full flex-col bg-fond font-sans text-texte">{children}</body>
    </html>
  );
}
