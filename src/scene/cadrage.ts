import type { Salle } from "@/domain/types";
import { CADRE } from "./layout";

/** Format de la toile : 1,8 × 1,2 m, soit 3:2. */
export const RATIO_TOILE = CADRE.largeur / CADRE.hauteur;

export type Recadrage = { repeat: [number, number]; offset: [number, number] };

/**
 * Recadrage « cover » centré : l'image remplit la toile sans être déformée,
 * le surplus (côtés d'une image large, haut et bas d'un portrait) est coupé.
 */
export function recadrer(
  largeurImage: number,
  hauteurImage: number,
  ratioCible = RATIO_TOILE,
): Recadrage {
  const ratio = largeurImage / hauteurImage;
  if (ratio > ratioCible) {
    const part = ratioCible / ratio;
    return { repeat: [part, 1], offset: [(1 - part) / 2, 0] };
  }
  const part = ratio / ratioCible;
  return { repeat: [1, part], offset: [0, (1 - part) / 2] };
}

/** Coupe un texte en lignes d'au plus maxCaracteres, aux espaces ; un mot trop long est coupé. */
export function replierTexte(texte: string, maxCaracteres: number): string[] {
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of texte.split(/\s+/).filter(Boolean)) {
    let reste = mot;
    while (reste.length > maxCaracteres) {
      if (ligne) lignes.push(ligne);
      lignes.push(reste.slice(0, maxCaracteres));
      ligne = "";
      reste = reste.slice(maxCaracteres);
    }
    const essai = ligne ? `${ligne} ${reste}` : reste;
    if (essai.length > maxCaracteres) {
      lignes.push(ligne);
      ligne = reste;
    } else {
      ligne = essai;
    }
  }
  if (ligne) lignes.push(ligne);
  return lignes;
}

/** Style de cadre par époque : doré mouluré, noir fin, flottant sans bord avec liseré lumineux. */
export type StyleCadre = { moulure: number; couleur: string; emissif: number; lisere: boolean };

export const STYLES_CADRE: Record<Salle, StyleCadre> = {
  realise: { moulure: 0.08, couleur: "#b8893f", emissif: 0.05, lisere: false },
  encours: { moulure: 0.02, couleur: "#111111", emissif: 0, lisere: false },
  imagine: { moulure: 0, couleur: "#4fd8ff", emissif: 1.2, lisere: true },
};
