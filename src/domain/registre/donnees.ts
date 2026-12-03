import brut from "../../../content/registre.json";
import type { Salle } from "../types";
import type { EntreeRegistre } from "./registre";

const SALLES_VALIDES = new Set<Salle>(["realise", "encours", "imagine"]);

function estEntree(valeur: unknown): valeur is EntreeRegistre {
  if (typeof valeur !== "object" || valeur === null) return false;
  const e = valeur as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.titre === "string" &&
    Number.isInteger(e.annee) &&
    SALLES_VALIDES.has(e.salle as Salle) &&
    typeof e.enregistreLe === "string"
  );
}

/** Valide le registre brut : une ligne mal formée est une erreur de contenu, pas un doublon. */
export function chargerRegistre(donnees: unknown): EntreeRegistre[] {
  if (!Array.isArray(donnees)) {
    throw new TypeError("Le registre doit être une liste.");
  }
  const invalide = donnees.findIndex((d) => !estEntree(d));
  if (invalide !== -1) {
    throw new TypeError(`Ligne ${invalide + 1} du registre invalide.`);
  }
  return donnees;
}

export const REGISTRE: readonly EntreeRegistre[] = chargerRegistre(brut);
