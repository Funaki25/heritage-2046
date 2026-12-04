import ReactThreeTestRenderer from "@react-three/test-renderer";
import type { InstancedMesh } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { Accrochage } from "./Accrochage";
import { placerCadres } from "./layout";
import { installerCanvasFactice } from "./test/canvasFactice";

afterEach(() => vi.restoreAllMocks());

describe("Accrochage", () => {
  it("accroche une toile par œuvre, à la place calculée par le layout", async () => {
    installerCanvasFactice();
    const rendu = await ReactThreeTestRenderer.create(<Accrochage />);
    const toiles = rendu.scene.findAll((n) => n.instance.name === "toile");
    expect(toiles).toHaveLength(OEUVRES.length);
    for (const cadre of placerCadres(OEUVRES)) {
      const groupe = rendu.scene.findAll((n) => n.instance.name === `cadre-${cadre.oeuvreId}`)[0];
      expect(groupe.instance.position.toArray()).toEqual(cadre.position);
    }
    await rendu.unmount();
  });

  it("dessine les montures des 24 cadres en 4 appels au lieu de 88 (GreenSkill)", async () => {
    installerCanvasFactice();
    const rendu = await ReactThreeTestRenderer.create(<Accrochage />);
    const lots = rendu.scene
      .findAll((n) => (n.instance as InstancedMesh).isInstancedMesh === true)
      .map((n) => n.instance as InstancedMesh);
    expect(Object.fromEntries(lots.map((l) => [l.name, l.count]))).toEqual({
      "moulure-realise": 32,
      "moulure-encours": 32,
      "passe-partout": 16,
      lisere: 8,
    });
    for (const l of lots) expect(l.boundingSphere).not.toBeNull();
    // Ce qui reste par cadre : la toile et le cartel.
    expect(rendu.scene.findAllByType("Mesh")).toHaveLength(2 * OEUVRES.length + lots.length);
    await rendu.unmount();
  });
});
