import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EPOQUES, THEME } from "./palette";

const css = readFileSync("src/app/globals.css", "utf8");
const variable = (nom: string) => new RegExp(`--color-${nom}:\\s*([^;]+);`).exec(css)?.[1].trim();

describe("globals.css et palette.ts", () => {
  it("utilisent exactement les mêmes couleurs", () => {
    expect(variable("fond")).toBe(THEME.fond);
    expect(variable("panneau")).toBe(THEME.panneau);
    expect(variable("texte")).toBe(THEME.texte);
    expect(variable("texte-doux")).toBe(THEME.texteDoux);
    expect(variable("bordure")).toBe(THEME.bordure);
    expect(variable("alerte")).toBe(THEME.alerte);
    for (const [salle, e] of Object.entries(EPOQUES)) {
      expect(variable(salle)).toBe(e.accent);
      expect(variable(`${salle}-doux`)).toBe(e.accentDoux);
    }
  });

  it("déclare une page sombre, pour que les menus natifs ne soient pas clairs et illisibles", () => {
    expect(css).toMatch(/color-scheme:\s*dark/);
  });
});
