import { describe, expect, it } from "vitest";
import {
  avancer,
  declencherDepassement,
  evaluer,
  etatInitialVeilleuse,
  HISTORIQUE_MAX,
  SEUILS,
  tirage,
  type EtatVeilleuse,
  type Mesure,
} from "./sentinelle";

const mesure = (lumiere: number, humidite: number): Mesure => ({ t: 0, lumiere, humidite });

function simuler(secondes: number, graine = 42): EtatVeilleuse {
  let etat = etatInitialVeilleuse(graine);
  for (let i = 0; i < secondes; i++) etat = avancer(etat);
  return etat;
}

describe("tirage (aléatoire reproductible)", () => {
  it("donne la même suite pour la même graine, entre 0 et 1", () => {
    const [a, g1] = tirage(7);
    const [b] = tirage(7);
    const [c] = tirage(g1);
    expect(a).toBe(b);
    expect(c).not.toBe(a);
    expect(a).toBeGreaterThanOrEqual(0);
    expect(a).toBeLessThan(1);
  });
});

describe("evaluer", () => {
  it("reste normal dans les seuils, bornes comprises", () => {
    expect(evaluer(mesure(150, 40)).alerte).toBe(false);
    expect(evaluer(mesure(80, 60)).alerte).toBe(false);
  });

  it("alerte au-delà de 150 lux ou hors de 40-60 % d'humidité, avec les raisons", () => {
    expect(evaluer(mesure(150.1, 50))).toEqual({
      alerte: true,
      raisons: ["Lumière trop forte : 150 lux (maximum 150)"],
    });
    expect(evaluer(mesure(80, 39.9)).raisons).toEqual(["Air trop sec : 40 % (minimum 40)"]);
    expect(evaluer(mesure(200, 65)).raisons).toHaveLength(2);
  });

  it("expose les seuils du défi", () => {
    expect(SEUILS).toEqual({ lumiereMax: 150, humiditeMin: 40, humiditeMax: 60 });
  });
});

describe("simulation", () => {
  it("démarre avec une première mesure normale", () => {
    const etat = etatInitialVeilleuse(1);
    expect(etat.mesures).toHaveLength(1);
    expect(evaluer(etat.mesures[0]).alerte).toBe(false);
  });

  it("est reproductible pour une même graine", () => {
    expect(simuler(30, 5)).toEqual(simuler(30, 5));
    expect(simuler(30, 5)).not.toEqual(simuler(30, 6));
  });

  it("varie progressivement : pas de saut d'humidité d'une seconde à l'autre", () => {
    const { mesures } = simuler(HISTORIQUE_MAX);
    for (let i = 1; i < mesures.length; i++) {
      expect(Math.abs(mesures[i].humidite - mesures[i - 1].humidite)).toBeLessThan(2);
    }
  });

  it("produit des valeurs physiquement plausibles sur une longue durée", () => {
    let etat = etatInitialVeilleuse(3);
    for (let i = 0; i < 1000; i++) {
      etat = avancer(etat);
      const { lumiere, humidite } = etat.mesures.at(-1)!;
      expect(lumiere).toBeGreaterThanOrEqual(0);
      expect(humidite).toBeGreaterThanOrEqual(0);
      expect(humidite).toBeLessThanOrEqual(100);
    }
  });

  it("suit un cycle de lumière : des valeurs basses et hautes sur 2 minutes", () => {
    let etat = etatInitialVeilleuse(9);
    const valeurs: number[] = [];
    for (let i = 0; i < 120; i++) {
      etat = avancer(etat);
      valeurs.push(etat.mesures.at(-1)!.lumiere);
    }
    expect(Math.max(...valeurs) - Math.min(...valeurs)).toBeGreaterThan(40);
  });

  it("conserve un historique limité pour la courbe", () => {
    const etat = simuler(HISTORIQUE_MAX + 20);
    expect(etat.mesures).toHaveLength(HISTORIQUE_MAX);
    expect(etat.mesures.at(-1)!.t).toBe(HISTORIQUE_MAX + 20);
  });

  it("ne modifie pas l'état précédent", () => {
    const etat = etatInitialVeilleuse(1);
    avancer(etat);
    expect(etat.mesures).toHaveLength(1);
  });
});

describe("simuler un dépassement", () => {
  it("dépasse le seuil immédiatement", () => {
    const etat = declencherDepassement(simuler(10));
    const derniere = etat.mesures.at(-1)!;
    expect(evaluer(derniere).alerte).toBe(true);
    expect(derniere.lumiere).toBeGreaterThan(SEUILS.lumiereMax);
  });

  it("dure 8 secondes puis la vitrine revient progressivement à la normale", () => {
    let etat = declencherDepassement(simuler(10));
    for (let i = 0; i < 7; i++) {
      etat = avancer(etat);
      expect(evaluer(etat.mesures.at(-1)!).alerte).toBe(true);
    }
    for (let i = 0; i < 30; i++) etat = avancer(etat);
    expect(evaluer(etat.mesures.at(-1)!).alerte).toBe(false);
  });
});
