/** Logique des contrôles au clavier : pure, indépendante de Three.js et du DOM. */

export type Action = "avant" | "arriere" | "gauche" | "droite";
export type Touches = Record<Action, boolean>;

export const VITESSE = 4; // m/s
/** Au-delà, un onglet en arrière-plan ferait « sauter » le visiteur à travers les portes. */
export const DELTA_MAX = 0.1;

/** Par position physique (e.code) : W A S D en QWERTY = Z Q S D en AZERTY. */
const CARTE: Record<string, Action> = {
  KeyW: "avant",
  ArrowUp: "avant",
  KeyS: "arriere",
  ArrowDown: "arriere",
  KeyA: "gauche",
  ArrowLeft: "gauche",
  KeyD: "droite",
  ArrowRight: "droite",
};

export const AUCUNE_TOUCHE: Touches = {
  avant: false,
  arriere: false,
  gauche: false,
  droite: false,
};

export function actionDeTouche(code: string): Action | null {
  return CARTE[code] ?? null;
}

/** Les touches tapées dans un champ (copilote, registre) ne font pas marcher le visiteur. */
export function estChampDeSaisie(cible: EventTarget | null): boolean {
  if (!(cible instanceof HTMLElement)) return false;
  return (
    cible.isContentEditable ||
    cible.getAttribute("contenteditable") === "true" ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(cible.tagName)
  );
}

export function enMouvement(touches: Touches): boolean {
  return touches.avant !== touches.arriere || touches.gauche !== touches.droite;
}

/**
 * Déplacement dans le plan (x, z) pour une durée delta, selon l'orientation horizontale
 * de la caméra (yaw, en radians ; 0 = regard vers -Z). Vitesse constante, même en diagonale.
 */
export function deplacement(
  touches: Touches,
  yaw: number,
  delta: number,
): { dx: number; dz: number } {
  const avance = Number(touches.avant) - Number(touches.arriere);
  const lateral = Number(touches.droite) - Number(touches.gauche);
  const norme = Math.hypot(avance, lateral);
  if (norme === 0) return { dx: 0, dz: 0 };
  const pas = (VITESSE * Math.min(delta, DELTA_MAX)) / norme;
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  return {
    dx: (-sin * avance + cos * lateral) * pas,
    dz: (-cos * avance - sin * lateral) * pas,
  };
}
