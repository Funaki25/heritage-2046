import { NEUTRE, type Vecteur } from "./tactile";

/**
 * Pont entre le joystick (HTML, hors du Canvas) et Deplacement (dans le Canvas) :
 * une valeur et des abonnés, sans rendu React à chaque mouvement du pouce.
 */
export type Manette = {
  lire: () => Vecteur;
  regler: (v: Vecteur) => void;
  abonner: (rappel: () => void) => () => void;
};

export function creerManette(): Manette {
  let valeur = NEUTRE;
  const abonnes = new Set<() => void>();
  return {
    lire: () => valeur,
    regler: (v) => {
      valeur = v;
      for (const rappel of abonnes) rappel();
    },
    abonner: (rappel) => {
      abonnes.add(rappel);
      return () => abonnes.delete(rappel);
    },
  };
}
