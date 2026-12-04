import { creerCopilote, validerEntree } from "@/server/copilote/service";

// La clé reste côté serveur (variable d'environnement), jamais envoyée au navigateur.
const copilote = creerCopilote({ cle: () => process.env.COPILOTE_API_KEY });

/** Identifie grossièrement le visiteur pour la limite d'appels (première adresse transmise). */
function visiteur(requete: Request): string {
  return requete.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonyme";
}

/** POST /api/copilote : { question, salle, oeuvreId, alerte } → { reponse, mode }. */
export async function POST(requete: Request) {
  const corps: unknown = await requete.json().catch(() => null);
  const validation = validerEntree(corps);
  if (!validation.ok) return Response.json({ erreur: validation.erreur }, { status: 400 });
  return Response.json(await copilote.repondre(validation.entree, visiteur(requete)));
}
