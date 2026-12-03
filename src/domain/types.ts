/**
 * Contrat partagé entre la scène 3D (A), le domaine (B) et l'interface (C).
 * Toute modification doit être validée à trois (voir CONTRIBUTING.md).
 */
export type Salle = "realise" | "encours" | "imagine";

export type Oeuvre = {
  id: string;
  salle: Salle;
  annee: number;
  titre: string;
  resume: string;
  importance: string;
  action2026: string;
  image: { src: string; alt: string; credit: string; licence: string };
  source?: string;
};

export type Visite = { salle: Salle; oeuvreId: string | null; alerte: boolean };
