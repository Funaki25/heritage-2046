import { describe, expect, it } from "vitest";
import {
  DEPART,
  genererMurs,
  genererSolsEtPlafonds,
  placerCadres,
  PORTE,
  ZONES,
  type OeuvreAPlacer,
} from "./layout";

describe("zones", () => {
  it("enchaîne les 7 zones sans trou, de z = 0 à z = -68", () => {
    expect(ZONES.map((z) => z.id)).toEqual([
      "entree",
      "couloir1",
      "realise",
      "couloir2",
      "encours",
      "couloir3",
      "imagine",
    ]);
    for (let i = 1; i < ZONES.length; i++) {
      expect(ZONES[i].zDebut).toBe(ZONES[i - 1].zFin);
    }
    expect(ZONES[0].zDebut).toBe(0);
    expect(ZONES.at(-1)!.zFin).toBe(-68);
  });

  it("centre les couloirs sur x = 0, à la largeur des portes", () => {
    for (const couloir of ZONES.filter((z) => z.couloir)) {
      expect([couloir.xMin, couloir.xMax]).toEqual([-PORTE.largeur / 2, PORTE.largeur / 2]);
    }
  });

  it("place le départ dans l'entrée, à hauteur des yeux", () => {
    expect(DEPART).toEqual({ x: 0, y: 1.6, z: -1 });
  });
});

describe("genererMurs", () => {
  const murs = genererMurs();

  it("ferme le musée par des murs pleins à z = 0 et z = -68", () => {
    expect(murs.filter((m) => m.centre[2] === 0)).toEqual([
      expect.objectContaining({ id: "entree-avant", type: "plein" }),
    ]);
    expect(murs.filter((m) => m.centre[2] === -68).map((m) => m.type)).toEqual(["plein"]);
  });

  it("perce chaque passage entre salle et couloir d'une porte : 2 pans et 1 linteau", () => {
    for (const z of [-8, -14, -28, -34, -48, -54]) {
      const types = murs
        .filter((m) => m.centre[2] === z)
        .map((m) => m.type)
        .sort();
      expect(types, `mur à z = ${z}`).toEqual(["linteau", "pan", "pan"]);
    }
  });

  it("laisse une ouverture de 3 m centrée en x = 0, et un linteau au-dessus de 3 m", () => {
    const porte = murs.filter((m) => m.id.startsWith("realise-avant"));
    const [gauche, droit] = porte.filter((m) => m.type === "pan");
    expect(gauche.centre[0] + gauche.taille[0] / 2).toBeCloseTo(-1.5);
    expect(droit.centre[0] - droit.taille[0] / 2).toBeCloseTo(1.5);
    const linteau = porte.find((m) => m.type === "linteau")!;
    expect(linteau.centre[1] - linteau.taille[1] / 2).toBeCloseTo(PORTE.hauteur);
  });

  it("borde chaque zone de deux murs latéraux de toute sa longueur", () => {
    for (const zone of ZONES) {
      const cotes = murs.filter(
        (m) => m.zone === zone.id && m.taille[2] === zone.zDebut - zone.zFin,
      );
      expect(cotes.map((m) => m.centre[0])).toEqual([zone.xMin, zone.xMax]);
    }
  });

  it("donne des identifiants uniques", () => {
    expect(new Set(murs.map((m) => m.id)).size).toBe(murs.length);
  });
});

describe("genererSolsEtPlafonds", () => {
  it("couvre chaque zone d'un sol et d'un plafond à sa hauteur", () => {
    const { sols, plafonds } = genererSolsEtPlafonds();
    expect(sols).toHaveLength(7);
    expect(plafonds).toHaveLength(7);
    const realise = plafonds.find((p) => p.zone === "realise")!;
    expect(realise.taille).toEqual([12, 0.1, 14]);
    expect(realise.centre[1]).toBeGreaterThan(4);
    expect(sols.every((s) => s.centre[1] < 0)).toBe(true);
  });
});

describe("placerCadres", () => {
  const salleComplete = (salle: OeuvreAPlacer["salle"], debut: number): OeuvreAPlacer[] =>
    Array.from({ length: 8 }, (_, i) => ({ id: `${salle}-${i}`, salle, annee: debut + (7 - i) }));
  const oeuvres = [
    ...salleComplete("realise", 2010),
    ...salleComplete("encours", 2026),
    ...salleComplete("imagine", 2030),
  ];
  const cadres = placerCadres(oeuvres);

  it("accroche 8 cadres par salle, 24 au total", () => {
    expect(cadres).toHaveLength(24);
  });

  it("place chaque cadre dans sa salle, contre un mur latéral, à 1,7 m", () => {
    for (const cadre of cadres) {
      const zone = ZONES.find((z) => z.salle === cadre.salle && !z.couloir)!;
      const [x, y, z] = cadre.position;
      expect(Math.abs(x)).toBe(5.85);
      expect(y).toBe(1.7);
      expect(z).toBeLessThan(zone.zDebut);
      expect(z).toBeGreaterThan(zone.zFin);
    }
  });

  it("suit l'ordre chronologique : gauche puis droite, en avançant", () => {
    const realise = cadres.filter((c) => c.salle === "realise");
    expect(realise.map((c) => c.oeuvreId).slice(0, 3)).toEqual([
      "realise-7",
      "realise-6",
      "realise-5",
    ]);
    expect(realise[0].position).toEqual([-5.85, 1.7, -16.5]);
    expect(realise[1].position).toEqual([5.85, 1.7, -16.5]);
    expect(realise[2].position[2]).toBe(-19.5);
    expect(realise[0].rotationY).toBeCloseTo(Math.PI / 2);
    expect(realise[1].rotationY).toBeCloseTo(-Math.PI / 2);
  });
});
