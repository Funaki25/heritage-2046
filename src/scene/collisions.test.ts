import { describe, expect, it } from "vitest";
import { contraindre, estPraticable, MARGE, zoneCourante, zonesPraticables } from "./collisions";

describe("estPraticable", () => {
  it("accepte le départ et le centre des salles", () => {
    expect(estPraticable({ x: 0, z: -1 })).toBe(true);
    expect(estPraticable({ x: 0, z: -21 })).toBe(true);
    expect(estPraticable({ x: 5, z: -60 })).toBe(true);
  });

  it("refuse l'intérieur des murs et l'extérieur du musée", () => {
    expect(estPraticable({ x: 6, z: -21 })).toBe(false);
    expect(estPraticable({ x: 0, z: 0.1 })).toBe(false);
    expect(estPraticable({ x: 0, z: -68 })).toBe(false);
    expect(estPraticable({ x: 3, z: -11 })).toBe(false);
  });

  it("garde une marge de 30 cm devant les murs", () => {
    expect(estPraticable({ x: 6 - MARGE, z: -21 })).toBe(true);
    expect(estPraticable({ x: 6 - MARGE + 0.01, z: -21 })).toBe(false);
  });
});

describe("contraindre", () => {
  it("laisse avancer librement dans une salle", () => {
    expect(contraindre({ x: 0, z: -20 }, { x: 0.5, z: -20.5 })).toEqual({ x: 0.5, z: -20.5 });
  });

  it("bloque le visiteur contre le mur gauche de la salle Réalisé", () => {
    expect(contraindre({ x: -5.6, z: -20 }, { x: -5.8, z: -20 })).toEqual({
      x: -6 + MARGE,
      z: -20,
    });
  });

  it("fait glisser le long du mur quand on avance en biais", () => {
    expect(contraindre({ x: -5.6, z: -20 }, { x: -5.8, z: -20.2 })).toEqual({
      x: -6 + MARGE,
      z: -20.2,
    });
  });

  it("laisse franchir les portes au centre", () => {
    let position = { x: 0, z: -7 };
    for (let i = 0; i < 100; i++) position = contraindre(position, { x: 0, z: position.z - 0.1 });
    expect(position.z).toBeLessThan(-14);
  });

  it("bloque à côté de la porte : on ne traverse pas le mur entre l'entrée et le couloir", () => {
    expect(contraindre({ x: 2.5, z: -7.6 }, { x: 2.5, z: -7.8 })).toEqual({
      x: 2.5,
      z: -8 + MARGE,
    });
  });

  it("empêche de sortir d'un couloir par le côté", () => {
    expect(contraindre({ x: 1.1, z: -11 }, { x: 1.4, z: -11 })).toEqual({ x: 1.5 - MARGE, z: -11 });
  });

  it("parcourt tout le musée de l'entrée à Imaginé puis revient", () => {
    let position = { x: 0, z: -1 };
    for (let i = 0; i < 1000; i++) position = contraindre(position, { x: 0, z: position.z - 0.1 });
    expect(zoneCourante(position.z).id).toBe("imagine");
    expect(position.z).toBeCloseTo(-68 + MARGE);
    for (let i = 0; i < 1000; i++) position = contraindre(position, { x: 0, z: position.z + 0.1 });
    expect(position.z).toBeCloseTo(-MARGE);
    expect(zoneCourante(position.z).id).toBe("entree");
  });

  it("reste sur place hors du musée (cas impossible, par sécurité)", () => {
    expect(contraindre({ x: 50, z: 50 }, { x: 51, z: 50 })).toEqual({ x: 50, z: 50 });
  });
});

describe("zoneCourante", () => {
  it("déduit la zone de la profondeur z", () => {
    expect(zoneCourante(-1).id).toBe("entree");
    expect(zoneCourante(-10).id).toBe("couloir1");
    expect(zoneCourante(-20).salle).toBe("realise");
    expect(zoneCourante(-40).salle).toBe("encours");
    expect(zoneCourante(-60).salle).toBe("imagine");
  });

  it("rattache une frontière à la zone suivante du parcours, et reste dans le musée", () => {
    expect(zoneCourante(-13.99).id).toBe("couloir1");
    expect(zoneCourante(-14).id).toBe("realise");
    expect(zoneCourante(1).id).toBe("entree");
    expect(zoneCourante(-99).id).toBe("imagine");
  });
});

describe("zones praticables", () => {
  it("garde la géométrie des zones non modifiable", () => {
    expect(Object.isFrozen(zonesPraticables())).toBe(true);
  });
});
