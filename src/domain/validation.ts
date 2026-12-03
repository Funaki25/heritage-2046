import { anneeDansSalle, infoSalle } from "./salles";
import type { Oeuvre } from "./types";

export const MOTS_MAX_RESUME_COURT = 60;

export type ErreurFiche = { oeuvreId: string; champ: string; message: string };

export function compterMots(texte: string): number {
  const t = texte.trim();
  return t === "" ? 0 : t.split(/\s+/).length;
}

const CHAMPS_TEXTE = [
  "id",
  "statut",
  "titre",
  "resume",
  "resumeCourt",
  "importance",
  "action2026",
] as const;
const CHAMPS_IMAGE = ["src", "alt", "credit", "licence"] as const;

/** Vérifie une fiche d'œuvre selon les règles du brief. */
export function validerOeuvre(oeuvre: Oeuvre): ErreurFiche[] {
  const erreurs: ErreurFiche[] = [];
  const ajouter = (champ: string, message: string) =>
    erreurs.push({ oeuvreId: oeuvre.id, champ, message });

  for (const champ of CHAMPS_TEXTE) {
    if (oeuvre[champ].trim() === "") ajouter(champ, "champ obligatoire vide");
  }
  for (const champ of CHAMPS_IMAGE) {
    if (oeuvre.image[champ].trim() === "") ajouter(`image.${champ}`, "champ obligatoire vide");
  }

  const mots = compterMots(oeuvre.resumeCourt);
  if (mots > MOTS_MAX_RESUME_COURT) {
    ajouter("resumeCourt", `${mots} mots (maximum ${MOTS_MAX_RESUME_COURT})`);
  }

  if (!anneeDansSalle(oeuvre.annee, oeuvre.salle)) {
    const { debut, fin } = infoSalle(oeuvre.salle);
    ajouter("annee", `${oeuvre.annee} hors de la période ${debut}-${fin}`);
  }

  const fiction = infoSalle(oeuvre.salle).fiction;
  if (!fiction && !oeuvre.source?.trim()) {
    ajouter("source", "source obligatoire pour un fait réel");
  }

  return erreurs;
}
