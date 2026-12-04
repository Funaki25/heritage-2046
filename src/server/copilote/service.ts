import { construireMessages, type Message } from "@/domain/copilote/consigne";
import { normaliser, repondreSansIA } from "@/domain/copilote/sansIA";
import { trouverOeuvre } from "@/domain/oeuvres";
import type { Salle } from "@/domain/types";
import { appelerGroq } from "./groq";

export const QUESTION_MAX = 500;
const SALLES = new Set<Salle>(["realise", "encours", "imagine"]);

export type Entree = {
  question: string;
  salle: Salle | null;
  oeuvreId: string | null;
  alerte: boolean;
};
export type Sortie = { reponse: string; mode: "ia" | "sans-ia" };

/** Vérifie le corps reçu par /api/copilote. Une œuvre ou une salle inconnue est ignorée. */
export function validerEntree(
  brut: unknown,
): { ok: true; entree: Entree } | { ok: false; erreur: string } {
  if (typeof brut !== "object" || brut === null)
    return { ok: false, erreur: "Corps JSON attendu." };
  const b = brut as Record<string, unknown>;
  const question = typeof b.question === "string" ? b.question.trim() : "";
  if (!question) return { ok: false, erreur: "La question est vide." };
  if (question.length > QUESTION_MAX) {
    return { ok: false, erreur: `La question dépasse ${QUESTION_MAX} caractères.` };
  }
  const oeuvreId = typeof b.oeuvreId === "string" && trouverOeuvre(b.oeuvreId) ? b.oeuvreId : null;
  const salle = SALLES.has(b.salle as Salle) ? (b.salle as Salle) : null;
  return { ok: true, entree: { question, salle, oeuvreId, alerte: b.alerte === true } };
}

type Options = {
  /** Lue à chaque appel : la clé reste côté serveur et peut être ajoutée sans redéployer le code. */
  cle: () => string | undefined;
  appeler?: (messages: Message[], cle: string) => Promise<string>;
  maintenant?: () => number;
  /** Appels IA permis par visiteur et par fenêtre (au-delà : réponse sans IA). */
  limite?: number;
  fenetreMs?: number;
  dureeCacheMs?: number;
  tailleCache?: number;
};

/** Le copilote côté serveur : cache par question et œuvre, limite d'appels, repli sans IA. */
export function creerCopilote({
  cle,
  appeler = (m, k) => appelerGroq(m, k),
  maintenant = Date.now,
  limite = 10,
  fenetreMs = 60_000,
  dureeCacheMs = 60 * 60_000,
  tailleCache = 200,
}: Options) {
  const cache = new Map<string, { sortie: Sortie; expire: number }>();
  const appels = new Map<string, number[]>();

  const autorise = (visiteur: string) => {
    const t = maintenant();
    const recents = (appels.get(visiteur) ?? []).filter((a) => t - a < fenetreMs);
    if (recents.length >= limite) {
      appels.set(visiteur, recents);
      return false;
    }
    appels.set(visiteur, [...recents, t]);
    return true;
  };

  return {
    async repondre(entree: Entree, visiteur: string): Promise<Sortie> {
      const oeuvre = trouverOeuvre(entree.oeuvreId);
      const ctx = { salle: entree.salle, oeuvre, alerte: entree.alerte };
      const sansIA = (): Sortie => ({
        reponse: repondreSansIA(entree.question, ctx).reponse,
        mode: "sans-ia",
      });

      const cleCache = `${entree.oeuvreId ?? entree.salle ?? "-"}|${entree.alerte}|${normaliser(entree.question)}`;
      const enCache = cache.get(cleCache);
      if (enCache && enCache.expire > maintenant()) return enCache.sortie;

      const k = cle();
      if (!k || !autorise(visiteur)) return sansIA();
      try {
        const sortie: Sortie = {
          reponse: await appeler(construireMessages(entree.question, ctx), k),
          mode: "ia",
        };
        if (cache.size >= tailleCache) cache.delete(cache.keys().next().value!);
        cache.set(cleCache, { sortie, expire: maintenant() + dureeCacheMs });
        return sortie;
      } catch {
        return sansIA();
      }
    },
  };
}
