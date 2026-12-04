import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { THEME } from "@/ui/palette";
import RootLayout, { metadata, viewport } from "./layout";

describe("layout racine", () => {
  it("déclare la langue française pour les lecteurs d'écran", () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>contenu</p>
      </RootLayout>,
    );
    expect(html).toContain('<html lang="fr"');
    expect(html).toContain("<p>contenu</p>");
    expect(metadata.title).toContain("Héritage 2046");
  });

  it("adapte le navigateur mobile au musée sombre", () => {
    expect(viewport).toEqual({
      themeColor: THEME.fond,
      colorScheme: "dark",
      interactiveWidget: "resizes-content",
    });
  });

  it("prépare un aperçu en français quand on partage le lien du musée", () => {
    expect(String(metadata.metadataBase)).toBe("https://heritage-2046.vercel.app/");
    expect(metadata.openGraph).toMatchObject({ locale: "fr_FR", siteName: "Héritage 2046" });
  });

  it("offre un lien d'évitement « Aller au contenu » au clavier", () => {
    const html = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <p>contenu</p>
      </RootLayout>,
    );
    expect(html).toMatch(/<a href="#contenu"[^>]*>Aller au contenu<\/a>/);
    expect(html).toMatch(/<div id="contenu" tabindex="-1"[^>]*><p>contenu<\/p><\/div>/);
  });
});
