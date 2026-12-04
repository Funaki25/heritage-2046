import { describe, expect, it } from "vitest";
import { DELTA_MAX, VITESSE } from "./controles";
import {
  actif,
  deplacementManette,
  estTap,
  PITCH_MAX,
  SENSIBILITE,
  tourner,
  vecteurJoystick,
  versNDC,
} from "./tactile";

describe("contrôles tactiles", () => {
  it("transforme la position du pouce en vecteur borné (y vers l'avant)", () => {
    expect(vecteurJoystick(0, -30, 60)).toEqual({ x: 0, y: 0.5 });
    const loin = vecteurJoystick(300, 0, 60);
    expect(loin.x).toBeCloseTo(1);
    expect(Math.hypot(loin.x, loin.y)).toBeCloseTo(1);
  });

  it("ignore les petits tremblements du pouce", () => {
    expect(actif({ x: 0.05, y: 0.1 })).toBe(false);
    expect(deplacementManette({ x: 0.05, y: 0.1 }, 0, 0.1)).toEqual({ dx: 0, dz: 0 });
  });

  it("avance vers -Z à pleine vitesse joystick poussé, à mi-vitesse à mi-course", () => {
    const plein = deplacementManette({ x: 0, y: 1 }, 0, 0.05);
    expect(plein.dz).toBeCloseTo(-VITESSE * 0.05);
    expect(plein.dx).toBeCloseTo(0);
    expect(deplacementManette({ x: 0, y: 0.5 }, 0, 0.05).dz).toBeCloseTo(-VITESSE * 0.025);
  });

  it("se déplace de côté selon l'orientation, et borne le pas après une pause", () => {
    const droite = deplacementManette({ x: 1, y: 0 }, Math.PI / 2, 1);
    expect(droite.dx).toBeCloseTo(0);
    expect(droite.dz).toBeCloseTo(-VITESSE * DELTA_MAX);
  });

  it("fait tourner la vue avec le doigt sans dépasser la verticale", () => {
    expect(tourner({ yaw: 0, pitch: 0 }, 100, 0).yaw).toBeCloseTo(-100 * SENSIBILITE);
    expect(tourner({ yaw: 0, pitch: 0 }, 0, -10_000).pitch).toBe(PITCH_MAX);
    expect(tourner({ yaw: 0, pitch: 0 }, 0, 10_000).pitch).toBe(-PITCH_MAX);
  });

  it("distingue un toucher bref d'un glissé", () => {
    expect(estTap(4, 150)).toBe(true);
    expect(estTap(40, 150)).toBe(false);
    expect(estTap(4, 800)).toBe(false);
  });

  it("convertit un toucher en coordonnées du Canvas", () => {
    const cadre = { left: 0, top: 100, width: 400, height: 800 };
    expect(versNDC(200, 500, cadre)).toEqual({ x: 0, y: 0 });
    expect(versNDC(0, 100, cadre)).toEqual({ x: -1, y: 1 });
  });
});
