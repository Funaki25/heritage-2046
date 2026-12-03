import { afterEach, describe, expect, it, vi } from "vitest";
import { oeuvreTest } from "@/domain/fixtures";
import { creerAplat, creerCartel, creerRessourcesCadres } from "./toile";
import { installerCanvasFactice } from "./test/canvasFactice";

afterEach(() => vi.restoreAllMocks());

describe("creerAplat", () => {
  it("dessine une toile 3:2 avec l'année et le titre replié", () => {
    const { appels } = installerCanvasFactice();
    const texture = creerAplat(
      oeuvreTest({ titre: "Réalisé en 2026, compréhension en cours de route" }),
    );
    const image = texture.image as HTMLCanvasElement;
    expect([image.width, image.height]).toEqual([1024, 683]);
    const textes = appels.filter((a) => a.methode === "fillText").map((a) => a.args[0]);
    expect(textes).toContain("2012");
    expect(textes).toContain("Image à venir");
    expect(textes.filter((t) => typeof t === "string" && t.length <= 26).length).toBeGreaterThan(3);
  });

  it("ne plante pas sans canvas 2D", () => {
    installerCanvasFactice(null);
    expect(() => creerAplat(oeuvreTest())).not.toThrow();
    expect(() => creerCartel(oeuvreTest())).not.toThrow();
  });
});

describe("creerCartel", () => {
  it("écrit titre et année, avec un fond propre à chaque époque", () => {
    for (const salle of ["realise", "encours", "imagine"] as const) {
      const { appels } = installerCanvasFactice();
      const texture = creerCartel(oeuvreTest({ salle, titre: "Le premier iPhone" }));
      expect((texture.image as HTMLCanvasElement).width).toBe(512);
      const textes = appels.filter((a) => a.methode === "fillText").map((a) => a.args[0]);
      expect(textes).toEqual(["Le premier iPhone", "2012"]);
      vi.restoreAllMocks();
    }
  });
});

describe("creerRessourcesCadres", () => {
  it("partage une géométrie et un matériau de moulure par époque, et les libère", () => {
    const r = creerRessourcesCadres();
    expect(r.moulures.realise.metalness).toBeGreaterThan(r.moulures.encours.metalness);
    const liberes = [r.boite, r.plan, r.passePartout, r.lisere, ...Object.values(r.moulures)].map(
      (o) => vi.spyOn(o, "dispose"),
    );
    r.liberer();
    for (const l of liberes) expect(l).toHaveBeenCalledOnce();
  });
});
