import type { Intersection, Object3D } from "three";

/** Distance maximale (m) à laquelle on peut ouvrir un tableau visé. */
export const PORTEE = 6;

/** Identifiant d'œuvre porté par l'objet ou un de ses parents (userData.oeuvreId du cadre). */
function oeuvreDe(objet: Object3D | null): string | null {
  for (let o = objet; o; o = o.parent) {
    const id = o.userData.oeuvreId;
    if (typeof id === "string") return id;
  }
  return null;
}

/**
 * Œuvre visée au centre de l'écran : seul le premier objet touché compte (un mur cache
 * le tableau derrière lui), et seulement s'il est à portée.
 */
export function oeuvreVisee(intersections: readonly Intersection[]): string | null {
  const premiere = intersections[0];
  if (!premiere || premiere.distance > PORTEE) return null;
  return oeuvreDe(premiere.object);
}
