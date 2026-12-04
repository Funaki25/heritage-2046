import ReactThreeTestRenderer from "@react-three/test-renderer";
import type { Mesh } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Interieur } from "./Interieur";
import { creerTextureHalo, Mobilier, RECUL_LIGNE } from "./Mobilier";
import { installerCanvasFactice } from "./test/canvasFactice";

afterEach(() => vi.restoreAllMocks());

async function monter(element: React.ReactElement) {
  installerCanvasFactice();
  const rendu = await ReactThreeTestRenderer.create(element);
  const nommes = (nom: string) =>
    rendu.scene.findAll((n) => n.instance.name === nom).map((n) => n.instance as Mesh);
  return { rendu, nommes };
}

describe("Mobilier", () => {
  it("peint un halo de spot au-dessus de chacun des 24 tableaux, collé au mur", async () => {
    const { rendu, nommes } = await monter(<Mobilier />);
    const halos = nommes("halo");
    expect(halos).toHaveLength(24);
    for (const h of halos) {
      expect(Math.abs(h.position.x)).toBeGreaterThan(5.85);
      expect(Math.abs(h.position.x)).toBeLessThan(5.9);
      expect(h.position.y).toBeGreaterThan(1.7);
    }
    await rendu.unmount();
  });

  it("installe une banquette au centre de chaque salle et une ligne au sol à 0,8 m des murs", async () => {
    const { rendu, nommes } = await monter(<Mobilier />);
    expect(nommes("banquette").map((b) => b.position.z)).toEqual([-21, -41, -61]);
    const lignes = nommes("ligne-sol");
    expect(lignes).toHaveLength(6);
    for (const l of lignes) expect(Math.abs(l.position.x)).toBeCloseTo(6 - RECUL_LIGNE);
    await rendu.unmount();
  });

  it("dessine un halo en dégradé radial", () => {
    const { appels } = installerCanvasFactice();
    creerTextureHalo();
    expect(appels.map((a) => a.methode)).toContain("createRadialGradient");
  });
});

describe("Interieur", () => {
  it("reste léger : au plus 175 appels de dessin pour tout le musée (255 avant GreenSkill)", async () => {
    const { rendu } = await monter(<Interieur />);
    // Un Mesh = un appel de dessin, un InstancedMesh aussi, quel que soit son nombre d'instances.
    const meshes = rendu.scene.findAllByType("Mesh");
    expect(meshes.length).toBeGreaterThan(150);
    expect(meshes.length).toBeLessThanOrEqual(175);
    await rendu.unmount();
  });
});
