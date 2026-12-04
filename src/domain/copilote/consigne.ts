import { infoSalle } from "../salles";
import type { Contexte } from "./sansIA";
import { nature } from "./sansIA";

export type Message = { role: "system" | "user"; content: string };

/** Consigne du copilote : guide de visite ciblé, jamais un chatbot généraliste. */
export const CONSIGNE = [
  "Tu es le copilote du musée Héritage 2046, un guide de visite.",
  "Réponds en français, en 3 phrases au plus, uniquement à partir de la FICHE fournie.",
  "Dis toujours si l'œuvre est réelle, en cours (2026) ou imaginée (fiction) quand c'est utile.",
  "Si la réponse n'est pas dans la fiche, réponds exactement : « Je ne sais pas : ce n'est pas dans les fiches du musée. »",
  "N'invente jamais de fait, de date, de nom ni de résultat sportif.",
].join("\n");

/** Les seules données envoyées à l'IA : la fiche regardée (ou la salle), l'état de la vitrine, la question. */
export function construireMessages(question: string, ctx: Contexte): Message[] {
  const lignes: string[] = [];
  if (ctx.oeuvre) {
    const o = ctx.oeuvre;
    lignes.push(
      `Titre : ${o.titre}`,
      `Année : ${o.annee}`,
      `Nature : ${nature(o)}`,
      `Résumé : ${o.resume}`,
      `Importance : ${o.importance}`,
      `Et en 2026 : ${o.action2026}`,
      `Source : ${o.source ?? "aucune (fiction)"}`,
    );
  } else if (ctx.salle) {
    const s = infoSalle(ctx.salle);
    lignes.push(
      `Aucune œuvre regardée. Salle : ${s.nom} (${s.debut}-${s.fin})${s.fiction ? ", fiction" : ""}.`,
    );
  } else {
    lignes.push("Aucune œuvre regardée : le visiteur est dans l'entrée ou un couloir.");
  }
  lignes.push(`Vitrine de la base lunaire : ${ctx.alerte ? "en alerte (Veilleuse)" : "normale"}.`);
  return [
    { role: "system", content: CONSIGNE },
    { role: "user", content: `FICHE\n${lignes.join("\n")}\n\nQUESTION\n${question}` },
  ];
}
