import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EPOQUES, THEME } from "@/ui/palette";
import manifest from "./manifest";

describe("manifeste et icône", () => {
  it("installe le musée en plein écran, en français, aux couleurs du fond", () => {
    expect(manifest()).toMatchObject({
      short_name: "Héritage 2046",
      lang: "fr",
      start_url: "/",
      display: "standalone",
      background_color: THEME.fond,
      theme_color: THEME.fond,
    });
  });

  it("utilise une icône qui existe, avec une bande par salle", () => {
    expect(manifest().icons).toEqual([{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }]);
    const fichier = "src/app/icon.svg";
    expect(existsSync(fichier)).toBe(true);
    const svg = readFileSync(fichier, "utf8");
    for (const e of Object.values(EPOQUES)) expect(svg).toContain(`fill="${e.accent}"`);
  });
});
