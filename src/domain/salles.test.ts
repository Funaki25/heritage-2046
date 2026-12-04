import { describe, expect, it } from "vitest";
import {
  anneeDansSalle,
  infoSalle,
  OEUVRES_PAR_SALLE,
  salleSuivante,
  sallePrecedente,
  SALLES,
} from "./salles";
import type { Salle } from "./types";

describe("salles", () => {
  it("expose les 3 salles dans l'ordre du parcours", () => {
    expect(SALLES.map((s) => s.id)).toEqual(["realise", "encours", "imagine"]);
  });

  it("garde le parcours des salles non modifiable", () => {
    expect(Object.isFrozen(SALLES)).toBe(true);
  });

  it("couvre 2006-2046 sans trou ni chevauchement", () => {
    for (let i = 1; i < SALLES.length; i++) {
      expect(SALLES[i].debut).toBe(SALLES[i - 1].fin + 1);
    }
    expect(SALLES[0].debut).toBe(2006);
    expect(SALLES.at(-1)?.fin).toBe(2046);
  });

  it("signale seule la salle Imaginé comme fiction", () => {
    expect(SALLES.filter((s) => s.fiction).map((s) => s.id)).toEqual(["imagine"]);
  });

  it("donne la salle suivante et précédente", () => {
    expect(salleSuivante("realise")).toBe("encours");
    expect(salleSuivante("imagine")).toBeNull();
    expect(sallePrecedente("encours")).toBe("realise");
    expect(sallePrecedente("realise")).toBeNull();
  });

  it("vérifie qu'une année appartient à la salle", () => {
    expect(anneeDansSalle(2012, "realise")).toBe(true);
    expect(anneeDansSalle(2026, "realise")).toBe(false);
    expect(anneeDansSalle(2026, "encours")).toBe(true);
    expect(anneeDansSalle(2036, "imagine")).toBe(true);
    expect(anneeDansSalle(2036.5, "imagine")).toBe(false);
  });

  it("prévoit 8 œuvres par salle, soit 24 au total", () => {
    expect(OEUVRES_PAR_SALLE * SALLES.length).toBe(24);
  });

  it("refuse une salle inconnue", () => {
    expect(() => infoSalle("cave" as Salle)).toThrow("Salle inconnue");
  });
});
