import { vi } from "vitest";

/** Largeur moyenne d'un caractère, en fraction de la taille de police (police système courante). */
export const CHASSE_FACTICE = 0.55;

/** Taille en pixels d'une police CSS (« 600 34px system-ui » → 34), sans expression régulière. */
export function taillePolice(police: string): number {
  const morceau = police.split(" ").find((m) => m.endsWith("px"));
  return morceau ? Number.parseFloat(morceau) : 10;
}

/**
 * jsdom ne dessine pas : un contexte 2D factice qui enregistre les appels et mesure le texte
 * (nombre de caractères × taille de police × CHASSE_FACTICE).
 * `null` simule un navigateur sans canvas 2D.
 */
export function installerCanvasFactice(contexte: "factice" | null = "factice") {
  const appels: { methode: string; args: unknown[]; police: string }[] = [];
  let police = "10px sans-serif";
  const ctx = new Proxy(
    {},
    {
      get:
        (_, methode) =>
        (...args: unknown[]) => {
          appels.push({ methode: String(methode), args, police });
          if (methode === "measureText") {
            return { width: String(args[0]).length * taillePolice(police) * CHASSE_FACTICE };
          }
          return { addColorStop: () => undefined };
        },
      set: (_, propriete, valeur) => {
        if (propriete === "font") police = String(valeur);
        return true;
      },
    },
  );
  const espion = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockImplementation(() => (contexte ? ctx : null) as never);
  return { appels, espion };
}
