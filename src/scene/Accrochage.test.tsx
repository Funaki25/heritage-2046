import ReactThreeTestRenderer from "@react-three/test-renderer";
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
});
