import type { Salle } from "../types";

/** Une ligne du registre des collections, tel qu'il est saisi. */
export type EntreeRegistre = {
  id: string;
  titre: string;
  annee: number;
  salle: Salle;
  enregistreLe: string;
};

export type Doublon = {
  cle: string;
  conservee: EntreeRegistre;
  ecartees: EntreeRegistre[];
};

export type Correction = {
  avant: number;
  apres: number;
  ecart: number;
  doublons: Doublon[];
  entreesCorrigees: EntreeRegistre[];
};

export const REGLE_CALCUL =
  "Nombre d'œuvres exposées = nombre de lignes du registre des collections.";

export const REGLE_CONTROLE =
  "Deux lignes désignent la même œuvre si leur titre (sans accents, majuscules, espaces ni ponctuation) et leur année sont identiques. La première ligne enregistrée est conservée.";

/** Titre comparable : sans accents, sans casse, sans espaces ni ponctuation. */
export function normaliserTitre(titre: string): string {
  return titre
    .normalize("NFD")
    .replaceAll(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9]/g, "");
}

export function cleOeuvre(entree: EntreeRegistre): string {
  return `${normaliserTitre(entree.titre)}|${entree.annee}`;
}

/** La règle affichée sur l'accueil : une ligne du registre = une œuvre. */
export function compterOeuvres(entrees: readonly EntreeRegistre[]): number {
  return entrees.length;
}

function parDateEnregistrement(a: EntreeRegistre, b: EntreeRegistre): number {
  return a.enregistreLe.localeCompare(b.enregistreLe);
}

export function detecterDoublons(entrees: readonly EntreeRegistre[]): Doublon[] {
  const groupes = new Map<string, EntreeRegistre[]>();
  for (const entree of entrees) {
    const cle = cleOeuvre(entree);
    groupes.set(cle, [...(groupes.get(cle) ?? []), entree]);
  }
  return [...groupes.entries()]
    .filter(([, groupe]) => groupe.length > 1)
    .map(([cle, groupe]) => {
      const [conservee, ...ecartees] = groupe.toSorted(parDateEnregistrement);
      return { cle, conservee, ecartees };
    });
}

/** Rejoue le contrôle : résultat affiché avant et après suppression des doublons. */
export function simulerCorrection(entrees: readonly EntreeRegistre[]): Correction {
  const doublons = detecterDoublons(entrees);
  const idsEcartes = new Set(doublons.flatMap((d) => d.ecartees.map((e) => e.id)));
  const entreesCorrigees = entrees.filter((e) => !idsEcartes.has(e.id));
  const avant = compterOeuvres(entrees);
  const apres = compterOeuvres(entreesCorrigees);
  return { avant, apres, ecart: avant - apres, doublons, entreesCorrigees };
}
