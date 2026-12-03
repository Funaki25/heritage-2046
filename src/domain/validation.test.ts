import { describe, expect, it } from "vitest";
import { oeuvreTest } from "./fixtures";
import { compterMots, MOTS_MAX_RESUME_COURT, validerOeuvre } from "./validation";

describe("compterMots", () => {
  it("compte les mots en ignorant les espaces multiples", () => {
    expect(compterMots("  un   deux\ntrois ")).toBe(3);
    expect(compterMots("   ")).toBe(0);
  });
});

describe("validerOeuvre", () => {
  it("accepte une fiche complète", () => {
    expect(validerOeuvre(oeuvreTest())).toEqual([]);
  });

  it("refuse un résumé court de plus de 60 mots (cartel)", () => {
    const resumeCourt = Array.from({ length: MOTS_MAX_RESUME_COURT + 1 }, () => "mot").join(" ");
    const erreurs = validerOeuvre(oeuvreTest({ resumeCourt }));
    expect(erreurs).toEqual([
      expect.objectContaining({ champ: "resumeCourt", message: "61 mots (maximum 60)" }),
    ]);
  });

  it("accepte un résumé long d'une centaine de mots (panneau détaillé)", () => {
    const resume = Array.from({ length: 100 }, () => "mot").join(" ");
    expect(validerOeuvre(oeuvreTest({ resume }))).toEqual([]);
  });

  it("exige un statut et un résumé court", () => {
    const erreurs = validerOeuvre(oeuvreTest({ statut: " ", resumeCourt: "" }));
    expect(erreurs.map((e) => e.champ)).toEqual(["statut", "resumeCourt"]);
  });

  it("refuse une année hors de la salle", () => {
    const erreurs = validerOeuvre(oeuvreTest({ annee: 2030 }));
    expect(erreurs.map((e) => e.champ)).toEqual(["annee"]);
  });

  it("exige une source pour les faits réels mais pas pour la fiction", () => {
    expect(validerOeuvre(oeuvreTest({ source: undefined })).map((e) => e.champ)).toEqual([
      "source",
    ]);
    expect(validerOeuvre(oeuvreTest({ salle: "imagine", annee: 2036, source: undefined }))).toEqual(
      [],
    );
  });

  it("signale les champs vides, y compris le texte alternatif", () => {
    const base = oeuvreTest();
    const erreurs = validerOeuvre({ ...base, titre: " ", image: { ...base.image, alt: "" } });
    expect(erreurs.map((e) => e.champ)).toEqual(["titre", "image.alt"]);
  });
});
