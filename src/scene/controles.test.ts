import { describe, expect, it } from "vitest";
import {
  actionDeTouche,
  AUCUNE_TOUCHE,
  deplacement,
  DELTA_MAX,
  enMouvement,
  estChampDeSaisie,
  VITESSE,
} from "./controles";

const touches = (actives: Partial<typeof AUCUNE_TOUCHE>) => ({ ...AUCUNE_TOUCHE, ...actives });

describe("actionDeTouche", () => {
  it("reconnaît ZQSD (AZERTY) = WASD (QWERTY) par position physique, et les flèches", () => {
    expect(["KeyW", "KeyA", "KeyS", "KeyD"].map(actionDeTouche)).toEqual([
      "avant",
      "gauche",
      "arriere",
      "droite",
    ]);
    expect(["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"].map(actionDeTouche)).toEqual([
      "avant",
      "gauche",
      "arriere",
      "droite",
    ]);
    expect(actionDeTouche("KeyE")).toBeNull();
  });
});

describe("estChampDeSaisie", () => {
  it("repère les champs où l'on tape du texte", () => {
    expect(estChampDeSaisie(document.createElement("input"))).toBe(true);
    expect(estChampDeSaisie(document.createElement("textarea"))).toBe(true);
    const editable = document.createElement("div");
    editable.setAttribute("contenteditable", "true");
    expect(estChampDeSaisie(editable)).toBe(true);
  });

  it("laisse passer le reste de la page", () => {
    expect(estChampDeSaisie(document.body)).toBe(false);
    expect(estChampDeSaisie(document.createElement("button"))).toBe(false);
    expect(estChampDeSaisie(null)).toBe(false);
  });
});

describe("deplacement", () => {
  it("avance vers -Z à 4 m/s quand on regarde droit devant", () => {
    const { dx, dz } = deplacement(touches({ avant: true }), 0, 0.05);
    expect(dx).toBeCloseTo(0);
    expect(dz).toBeCloseTo(-VITESSE * 0.05);
  });

  it("fait un pas de côté vers +X avec D", () => {
    const { dx, dz } = deplacement(touches({ droite: true }), 0, 0.05);
    expect(dx).toBeCloseTo(0.2);
    expect(dz).toBeCloseTo(0);
  });

  it("suit l'orientation de la caméra (regard vers la gauche = -X)", () => {
    const { dx, dz } = deplacement(touches({ avant: true }), Math.PI / 2, 0.05);
    expect(dx).toBeCloseTo(-0.2);
    expect(dz).toBeCloseTo(0);
  });

  it("garde la même vitesse en diagonale", () => {
    const { dx, dz } = deplacement(touches({ avant: true, droite: true }), 0, 0.05);
    expect(Math.hypot(dx, dz)).toBeCloseTo(0.2);
  });

  it("est indépendant de la fréquence d'affichage (30 ou 144 images/s)", () => {
    const a30 = deplacement(touches({ avant: true }), 0, 1 / 30).dz * 30;
    const a144 = deplacement(touches({ avant: true }), 0, 1 / 144).dz * 144;
    expect(a30).toBeCloseTo(a144);
  });

  it("limite le pas après une longue pause (onglet en arrière-plan)", () => {
    expect(deplacement(touches({ avant: true }), 0, 2).dz).toBeCloseTo(-VITESSE * DELTA_MAX);
  });

  it("ne bouge pas sans touche ou quand deux touches opposées s'annulent", () => {
    expect(deplacement(AUCUNE_TOUCHE, 0, 0.05)).toEqual({ dx: 0, dz: 0 });
    expect(enMouvement(touches({ avant: true, arriere: true }))).toBe(false);
    expect(enMouvement(touches({ gauche: true }))).toBe(true);
  });
});
