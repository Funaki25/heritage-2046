import ReactThreeTestRenderer from "@react-three/test-renderer";
import type { Material, Mesh, MeshStandardMaterial } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Decor } from "./Decor";
import { enseignes, piecesDecor } from "./amenagement";
import { ZONES } from "./layout";
import { installerCanvasFactice } from "./test/canvasFactice";
import { creerTextures } from "./textures";

afterEach(() => vi.restoreAllMocks());

const dans = (x: number, z: number) =>
  ZONES.some((zone) => x >= zone.xMin && x <= zone.xMax && z <= zone.zDebut && z >= zone.zFin);

describe("décor", () => {
  it("raconte chaque époque, les couloirs et l'entrée", async () => {
    installerCanvasFactice();
    const rendu = await ReactThreeTestRenderer.create(<Decor textures={creerTextures()} />);
    const noms = (prefixe: string) =>
      rendu.scene.findAll((n) => n.instance.name === prefixe).map((n) => n.instance as Mesh);
    for (const g of [
      "decor-realise",
      "decor-encours",
      "decor-imagine",
      "decor-couloirs",
      "decor-entree",
    ]) {
      expect(noms(g)).toHaveLength(1);
    }
    expect(noms("panneau-couloir")).toHaveLength(3);
    expect(noms("fiction")).toHaveLength(1);
    expect(noms("plinthe")).toHaveLength(2);
    expect(noms("projecteur")).toHaveLength(8);
    const materiaux = new Set(
      rendu.scene.findAllByType("Mesh").map((m) => (m.instance as Mesh).material as Material),
    );
    expect(materiaux.size).toBeLessThan(30);
    await rendu.unmount();
  });

  it("donne des noms uniques aux enseignes et rayures droites à la rubalise (relecture)", async () => {
    const cles = [...piecesDecor(), ...enseignes()].map((p) => `${p.nom}-${p.position.join()}`);
    expect(new Set(cles).size).toBe(cles.length);
    installerCanvasFactice();
    const rendu = await ReactThreeTestRenderer.create(<Decor textures={creerTextures()} />);
    const bande = rendu.scene.findAll((n) => n.instance.name === "rubalise")[0].instance as Mesh;
    const carte = (bande.material as MeshStandardMaterial).map!;
    const ratioTuile = bande.scale.x / carte.repeat.x / bande.scale.y;
    expect(ratioTuile).toBeGreaterThan(7);
    expect(ratioTuile).toBeLessThan(10);
    await rendu.unmount();
  });

  it("annonce dans chaque couloir la salle suivante et sa période", () => {
    const textes = enseignes()
      .filter((e) => e.nom === "panneau-couloir")
      .map((e) => e.panneau.lignes.map((l) => l.texte).join(" | "));
    expect(textes).toEqual([
      "Salle 1 · Réalisé | 2006 – 2025  →",
      "Salle 2 · En cours | 2026  →",
      "Salle 3 · Imaginé | 2027 – 2046 · fiction  →",
    ]);
  });

  it("place tout le décor à l'intérieur du musée, et au-dessus des têtes dans les couloirs", () => {
    for (const p of [...piecesDecor(), ...enseignes()]) {
      expect(dans(p.position[0], p.position[2])).toBe(true);
    }
    for (const e of enseignes().filter((e) => e.nom === "panneau-couloir")) {
      expect(e.position[1] - e.taille[1] / 2).toBeGreaterThan(2);
    }
  });

  it("fonctionne sans textures et libère ses ressources", async () => {
    installerCanvasFactice();
    const rendu = await ReactThreeTestRenderer.create(<Decor />);
    expect(rendu.scene.findAllByType("Mesh")).toHaveLength(
      piecesDecor().length + enseignes().length,
    );
    await rendu.unmount();
  });
});
