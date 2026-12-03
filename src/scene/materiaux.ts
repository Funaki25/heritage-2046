import { BoxGeometry, MeshStandardMaterial } from "three";
import type { ZoneId } from "./layout";

/**
 * Matériaux partagés : un jeu par zone, réutilisé par tous ses murs, sols et plafonds.
 * Une seule géométrie (cube unité) mise à l'échelle pour toutes les boîtes.
 * Palettes de base de la section « Direction artistique » ; les textures viendront en phase 5.
 */
export type JeuMateriaux = {
  mur: MeshStandardMaterial;
  sol: MeshStandardMaterial;
  plafond: MeshStandardMaterial;
};

type Palette = {
  mur: string;
  sol: string;
  plafond: string;
  solMetal?: number;
  solRugosite?: number;
};

const PALETTES: Record<ZoneId, Palette> = {
  entree: { mur: "#3a3a40", sol: "#2b2b2e", plafond: "#2f2f33" },
  couloir1: { mur: "#4a3a3c", sol: "#5c4330", plafond: "#2f2f33" },
  realise: { mur: "#6b1f2a", sol: "#8a5a33", plafond: "#e9dfc8", solRugosite: 0.55 },
  couloir2: { mur: "#8d8580", sol: "#9e9d99", plafond: "#d8d6d0" },
  encours: { mur: "#ece9e2", sol: "#b9b8b4", plafond: "#f2f2f0", solRugosite: 0.35 },
  couloir3: { mur: "#2c3352", sol: "#14141c", plafond: "#141a33" },
  imagine: { mur: "#141c3a", sol: "#0a0a12", plafond: "#0c1026", solMetal: 0.6, solRugosite: 0.2 },
};

export type Materiaux = {
  boite: BoxGeometry;
  parZone: Record<ZoneId, JeuMateriaux>;
  liberer: () => void;
};

export function creerMateriaux(): Materiaux {
  const boite = new BoxGeometry(1, 1, 1);
  const parZone = Object.fromEntries(
    Object.entries(PALETTES).map(([zone, p]) => [
      zone,
      {
        mur: new MeshStandardMaterial({ color: p.mur, roughness: 0.85 }),
        sol: new MeshStandardMaterial({
          color: p.sol,
          roughness: p.solRugosite ?? 0.8,
          metalness: p.solMetal ?? 0,
        }),
        plafond: new MeshStandardMaterial({ color: p.plafond, roughness: 0.95 }),
      },
    ]),
  ) as Record<ZoneId, JeuMateriaux>;

  return {
    boite,
    parZone,
    liberer: () => {
      boite.dispose();
      for (const jeu of Object.values(parZone)) {
        jeu.mur.dispose();
        jeu.sol.dispose();
        jeu.plafond.dispose();
      }
    },
  };
}
