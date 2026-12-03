import { parserJournal, serialiserJournal, type Journal } from "@/domain/registre/journal";

export const CLE_JOURNAL = "heritage2046.registre.journal";
const VIDE = "[]";

const abonnes = new Set<() => void>();

/** Abonnement pour useSyncExternalStore : cet onglet et les autres onglets ouverts. */
export function abonner(rappel: () => void): () => void {
  abonnes.add(rappel);
  globalThis.addEventListener("storage", rappel);
  return () => {
    abonnes.delete(rappel);
    globalThis.removeEventListener("storage", rappel);
  };
}

/** Instantané brut (une chaîne : stable entre deux rendus tant qu'il ne change pas). */
export function lireBrut(): string {
  try {
    return globalThis.localStorage.getItem(CLE_JOURNAL) ?? VIDE;
  } catch {
    return VIDE;
  }
}

/** Instantané côté serveur : aucun journal, l'hydratation part de cet état. */
export function lireBrutServeur(): string {
  return VIDE;
}

export function lireJournal(): Journal {
  return parserJournal(lireBrut());
}

export function enregistrerJournal(journal: Journal): void {
  globalThis.localStorage.setItem(CLE_JOURNAL, serialiserJournal(journal));
  for (const rappel of abonnes) rappel();
}
