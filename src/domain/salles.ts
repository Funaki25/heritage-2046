import type { Salle } from "./types";

export type InfoSalle = {
  id: Salle;
  nom: string;
  debut: number;
  fin: number;
  fiction: boolean;
};

/** Les salles, dans l'ordre du parcours. */
export const SALLES: readonly InfoSalle[] = [
  { id: "realise", nom: "Réalisé", debut: 2006, fin: 2025, fiction: false },
  { id: "encours", nom: "En cours", debut: 2026, fin: 2026, fiction: false },
  { id: "imagine", nom: "Imaginé", debut: 2027, fin: 2046, fiction: true },
];

export const OEUVRES_PAR_SALLE = 8;

// Les trois salles sont fixes : un index évite de reparcourir la liste à chaque
// navigation (flèches, portes, fil d'Ariane).
const INDEX_SALLE = new Map(SALLES.map((s, i) => [s.id, i]));

export function infoSalle(salle: Salle): InfoSalle {
  const index = INDEX_SALLE.get(salle);
  if (index === undefined) {
    throw new Error(`Salle inconnue : ${String(salle)}`);
  }
  return SALLES[index];
}

/** Salle suivante dans le parcours, ou null en fin de visite. */
export function salleSuivante(salle: Salle): Salle | null {
  const index = INDEX_SALLE.get(salle) ?? -1;
  return SALLES[index + 1]?.id ?? null;
}

/** Salle précédente dans le parcours, ou null au début. */
export function sallePrecedente(salle: Salle): Salle | null {
  const index = INDEX_SALLE.get(salle) ?? -1;
  return index > 0 ? SALLES[index - 1].id : null;
}

export function anneeDansSalle(annee: number, salle: Salle): boolean {
  const { debut, fin } = infoSalle(salle);
  return Number.isInteger(annee) && annee >= debut && annee <= fin;
}
