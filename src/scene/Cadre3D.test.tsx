import ReactThreeTestRenderer from "@react-three/test-renderer";
import { TextureLoader, Texture, type Mesh, type MeshStandardMaterial } from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { oeuvreTest } from "@/domain/fixtures";
import type { Oeuvre } from "@/domain/types";
import { Cadre3D } from "./Cadre3D";
import type { Cadre } from "./layout";
import { installerCanvasFactice } from "./test/canvasFactice";
import { creerRessourcesCadres } from "./toile";

type Chargement = { url: string; reussir: (l: number, h: number) => void; echouer: () => void };
let chargements: Chargement[] = [];

beforeEach(() => {
  installerCanvasFactice();
  chargements = [];
  vi.spyOn(TextureLoader.prototype, "load").mockImplementation((url, onLoad, _p, onError) => {
    const t = new Texture<HTMLImageElement>();
    chargements.push({
      url,
      reussir: (l, h) => {
        t.image = Object.assign(new Image(), { width: l, height: h });
        onLoad?.(t);
      },
      echouer: () => onError?.(new Error("404")),
    });
    return t;
  });
});
afterEach(() => vi.restoreAllMocks());

const cadre: Cadre = {
  oeuvreId: "crispr",
  salle: "realise",
  position: [-5.85, 1.7, -16.5],
  rotationY: Math.PI / 2,
};

async function monter(oeuvre: Oeuvre) {
  const ressources = creerRessourcesCadres();
  const rendu = await ReactThreeTestRenderer.create(
    <Cadre3D cadre={{ ...cadre, salle: oeuvre.salle }} oeuvre={oeuvre} ressources={ressources} />,
  );
  const meshes = (nom: string) =>
    rendu.scene.findAll((n) => n.instance.name === nom).map((n) => n.instance as Mesh);
  const carteToile = () => (meshes("toile")[0].material as MeshStandardMaterial).map;
  return { rendu, meshes, carteToile };
}

describe("Cadre3D", () => {
  it("accroche au passé une toile contre son passe-partout et un cartel à 1,1 m", async () => {
    const { rendu, meshes } = await monter(
      oeuvreTest({ image: { ...oeuvreTest().image, src: "" } }),
    );
    const groupe = rendu.scene.children[0].instance;
    expect(groupe.position.toArray()).toEqual([-5.85, 1.7, -16.5]);
    // La monture est dessinée par lots dans Montures : le cadre ne porte que toile et cartel.
    expect(rendu.scene.findAllByType("Mesh").map((m) => m.instance.name)).toEqual([
      "toile",
      "cartel",
    ]);
    expect(meshes("toile")[0].position.z).toBeCloseTo(0.025);
    expect(1.7 + meshes("cartel")[0].position.y).toBeCloseTo(1.1);
  });

  it("fait flotter les œuvres du futur devant le mur", async () => {
    const { meshes } = await monter(oeuvreTest({ salle: "imagine", annee: 2040 }));
    expect(meshes("toile")[0].position.z).toBeCloseTo(0.09);
  });

  it("affiche l'aplat sans rien charger quand l'image n'est pas renseignée", async () => {
    const { carteToile } = await monter(oeuvreTest({ image: { ...oeuvreTest().image, src: "" } }));
    expect(chargements).toHaveLength(0);
    expect((carteToile()?.image as HTMLCanvasElement).width).toBe(512);
  });

  it("remplace l'aplat par l'image recadrée une fois chargée", async () => {
    const { rendu, carteToile } = await monter(
      oeuvreTest({ image: { ...oeuvreTest().image, src: "/images/crispr.webp" } }),
    );
    expect(chargements[0].url).toBe("/images/crispr.webp");
    await ReactThreeTestRenderer.act(async () => chargements[0].reussir(1000, 1000));
    expect(carteToile()?.repeat.y).toBeCloseTo(2 / 3);
    await rendu.unmount();
  });

  it("garde l'aplat si l'image est introuvable", async () => {
    const { carteToile } = await monter(
      oeuvreTest({ image: { ...oeuvreTest().image, src: "/images/absente.webp" } }),
    );
    await ReactThreeTestRenderer.act(async () => chargements[0].echouer());
    expect((carteToile()?.image as HTMLCanvasElement).width).toBe(512);
  });

  it("libère une image arrivée après le démontage", async () => {
    const { rendu } = await monter(oeuvreTest());
    await rendu.unmount();
    const t = vi.spyOn(Texture.prototype, "dispose");
    chargements[0].reussir(1500, 1000);
    expect(t).toHaveBeenCalled();
  });
});
