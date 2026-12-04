import { afterEach, describe, expect, it, vi } from "vitest";
import { oeuvreTest } from "@/domain/fixtures";
import { creerAplat, creerCartel, creerRessourcesCadres } from "./toile";
import { CHASSE_FACTICE, installerCanvasFactice } from "./test/canvasFactice";

afterEach(() => vi.restoreAllMocks());

describe("creerAplat", () => {
  it("dessine une toile 3:2 avec l'année et le titre replié", () => {
    const { appels } = installerCanvasFactice();
    const texture = creerAplat(
      oeuvreTest({ titre: "Réalisé en 2026, compréhension en cours de route" }),
    );
    const image = texture.image as HTMLCanvasElement;
    expect([image.width, image.height]).toEqual([512, 341]);
    const textes = appels.filter((a) => a.methode === "fillText").map((a) => a.args[0]);
    expect(textes).toContain("2012");
    expect(textes).toContain("Image à venir");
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

const NEUPULSE = "Neupulse, un bracelet issu de la recherche sur les tics";
const taillePolice = (police: string) => Number.parseFloat(/(\d+)px/.exec(police)![1]);

describe("titres longs (relecture)", () => {
  it("écrit tout le titre sur le cartel, sans dépasser la plaque", () => {
    const { appels } = installerCanvasFactice();
    const t = creerCartel(oeuvreTest({ titre: NEUPULSE }));
    const largeur = (t.image as HTMLCanvasElement).width;
    const lignes = appels.filter((a) => a.methode === "fillText" && a.args[0] !== "2012");
    expect(lignes.map((a) => a.args[0]).join(" ")).toBe(NEUPULSE);
    for (const a of lignes) {
      const fin =
        Number(a.args[1]) + String(a.args[0]).length * taillePolice(a.police) * CHASSE_FACTICE;
      expect(fin).toBeLessThanOrEqual(largeur);
    }
  });

  it("dessine l'aplat en 512 px (24 toiles légères en mémoire) sans couper le titre", () => {
    const { appels } = installerCanvasFactice();
    const t = creerAplat(oeuvreTest({ titre: NEUPULSE }));
    const image = t.image as HTMLCanvasElement;
    expect([image.width, image.height]).toEqual([512, 341]);
    const titre = appels.filter(
      (a) => a.methode === "fillText" && !["2012", "Image à venir"].includes(String(a.args[0])),
    );
    expect(titre.map((a) => a.args[0]).join(" ")).toBe(NEUPULSE);
    for (const a of titre) {
      const fin =
        Number(a.args[1]) + String(a.args[0]).length * taillePolice(a.police) * CHASSE_FACTICE;
      expect(fin).toBeLessThanOrEqual(image.width);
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
