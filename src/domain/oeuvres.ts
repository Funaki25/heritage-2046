import brut from "../../content/oeuvres.json";
import type { Oeuvre, Salle } from "./types";

const SALLES_VALIDES = new Set<Salle>(["realise", "encours", "imagine"]);

function estOeuvre(valeur: unknown): valeur is Oeuvre {
  if (typeof valeur !== "object" || valeur === null) return false;
  const o = valeur as Record<string, unknown>;
  const image = o.image as Record<string, unknown> | undefined;
  const textes = ["id", "statut", "titre", "resume", "resumeCourt", "importance", "action2026"];
  return (
    textes.every((c) => typeof o[c] === "string") &&
    SALLES_VALIDES.has(o.salle as Salle) &&
    Number.isInteger(o.annee) &&
    typeof image === "object" &&
    image !== null &&
    ["src", "alt", "credit", "licence"].every((c) => typeof image[c] === "string")
  );
}

/** Vérifie la forme des fiches : une fiche mal formée est signalée par son rang. */
export function chargerOeuvres(donnees: unknown): Oeuvre[] {
  if (!Array.isArray(donnees)) {
    throw new TypeError("oeuvres.json doit être une liste.");
  }
  const invalide = donnees.findIndex((d) => !estOeuvre(d));
  if (invalide !== -1) {
    throw new TypeError(`Fiche ${invalide + 1} de oeuvres.json invalide.`);
  }
  return donnees;
}

/** Les 24 œuvres du musée : source unique pour la scène, le cartel, la liste et le copilote. */
export const OEUVRES: readonly Oeuvre[] = chargerOeuvres(brut);

// Le catalogue est chargé une fois : un index évite de reparcourir les 24 fiches
// à chaque cartel, chaque lien de vitrine et chaque question du copilote.
const OEUVRE_PAR_ID = new Map(OEUVRES.map((o) => [o.id, o]));

export function trouverOeuvre(id: string | null): Oeuvre | null {
  return id === null ? null : OEUVRE_PAR_ID.get(id) ?? null;
}
