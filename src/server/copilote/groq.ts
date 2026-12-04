import type { Message } from "@/domain/copilote/consigne";

/** Fournisseur d'IA isolé ici : changer de fournisseur ne touche que ce fichier. */
export const MODELE = "openai/gpt-oss-20b";
export const URL_GROQ = "https://api.groq.com/openai/v1/chat/completions";
export const DELAI_MS = 8000;

export class ErreurIA extends Error {
  constructor(
    message: string,
    readonly statut?: number,
  ) {
    super(message);
    this.name = "ErreurIA";
  }
}

/** Appelle openai/gpt-oss-20b chez Groq (API compatible OpenAI). Lève ErreurIA en cas d'échec. */
export async function appelerGroq(
  messages: Message[],
  cle: string,
  { fetch: chercher = fetch, delaiMs = DELAI_MS }: { fetch?: typeof fetch; delaiMs?: number } = {},
): Promise<string> {
  let reponse: Response;
  try {
    reponse = await chercher(URL_GROQ, {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODELE,
        messages,
        temperature: 0.3,
        max_completion_tokens: 300,
        reasoning_effort: "low",
        include_reasoning: false,
      }),
      signal: AbortSignal.timeout(delaiMs),
    });
  } catch {
    throw new ErreurIA("IA injoignable ou trop lente");
  }
  if (!reponse.ok) throw new ErreurIA(`IA en erreur (HTTP ${reponse.status})`, reponse.status);
  const corps = (await reponse.json().catch(() => null)) as {
    choices?: { message?: { content?: unknown } }[];
  } | null;
  const texte = corps?.choices?.[0]?.message?.content;
  if (typeof texte !== "string" || !texte.trim()) throw new ErreurIA("Réponse IA vide");
  return texte.trim();
}
