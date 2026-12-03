import { afterEach, describe, expect, it, vi } from "vitest";
import { EPOQUES } from "@/ui/palette";
import { ZONES } from "./layout";
import { creerMateriaux } from "./materiaux";
import { installerCanvasFactice } from "./test/canvasFactice";
import { creerTextures } from "./textures";

afterEach(() => vi.restoreAllMocks());

function avecTextures() {
  installerCanvasFactice();
  return creerMateriaux(creerTextures());
}

describe("creerMateriaux", () => {
  it("prépare un jeu mur, sol, plafond pour chacune des 7 zones", () => {
    const { parZone } = creerMateriaux();
    expect(Object.keys(parZone).sort()).toEqual(ZONES.map((z) => z.id).sort());
  });

  it("reprend les couleurs d'époque de la palette commune", () => {
    const { parZone } = creerMateriaux();
    for (const salle of ["realise", "encours", "imagine"] as const) {
      expect(`#${parZone[salle].mur.color.getHexString()}`).toBe(EPOQUES[salle].mur);
    }
  });

  it("habille le passé de parquet, le présent de béton, le futur d'une grille et d'étoiles lumineuses", () => {
    const { parZone } = avecTextures();
    expect(parZone.realise.sol.map).not.toBeNull();
    expect(parZone.encours.sol.map).not.toBeNull();
    expect(parZone.imagine.sol.emissiveMap).not.toBeNull();
    expect(parZone.imagine.plafond.emissiveMap).not.toBeNull();
    expect(parZone.imagine.sol.metalness).toBeGreaterThan(parZone.realise.sol.metalness);
  });

  it("répète le motif à l'échelle de la salle (lames de 50 cm)", () => {
    const { parZone } = avecTextures();
    expect(parZone.realise.sol.map?.repeat.toArray()).toEqual([6, 7]);
  });

  it("reste utilisable sans textures (couleurs seules)", () => {
    const { parZone } = creerMateriaux();
    expect(parZone.realise.sol.map).toBeNull();
  });

  it("libère géométrie, matériaux et copies de textures (pas de fuite mémoire GPU)", () => {
    const materiaux = avecTextures();
    const geometrie = vi.spyOn(materiaux.boite, "dispose");
    const sol = vi.spyOn(materiaux.parZone.encours.sol, "dispose");
    const copie = vi.spyOn(materiaux.parZone.realise.sol.map!, "dispose");
    materiaux.liberer();
    expect(geometrie).toHaveBeenCalledOnce();
    expect(sol).toHaveBeenCalledOnce();
    expect(copie).toHaveBeenCalledOnce();
  });
});
