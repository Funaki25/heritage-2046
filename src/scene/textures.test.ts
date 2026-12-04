import { RepeatWrapping } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";
import { installerCanvasFactice } from "./test/canvasFactice";
import {
  creerTextures,
  dessinerBeton,
  dessinerEtoiles,
  dessinerGrille,
  dessinerParquet,
  dessinerRubalise,
  type Pinceau,
} from "./textures";

afterEach(() => vi.restoreAllMocks());

function pinceau() {
  const appels: Record<string, number> = {};
  const couleurs = new Set<string>();
  const ctx = new Proxy({} as Pinceau, {
    get: (_, m) => () => {
      appels[String(m)] = (appels[String(m)] ?? 0) + 1;
    },
    set: (_, p, v) => {
      if (p === "fillStyle") couleurs.add(String(v));
      return true;
    },
  });
  return { ctx, appels, couleurs };
}

describe("dessins procéduraux", () => {
  it("pose un parquet en point de Hongrie : de nombreuses lames de chêne, inclinées", () => {
    const { ctx, appels, couleurs } = pinceau();
    expect(dessinerParquet(ctx, 512)).toBeGreaterThan(20);
    expect(appels.rotate).toBeGreaterThan(20);
    expect(couleurs.size).toBeGreaterThan(3);
  });

  it("donne le même parquet à chaque visite", () => {
    const a = pinceau();
    const b = pinceau();
    dessinerParquet(a.ctx, 512);
    dessinerParquet(b.ctx, 512);
    expect([...a.couleurs]).toEqual([...b.couleurs]);
  });

  it("mouchette le béton", () => {
    const { ctx, appels } = pinceau();
    dessinerBeton(ctx, 512);
    expect(appels.fillRect).toBeGreaterThan(1000);
  });

  it("trace une grille de 8 × 8 cases", () => {
    const { ctx, appels } = pinceau();
    dessinerGrille(ctx, 512);
    expect(appels.fillRect).toBe(1 + 8 * 2);
  });

  it("allume des étoiles", () => {
    const { ctx, appels } = pinceau();
    dessinerEtoiles(ctx, 1024, 50);
    expect(appels.arc).toBe(50);
  });

  it("raye la rubalise en jaune et noir", () => {
    const { ctx, couleurs } = pinceau();
    dessinerRubalise(ctx, 256, 32);
    expect(couleurs).toEqual(new Set(["#111111", "#f2c230"]));
  });
});

describe("creerTextures", () => {
  it("fabrique des textures répétables de 1024 px au plus, et les libère", () => {
    installerCanvasFactice();
    const textures = creerTextures();
    const liste = [
      textures.parquet,
      textures.beton,
      textures.grille,
      textures.etoiles,
      textures.rubalise,
    ];
    for (const t of liste) {
      const image = t.image as HTMLCanvasElement;
      expect(Math.max(image.width, image.height)).toBeLessThanOrEqual(1024);
      expect(t.wrapS).toBe(RepeatWrapping);
    }
    const espions = liste.map((t) => vi.spyOn(t, "dispose"));
    textures.liberer();
    for (const e of espions) expect(e).toHaveBeenCalledOnce();
  });

  it("reste utilisable sans canvas 2D", () => {
    installerCanvasFactice(null);
    expect(() => creerTextures()).not.toThrow();
  });
});
