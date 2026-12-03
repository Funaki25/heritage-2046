import { describe, expect, it } from "vitest";
import { chargerRegistre, REGISTRE } from "./donnees";
import { OEUVRES } from "../oeuvres";
import { simulerCorrection } from "./registre";

describe("registre des collections", () => {
  it("reproduit le cas du défi : 25 lignes affichées pour 24 œuvres réelles", () => {
    const correction = simulerCorrection(REGISTRE);
    expect(correction).toMatchObject({ avant: 25, apres: 24, ecart: 1 });
    expect(correction.doublons.map((d) => d.ecartees.map((e) => e.id))).toEqual([
      ["crispr-saisie-2"],
    ]);
  });

  it("compte 8 œuvres par salle une fois corrigé", () => {
    const { entreesCorrigees } = simulerCorrection(REGISTRE);
    const parSalle = Object.groupBy(entreesCorrigees, (e) => e.salle);
    expect(Object.values(parSalle).map((liste) => liste?.length)).toEqual([8, 8, 8]);
  });

  it("correspond exactement aux œuvres exposées une fois corrigé (mêmes ids, titres, années)", () => {
    const { entreesCorrigees } = simulerCorrection(REGISTRE);
    const resume = (l: readonly { id: string; titre: string; annee: number; salle: string }[]) =>
      l
        .map(({ id, titre, annee, salle }) => ({ id, titre, annee, salle }))
        .toSorted((a, b) => a.id.localeCompare(b.id));
    expect(resume(entreesCorrigees)).toEqual(resume(OEUVRES));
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
