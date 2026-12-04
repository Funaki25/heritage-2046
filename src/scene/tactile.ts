/** Logique des contrôles tactiles (mobile) : pure, indépendante de Three.js et du DOM. */
import { DELTA_MAX, VITESSE } from "./controles";

export type Vecteur = { x: number; y: number };
export type Orientation = { yaw: number; pitch: number };

export const NEUTRE: Vecteur = { x: 0, y: 0 };
/** En dessous, le pouce tremble : on ne bouge pas. */
export const ZONE_MORTE = 0.15;
/** Radians par pixel glissé pour regarder autour. */
export const SENSIBILITE = 0.005;
export const PITCH_MAX = 1.2;

/**
 * Position du pouce par rapport au centre du joystick (pixels écran, y vers le bas)
 * → vecteur de longueur 1 au plus : x vers la droite, y vers l'avant.
 */
export function vecteurJoystick(dx: number, dy: number, rayon: number): Vecteur {
  const x = dx / rayon;
  const y = -dy / rayon;
  const longueur = Math.hypot(x, y);
  return longueur > 1 ? { x: x / longueur, y: y / longueur } : { x, y };
}

export const actif = (v: Vecteur) => Math.hypot(v.x, v.y) > ZONE_MORTE;

/**
 * Déplacement dans le plan (x, z) pendant delta : vitesse proportionnelle à l'inclinaison
 * du joystick, même repère que le clavier (yaw 0 = regard vers -Z).
 */
export function deplacementManette(
  v: Vecteur,
  yaw: number,
  delta: number,
): { dx: number; dz: number } {
  if (!actif(v)) return { dx: 0, dz: 0 };
  const pas = VITESSE * Math.min(delta, DELTA_MAX);
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  return {
    dx: (-sin * v.y + cos * v.x) * pas,
    dz: (-cos * v.y - sin * v.x) * pas,
  };
}

/** Glisser le doigt : la vue suit le doigt, sans jamais basculer la tête à l'envers. */
export function tourner(o: Orientation, dx: number, dy: number): Orientation {
  const pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, o.pitch - dy * SENSIBILITE));
  return { yaw: o.yaw - dx * SENSIBILITE, pitch };
}

/** Un toucher bref et immobile est un « tap » (ouvrir un tableau), pas un glissé. */
export function estTap(distancePx: number, dureeMs: number): boolean {
  return distancePx < 10 && dureeMs < 300;
}

/** Point touché (pixels écran) → coordonnées normalisées -1..1 du Canvas, pour le lancer de rayon. */
export function versNDC(
  x: number,
  y: number,
  cadre: { left: number; top: number; width: number; height: number },
): Vecteur {
  return {
    x: ((x - cadre.left) / cadre.width) * 2 - 1,
    y: -((y - cadre.top) / cadre.height) * 2 + 1,
  };
}
