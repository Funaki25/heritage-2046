import { describe, expect, it } from "vitest";
import { RATIO_TOILE, recadrer, replierTexte, STYLES_CADRE } from "./cadrage";

describe("recadrer", () => {
  it("garde une image déjà en 3:2 entière", () => {
    expect(RATIO_TOILE).toBe(1.5);
    expect(recadrer(1500, 1000)).toEqual({ repeat: [1, 1], offset: [0, 0] });
  });

  it("coupe le haut et le bas d'une image carrée, sans la déformer", () => {
    const { repeat, offset } = recadrer(1000, 1000);
    expect(repeat[0]).toBe(1);
    expect(repeat[1]).toBeCloseTo(2 / 3);
    expect(offset[1]).toBeCloseTo(1 / 6);
  });

  it("coupe le haut et le bas d'un portrait", () => {
    const { repeat, offset } = recadrer(1000, 2000);
    expect(repeat[1]).toBeCloseTo(1 / 3);
    expect(offset[1]).toBeCloseTo(1 / 3);
  });

  it("coupe les côtés d'un panorama", () => {
    const { repeat, offset } = recadrer(3000, 1000);
    expect(repeat).toEqual([0.5, 1]);
    expect(offset).toEqual([0.25, 0]);
  });
});

describe("replierTexte", () => {
  it("replie un titre long aux espaces sans rien perdre", () => {
    const texte = "Réalisé en 2026, compréhension en cours";
    const lignes = replierTexte(texte, 16);
    expect(lignes.length).toBeGreaterThan(1);
    for (const l of lignes) expect(l.length).toBeLessThanOrEqual(16);
    expect(lignes.join(" ")).toBe(texte);
  });

  it("coupe un mot plus long qu'une ligne", () => {
    const lignes = replierTexte("ab anticonstitutionnellement", 10);
    expect(lignes).toEqual(["ab", "anticonsti", "tutionnell", "ement"]);
  });

  it("laisse un titre court sur une ligne et ignore les espaces en trop", () => {
    expect(replierTexte("  Le   premier iPhone ", 30)).toEqual(["Le premier iPhone"]);
    expect(replierTexte("", 10)).toEqual([]);
  });
});

describe("STYLES_CADRE", () => {
  it("donne un cadre mouluré au passé et un cadre flottant lumineux au futur", () => {
    expect(STYLES_CADRE.realise.moulure).toBeGreaterThan(STYLES_CADRE.encours.moulure);
    expect(STYLES_CADRE.imagine).toMatchObject({ moulure: 0, lisere: true });
  });
});
