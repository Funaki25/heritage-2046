import { describe, expect, it } from "vitest";
import { chargerRegistre, REGISTRE } from "./donnees";
import { simulerCorrection } from "./registre";

describe("registre des collections", () => {
  it("reproduit le cas du défi : 13 lignes affichées pour 12 œuvres réelles", () => {
    const correction = simulerCorrection(REGISTRE);
    expect(correction).toMatchObject({ avant: 13, apres: 12, ecart: 1 });
    expect(correction.doublons.map((d) => d.ecartees.map((e) => e.id))).toEqual([
      ["crispr-saisie-2"],
    ]);
  });

  it("compte 4 œuvres par salle une fois corrigé", () => {
    const { entreesCorrigees } = simulerCorrection(REGISTRE);
    const parSalle = Object.groupBy(entreesCorrigees, (e) => e.salle);
    expect(Object.values(parSalle).map((liste) => liste?.length)).toEqual([4, 4, 4]);
  });
});

describe("chargerRegistre", () => {
  const ligne = { id: "a", titre: "A", annee: 2012, salle: "realise", enregistreLe: "2046-01-01" };

  it("accepte un registre bien formé", () => {
    expect(chargerRegistre([ligne])).toEqual([ligne]);
  });

  it("refuse un registre mal formé en indiquant la ligne", () => {
    expect(() => chargerRegistre({})).toThrow("Le registre doit être une liste.");
    expect(() => chargerRegistre([ligne, { ...ligne, salle: "cave" }])).toThrow(
      "Ligne 2 du registre invalide.",
    );
    expect(() => chargerRegistre([{ ...ligne, annee: 2012.5 }])).toThrow("Ligne 1");
  });
});
