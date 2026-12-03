export type Choix = "acceptee" | "a_verifier";

export type Decision = {
  anomalie: string;
  choix: Choix;
  motif: string;
  date: string;
  avant: number;
  apres: number;
};

export type Journal = readonly Decision[];

export const MOTIF_MIN = 5;

export const LIBELLES_CHOIX: Record<Choix, string> = {
  acceptee: "Correction acceptée",
  a_verifier: "Anomalie laissée à vérifier",
};

export type DemandeDecision = Omit<Decision, "date">;

export type ResultatDecision = { ok: true; decision: Decision } | { ok: false; erreur: string };

/** Valide une décision : le motif est obligatoire pour garder la trace du raisonnement. */
export function creerDecision(demande: DemandeDecision, maintenant: Date): ResultatDecision {
  const motif = demande.motif.trim();
  if (motif.length < MOTIF_MIN) {
    return { ok: false, erreur: `Le motif doit contenir au moins ${MOTIF_MIN} caractères.` };
  }
  return { ok: true, decision: { ...demande, motif, date: maintenant.toISOString() } };
}

export function ajouterDecision(journal: Journal, decision: Decision): Journal {
  return [...journal, decision];
}

/** Dernière décision prise sur une anomalie, ou null si elle n'a pas encore été traitée. */
export function derniereDecision(journal: Journal, anomalie: string): Decision | null {
  return journal.findLast((d) => d.anomalie === anomalie) ?? null;
}

/**
 * Résultat à afficher : la valeur corrigée seulement si toutes les anomalies
 * ont été acceptées ; sinon la valeur d'origine, signalée comme à vérifier.
 */
export function resultatAffiche(
  journal: Journal,
  anomalies: readonly string[],
  avant: number,
  apres: number,
): { valeur: number; fiable: boolean } {
  const toutesAcceptees = anomalies.every(
    (a) => derniereDecision(journal, a)?.choix === "acceptee",
  );
  return toutesAcceptees ? { valeur: apres, fiable: true } : { valeur: avant, fiable: false };
}

export function serialiserJournal(journal: Journal): string {
  return JSON.stringify(journal);
}

function estDecision(valeur: unknown): valeur is Decision {
  if (typeof valeur !== "object" || valeur === null) return false;
  const d = valeur as Record<string, unknown>;
  return (
    typeof d.anomalie === "string" &&
    (d.choix === "acceptee" || d.choix === "a_verifier") &&
    typeof d.motif === "string" &&
    typeof d.date === "string" &&
    typeof d.avant === "number" &&
    typeof d.apres === "number"
  );
}

/** Relit un journal stocké ; ignore les entrées invalides au lieu de planter. */
export function parserJournal(brut: string | null): Journal {
  if (!brut) return [];
  try {
    const valeur: unknown = JSON.parse(brut);
    return Array.isArray(valeur) ? valeur.filter(estDecision) : [];
  } catch {
    return [];
  }
}
