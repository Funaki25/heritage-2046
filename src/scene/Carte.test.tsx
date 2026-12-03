import ReactThreeTestRenderer from "@react-three/test-renderer";
import { describe, expect, it } from "vitest";
import type { Mesh } from "three";
import { Carte } from "./Carte";
import { genererMurs, genererSolsEtPlafonds } from "./layout";

describe("Carte", () => {
  it("construit tous les murs, sols et plafonds depuis le layout", async () => {
    const rendu = await ReactThreeTestRenderer.create(<Carte />);
    const meshes = rendu.scene.findAllByType("Mesh");
    const { sols, plafonds } = genererSolsEtPlafonds();
    expect(meshes).toHaveLength(genererMurs().length + sols.length + plafonds.length);
  });

  it("partage une seule géométrie et un matériau par zone et par rôle", async () => {
    const rendu = await ReactThreeTestRenderer.create(<Carte />);
    const meshes = rendu.scene.findAllByType("Mesh").map((m) => m.instance as Mesh);
    expect(new Set(meshes.map((m) => m.geometry)).size).toBe(1);
    expect(new Set(meshes.map((m) => m.material)).size).toBe(7 * 3);
  });

  it("place la boîte du mur du fond au bout de la salle Imaginé", async () => {
    const rendu = await ReactThreeTestRenderer.create(<Carte />);
    const fond = rendu.scene.findAll((n) => n.instance.name === "imagine-fond")[0].instance as Mesh;
    expect(fond.position.z).toBe(-68);
    expect(fond.scale.x).toBe(12);
  });
});
