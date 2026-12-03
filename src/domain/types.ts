/**
 * Contrat partagé entre la scène 3D (A), le domaine (B) et l'interface (C).
 * Référence : Description_du_projet.md, section 4. Toute modification est annoncée à l'équipe.
 */
export type Salle = "realise" | "encours" | "imagine";

export type Oeuvre = {
  id: string;
  salle: Salle;
  statut: string;
  annee: number;
  titre: string;
  /** Texte long, environ 100 mots : panneau « En savoir plus » et liste. */
  resume: string;
  /** 60 mots maximum : cartel. */
  resumeCourt: string;
  importance: string;
  action2026: string;
  image: { src: string; alt: string; credit: string; licence: string };
  /** Obligatoire pour les faits réels. */
  source?: string;
};

export type Visite = {
  /** null = le visiteur est dans l'entrée. */
  salle: Salle | null;
  oeuvreId: string | null;
  alerte: boolean;
};
