import { BoxGeometry, MeshStandardMaterial, type Texture } from "three";
import { EPOQUES } from "@/ui/palette";
import { ZONES, type Zone, type ZoneId } from "./layout";
import type { Textures } from "./textures";

/**
 * Matériaux partagés : un jeu par zone, réutilisé par tous ses murs, sols et plafonds.
 * Une seule géométrie (cube unité) mise à l'échelle pour toutes les boîtes.
 * Couleurs des salles : palette commune (src/ui/palette.ts) ; matières : textures procédurales.
 */
export type JeuMateriaux = {
  mur: MeshStandardMaterial;
  sol: MeshStandardMaterial;
  plafond: MeshStandardMaterial;
};

type Matiere = "parquet" | "beton" | "grille" | "etoiles";

type Surface = {
  couleur: string;
  matiere?: Matiere;
  /** La matière est lumineuse (carte émissive) au lieu d'être une couleur. */
  lumineuse?: { couleur: string; intensite: number };
  rugosite?: number;
  metal?: number;
};

type Ambiance = { mur: Surface; sol: Surface; plafond: Surface };

/** Taille en mètres d'un motif répété : lames de parquet de 50 cm, cases de grille de 50 cm. */
const MOTIF_M: Record<Matiere, number> = { parquet: 2, beton: 4, grille: 4, etoiles: 6 };

const CYAN = EPOQUES.imagine.accent;

export const AMBIANCES: Record<ZoneId, Ambiance> = {
  entree: {
    mur: { couleur: "#3a3a40" },
    sol: { couleur: "#5a5a60", matiere: "beton", rugosite: 0.6 },
    plafond: { couleur: "#2a2a2e" },
  },
  couloir1: {
    mur: { couleur: "#4a2a30" },
    sol: { couleur: "#b0b0b0", matiere: "parquet", rugosite: 0.6 },
    plafond: { couleur: "#262326" },
  },
  realise: {
    mur: { couleur: EPOQUES.realise.mur },
    sol: { couleur: "#ffffff", matiere: "parquet", rugosite: 0.45 },
    plafond: { couleur: EPOQUES.realise.plafond },
  },
  couloir2: {
    mur: { couleur: "#9a948e" },
    sol: { couleur: "#d0d0d0", matiere: "beton", rugosite: 0.4 },
    plafond: { couleur: "#8d8a85" },
  },
  encours: {
    mur: { couleur: EPOQUES.encours.mur },
    sol: { couleur: "#ffffff", matiere: "beton", rugosite: 0.3 },
    plafond: { couleur: EPOQUES.encours.plafond },
  },
  couloir3: {
    mur: { couleur: "#1d2442" },
    sol: { couleur: "#050508", matiere: "grille", lumineuse: { couleur: CYAN, intensite: 0.35 } },
    plafond: { couleur: "#0d1128" },
  },
  imagine: {
    mur: { couleur: EPOQUES.imagine.mur, rugosite: 0.5 },
    sol: {
      couleur: "#050508",
      matiere: "grille",
      lumineuse: { couleur: CYAN, intensite: 0.6 },
      rugosite: 0.2,
      metal: 0.6,
    },
    plafond: {
      couleur: "#05060f",
      matiere: "etoiles",
      lumineuse: { couleur: "#ffffff", intensite: 1 },
    },
  },
};

export type Materiaux = {
  boite: BoxGeometry;
  parZone: Record<ZoneId, JeuMateriaux>;
  liberer: () => void;
};

export function creerMateriaux(textures?: Textures): Materiaux {
  const boite = new BoxGeometry(1, 1, 1);
  const clones: Texture[] = [];

  /** Copie la texture (même image, répétition propre à la zone) pour un motif à l'échelle. */
  const motif = (matiere: Matiere, zone: Zone): Texture | null => {
    const source = textures?.[matiere];
    if (!source) return null;
    const t = source.clone();
    t.repeat.set(
      (zone.xMax - zone.xMin) / MOTIF_M[matiere],
      (zone.zDebut - zone.zFin) / MOTIF_M[matiere],
    );
    clones.push(t);
    return t;
  };

  const materiau = (s: Surface, zone: Zone) => {
    const carte = s.matiere ? motif(s.matiere, zone) : null;
    return new MeshStandardMaterial({
      color: s.couleur,
      roughness: s.rugosite ?? 0.85,
      metalness: s.metal ?? 0,
      map: s.lumineuse ? null : carte,
      emissiveMap: s.lumineuse ? carte : null,
      emissive: s.lumineuse?.couleur ?? "#000000",
      emissiveIntensity: s.lumineuse?.intensite ?? 1,
    });
  };

  const parZone = Object.fromEntries(
    ZONES.map((zone) => {
      const a = AMBIANCES[zone.id];
      return [
        zone.id,
        {
          mur: materiau(a.mur, zone),
          sol: materiau(a.sol, zone),
          plafond: materiau(a.plafond, zone),
        },
      ];
    }),
  ) as Record<ZoneId, JeuMateriaux>;

  return {
    boite,
    parZone,
    liberer: () => {
      boite.dispose();
      for (const t of clones) t.dispose();
      for (const jeu of Object.values(parZone)) {
        jeu.mur.dispose();
        jeu.sol.dispose();
        jeu.plafond.dispose();
      }
    },
  };
}
