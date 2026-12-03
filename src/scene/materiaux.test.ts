import { describe, expect, it, vi } from "vitest";
import { ZONES } from "./layout";
import { creerMateriaux } from "./materiaux";

describe("creerMateriaux", () => {
  it("prépare un jeu mur, sol, plafond pour chacune des 7 zones", () => {
    const { parZone } = creerMateriaux();
    expect(Object.keys(parZone).sort()).toEqual(ZONES.map((z) => z.id).sort());
  });

  it("donne une ambiance différente au passé et au futur", () => {
    const { parZone } = creerMateriaux();
    expect(parZone.realise.mur.color.getHexString()).not.toBe(
      parZone.imagine.mur.color.getHexString(),
    );
    expect(parZone.imagine.sol.metalness).toBeGreaterThan(parZone.realise.sol.metalness);
  });

  it("libère la géométrie et tous les matériaux (pas de fuite mémoire GPU)", () => {
    const materiaux = creerMateriaux();
    const geometrie = vi.spyOn(materiaux.boite, "dispose");
    const sol = vi.spyOn(materiaux.parZone.encours.sol, "dispose");
    materiaux.liberer();
    expect(geometrie).toHaveBeenCalledOnce();
    expect(sol).toHaveBeenCalledOnce();
  });
});
