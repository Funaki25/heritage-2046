import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Héritage 2046 : le musée des réussites de l'Humanité",
  description:
    "Musée 3D des inventions, découvertes et aventures humaines de 2006 à 2046. Nuit de l'Info 2026.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-fond font-sans text-texte">{children}</body>
    </html>
  );
}
