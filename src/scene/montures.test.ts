import { Matrix4, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { placerCadres, type Cadre } from "./layout";
import { matricesMontures, piecesMonture } from "./montures";

describe("montures des cadres", () => {
  it("encadre le passé d'une moulure épaisse et d'un passe-partout", () => {
    const pieces = piecesMonture("realise");
    expect(pieces.filter((p) => p.cle === "moulure-realise")).toHaveLength(4);
    expect(pieces.filter((p) => p.cle === "passe-partout")).toHaveLength(1);
    // Moulure du haut : au-dessus du passe-partout (1,2 + 2 × 0,12) + demi-moulure 0,04.
    expect(pieces[0].position[1]).toBeCloseTo(0.76);
    expect(pieces[0].echelle[0]).toBeCloseTo(1.8 + 0.24 + 0.16);
  });

  it("fait flotter le futur : un seul liseré, ni moulure ni passe-partout", () => {
    expect(piecesMonture("imagine").map((p) => p.cle)).toEqual(["lisere"]);
  });

  it("regroupe les 24 cadres en 4 lots d'instances, une par pièce", () => {
    const lots = matricesMontures(placerCadres(OEUVRES));
    expect(Object.fromEntries(Object.entries(lots).map(([cle, m]) => [cle, m.length]))).toEqual({
      "moulure-realise": 32,
      "moulure-encours": 32,
      "passe-partout": 16,
      lisere: 8,
    });
  });

  it("place chaque pièce dans le repère du cadre (position et rotation)", () => {
    const cadre: Cadre = {
      oeuvreId: "x",
      salle: "realise",
      position: [-5, 1.7, -10],
      rotationY: Math.PI / 2,
    };
    const haut = matricesMontures([cadre])["moulure-realise"][0];
    const centre = new Vector3().setFromMatrixPosition(haut);
    expect(centre.x).toBeCloseTo(-5 + 0.032);
    expect(centre.y).toBeCloseTo(1.7 + 0.76);
    expect(centre.z).toBeCloseTo(-10);
    expect(haut).toBeInstanceOf(Matrix4);
  });
});
