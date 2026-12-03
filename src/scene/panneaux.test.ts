import { afterEach, describe, expect, it, vi } from "vitest";
import { creerPanneau } from "./panneaux";
import { installerCanvasFactice } from "./test/canvasFactice";

afterEach(() => vi.restoreAllMocks());

describe("creerPanneau", () => {
  it("écrit chaque ligne et dessine les bandes de la frise", () => {
    const { appels } = installerCanvasFactice();
    const t = creerPanneau({
      largeur: 512,
      hauteur: 128,
      fond: "#000",
      bandes: ["#a", "#b", "#c"],
      centre: true,
      lignes: [
        { texte: "Salle 1 · Réalisé", couleur: "#fff", taille: 40 },
        { texte: "2006 – 2025 →", couleur: "#c8925a", taille: 30, poids: 400 },
      ],
    });
    expect((t.image as HTMLCanvasElement).width).toBe(512);
    const textes = appels.filter((a) => a.methode === "fillText");
    expect(textes.map((a) => a.args[0])).toEqual(["Salle 1 · Réalisé", "2006 – 2025 →"]);
    expect(textes[0].args[1]).toBe(256);
    expect(appels.filter((a) => a.methode === "fillRect")).toHaveLength(4);
  });

  it("aligne à gauche par défaut et supporte l'absence de canvas", () => {
    const { appels } = installerCanvasFactice();
    creerPanneau({
      largeur: 400,
      hauteur: 100,
      fond: "#000",
      lignes: [{ texte: "A", couleur: "#fff", taille: 20 }],
    });
    expect(appels.find((a) => a.methode === "fillText")?.args[1]).toBe(15);
    vi.restoreAllMocks();
    installerCanvasFactice(null);
    expect(() =>
      creerPanneau({ largeur: 10, hauteur: 10, fond: "#000", lignes: [] }),
    ).not.toThrow();
  });
});
