import type { Oeuvre } from "./types";

/** Fabrique une œuvre valide pour les tests ; surcharger les champs utiles. */
export function oeuvreTest(surcharge: Partial<Oeuvre> = {}): Oeuvre {
  return {
    id: "crispr",
    salle: "realise",
    statut: "Réalisé",
    annee: 2012,
    titre: "CRISPR-Cas9",
    resume:
      "Des ciseaux moléculaires qui coupent l'ADN à un endroit précis. Emmanuelle Charpentier et Jennifer Doudna décrivent la méthode en 2012.",
    resumeCourt: "Des ciseaux moléculaires pour modifier l'ADN avec précision.",
    importance: "Ouvre la voie à la thérapie génique.",
    action2026: "Premiers traitements autorisés.",
    image: {
      src: "/oeuvres/crispr.webp",
      alt: "Double hélice d'ADN",
      credit: "Auteur",
      licence: "CC BY 4.0",
    },
    source: "https://www.nobelprize.org/prizes/chemistry/2020/summary/",
    ...surcharge,
  };
}
