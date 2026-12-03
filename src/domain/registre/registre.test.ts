import { describe, expect, it } from "vitest";
import {
  cleOeuvre,
  compterOeuvres,
  detecterDoublons,
  normaliserTitre,
  simulerCorrection,
  type EntreeRegistre,
} from "./registre";

const entree = (surcharge: Partial<EntreeRegistre>): EntreeRegistre => ({
  id: "x",
  titre: "Titre",
  annee: 2012,
  salle: "realise",
  enregistreLe: "2046-01-01",
  ...surcharge,
});

const crispr = entree({ id: "crispr", titre: "CRISPR-Cas9", enregistreLe: "2046-01-10" });
const crisprBis = entree({ id: "crispr-bis", titre: "Crispr Cas 9", enregistreLe: "2046-03-02" });
const ondes = entree({ id: "ondes", titre: "Ondes gravitationnelles", annee: 2015 });

describe("normaliserTitre", () => {
  it("ignore accents, casse, espaces et ponctuation", () => {
    expect(normaliserTitre("CRISPR-Cas9")).toBe(normaliserTitre("  crispr cas 9 "));
    expect(normaliserTitre("Vaccins à ARNm")).toBe("vaccinsaarnm");
  });
});

describe("cleOeuvre", () => {
  it("distingue deux œuvres de même titre à des années différentes", () => {
    expect(cleOeuvre(crispr)).not.toBe(cleOeuvre({ ...crispr, annee: 2013 }));
  });
});

describe("compterOeuvres", () => {
  it("compte une œuvre par ligne du registre, doublons compris", () => {
    expect(compterOeuvres([crispr, crisprBis, ondes])).toBe(3);
    expect(compterOeuvres([])).toBe(0);
  });
});

describe("detecterDoublons", () => {
  it("retrouve CRISPR saisi deux fois sous des formes différentes", () => {
    const doublons = detecterDoublons([crispr, ondes, crisprBis]);
    expect(doublons).toHaveLength(1);
    expect(doublons[0].conservee.id).toBe("crispr");
    expect(doublons[0].ecartees.map((e) => e.id)).toEqual(["crispr-bis"]);
  });

  it("conserve la ligne enregistrée en premier, quel que soit l'ordre", () => {
    const [doublon] = detecterDoublons([crisprBis, crispr]);
    expect(doublon.conservee.id).toBe("crispr");
  });

  it("ne signale rien sur un registre propre", () => {
    expect(detecterDoublons([crispr, ondes])).toEqual([]);
  });
});

describe("simulerCorrection", () => {
  it("compare le résultat avant et après correction", () => {
    const correction = simulerCorrection([crispr, crisprBis, ondes]);
    expect(correction).toMatchObject({ avant: 3, apres: 2, ecart: 1 });
    expect(correction.entreesCorrigees.map((e) => e.id)).toEqual(["crispr", "ondes"]);
  });

  it("ne change rien sans anomalie", () => {
    expect(simulerCorrection([crispr, ondes])).toMatchObject({ avant: 2, apres: 2, ecart: 0 });
  });
});
