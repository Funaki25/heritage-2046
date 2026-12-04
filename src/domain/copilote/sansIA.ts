import { infoSalle } from "../salles";
import type { Oeuvre, Salle } from "../types";

export type Intention =
  "nature" | "description" | "importance" | "action" | "source" | "vitrine" | "inconnue";

export type Contexte = { salle: Salle | null; oeuvre: Oeuvre | null; alerte: boolean };

/** Minuscules sans accents, pour reconnaître les mots de la question. */
export function normaliser(texte: string): string {
  return texte.normalize("NFD").replaceAll(/[̀-ͯ]/g, "").toLowerCase();
}

/** Mots-clés par intention, testés dans cet ordre (le premier qui correspond l'emporte). */
const MOTS: readonly [Intention, readonly string[]][] = [
  ["vitrine", ["vitrine", "alerte", "veilleuse", "capteur", "humidit", "maquette"]],
  ["nature", ["reel", "imagin", "fiction", "vrai", "invent", "existe", "faux"]],
  ["source", ["source", "preuve", "reference", "verifi", "lien"]],
  ["action", ["2026", "faire", "agir", "aider", "geste"]],
  ["importance", ["pourquoi", "important", "importance", "utile", "sert", "change"]],
  [
    "description",
    ["montre", "quoi", "c'est", "parle", "raconte", "resume", "explique", "decri", "presente"],
  ],
];

export function detecterIntention(question: string): Intention {
  const q = normaliser(question);
  return MOTS.find(([, mots]) => mots.some((m) => q.includes(m)))?.[0] ?? "inconnue";
}

export const NE_SAIS_PAS =
  "Je ne sais pas : cette information n'est pas dans les fiches du musée. Je réponds seulement sur les œuvres exposées, leur nature (réelle, en cours ou imaginée) et ce que vous pouvez faire en 2026.";

const SANS_OEUVRE =
  "Approchez-vous d'une œuvre et appuyez sur E (ou choisissez-la dans la liste) : je pourrai vous la présenter.";

/** Nature d'une œuvre, sans ambiguïté entre fait réel, chantier en cours et fiction. */
export function nature(oeuvre: Oeuvre): string {
  const debut = {
    realise: "C'est réel : un fait vérifiable, sources à l'appui.",
    encours:
      "C'est en cours en 2026 : le projet existe, mais son résultat n'est pas encore acquis.",
    imagine:
      "C'est imaginé : une fiction écrite par notre équipe sur ce que 2046 pourrait raconter, pas un fait.",
  }[oeuvre.salle];
  return `${debut} Statut : ${oeuvre.statut} (${oeuvre.annee}).`;
}

/**
 * Le copilote sans IA : il répond avec la fiche de l'œuvre regardée. C'est aussi
 * le repli quand l'IA est indisponible ; il dit « je ne sais pas » hors des fiches.
 */
export function repondreSansIA(
  question: string,
  ctx: Contexte,
): { reponse: string; intention: Intention } {
  const intention = detecterIntention(question);
  const { oeuvre, salle, alerte } = ctx;

  if (intention === "vitrine") {
    return {
      intention,
      reponse: alerte
        ? "Alerte de la Veilleuse : la lumière ou l'humidité dépasse le seuil autour de la vitrine de la base lunaire. La vitrine s'assombrit pour protéger la maquette (fiction 2040)."
        : "La Veilleuse surveille la lumière et l'humidité de la vitrine de la base lunaire : tout est dans les seuils (fiction 2040).",
    };
  }
  if (intention === "inconnue") return { intention, reponse: NE_SAIS_PAS };
  if (!oeuvre) {
    if (salle && intention === "description") {
      const s = infoSalle(salle);
      const periode = s.debut === s.fin ? `${s.debut}` : `${s.debut} à ${s.fin}`;
      return {
        intention,
        reponse: `Vous êtes dans la salle ${s.nom} (${periode})${s.fiction ? ", une salle de fiction assumée" : ""}. ${SANS_OEUVRE}`,
      };
    }
    return { intention, reponse: SANS_OEUVRE };
  }

  const reponses: Record<Exclude<Intention, "vitrine" | "inconnue">, string> = {
    nature: nature(oeuvre),
    description: `« ${oeuvre.titre} » (${oeuvre.annee}). ${oeuvre.resumeCourt}`,
    importance: oeuvre.importance,
    action: `Et en 2026 ? ${oeuvre.action2026}`,
    source: oeuvre.source
      ? `Source : ${oeuvre.source}`
      : "Pas de source : cette œuvre est une fiction de la salle Imaginé.",
  };
  return { intention, reponse: reponses[intention] };
}
