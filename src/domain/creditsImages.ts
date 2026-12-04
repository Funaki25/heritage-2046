import brut from "../../content/credits-images.json";

/** Crédit complet d'une image d'œuvre (content/credits-images.json). */
export type CreditImage = {
  id: string;
  src: string;
  credit: string;
  licence: string;
  /** Lien vers le texte de la licence ; vide pour le domaine public et les images IA. */
  lienLicence: string;
  /** Page source (Wikimedia Commons) ; vide pour les images générées par IA. */
  page: string;
  modifications?: string;
  /** Outil de génération, pour les images IA. */
  outil?: string;
};

export const CREDITS_IMAGES: readonly CreditImage[] = brut;

const PAR_ID = new Map(CREDITS_IMAGES.map((c) => [c.id, c]));

export function creditImage(id: string): CreditImage | null {
  return PAR_ID.get(id) ?? null;
}

/** Les licences CC BY et CC BY-SA imposent auteur, licence avec son lien, et mention des modifications. */
export const exigeAttribution = (c: CreditImage) => c.licence.startsWith("CC BY");

export const estGenereeParIA = (c: CreditImage) => c.outil !== undefined;

/** Résumé des sources et licences, calculé depuis les crédits : il reste juste si une image change. */
export const BILAN = {
  wikimedia: CREDITS_IMAGES.filter((c) => !estGenereeParIA(c)).length,
  attribution: CREDITS_IMAGES.filter(exigeAttribution).length,
  ia: CREDITS_IMAGES.filter(estGenereeParIA).length,
};
