import { PORTE, ZONES, type Zone } from "./layout";

export const MARGE = 0.3;

export type Position2D = { x: number; z: number };
type Rect = { xMin: number; xMax: number; zMin: number; zMax: number };

/**
 * Zones praticables : chaque salle réduite de la marge ; chaque couloir réduit en largeur
 * et prolongé de la marge à ses deux bouts pour rejoindre les salles par les portes.
 */
export function zonesPraticables(zones: readonly Zone[] = ZONES, marge = MARGE): Rect[] {
  return zones.map((zone) =>
    zone.couloir
      ? {
          xMin: -PORTE.largeur / 2 + marge,
          xMax: PORTE.largeur / 2 - marge,
          zMin: zone.zFin - marge,
          zMax: zone.zDebut + marge,
        }
      : {
          xMin: zone.xMin + marge,
          xMax: zone.xMax - marge,
          zMin: zone.zFin + marge,
          zMax: zone.zDebut - marge,
        },
  );
}

const RECTS = zonesPraticables();

const contient = (r: Rect, { x, z }: Position2D) =>
  x >= r.xMin && x <= r.xMax && z >= r.zMin && z <= r.zMax;

const ramener = (r: Rect, { x, z }: Position2D): Position2D => ({
  x: Math.min(r.xMax, Math.max(r.xMin, x)),
  z: Math.min(r.zMax, Math.max(r.zMin, z)),
});

export function estPraticable(position: Position2D, rects: readonly Rect[] = RECTS): boolean {
  return rects.some((r) => contient(r, position));
}

/**
 * Position autorisée la plus proche du mouvement voulu : on avance si c'est possible,
 * sinon on est ramené contre la limite de la zone où l'on se trouve (on glisse le long des murs).
 */
export function contraindre(
  depart: Position2D,
  voulue: Position2D,
  rects: readonly Rect[] = RECTS,
): Position2D {
  if (estPraticable(voulue, rects)) return voulue;
  let meilleure = depart;
  let distance = Infinity;
  // Appelé à chaque image (60 fps) : on évite le tableau temporaire de filter.
  for (const zone of rects) {
    if (!contient(zone, depart)) continue;
    const candidate = ramener(zone, voulue);
    const d = Math.hypot(candidate.x - voulue.x, candidate.z - voulue.z);
    if (d < distance) {
      meilleure = candidate;
      distance = d;
    }
  }
  return meilleure;
}

/** Zone où se trouve le visiteur, d'après z (les bornes appartiennent à la zone suivante). */
export function zoneCourante(z: number, zones: readonly Zone[] = ZONES): Zone {
  return (
    zones.find((zone) => z <= zone.zDebut && z > zone.zFin) ?? (z > 0 ? zones[0] : zones.at(-1)!)
  );
}
