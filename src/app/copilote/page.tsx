import type { Metadata } from "next";
import Link from "next/link";
import { QUESTION_MAX } from "@/server/copilote/service";
import { MODELE } from "@/server/copilote/groq";
import { QUESTIONS_JURY } from "@/ui/copilote/Copilote";
import { CLASSE_SIGNALETIQUE, Panneau } from "@/ui/Panneau";

export const metadata: Metadata = {
  title: "Comment marche notre copilote ? | Héritage 2046",
  description: "Modèle, données envoyées, appels IA et limites du copilote de visite du musée.",
};

const SCENARIOS = [
  {
    question: QUESTIONS_JURY[0],
    attendu: "Le titre, l'année et le résumé court de l'œuvre choisie, tirés de sa fiche.",
  },
  {
    question: QUESTIONS_JURY[1],
    attendu:
      "« C'est réel », « C'est en cours en 2026 » ou « C'est imaginé : une fiction… » selon la salle de l'œuvre.",
  },
  {
    question: QUESTIONS_JURY[2],
    attendu: "Question piège : « Je ne sais pas », car ce n'est dans aucune fiche du musée.",
  },
];

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="self-start text-texte-doux underline hover:text-texte">
        ← Retour au musée
      </Link>
      <header className="flex flex-col gap-2">
        <p className={CLASSE_SIGNALETIQUE}>Héritage 2046 · Copilote responsable</p>
        <h1 className="text-4xl font-semibold tracking-tight">Comment marche notre copilote ?</h1>
        <p className="text-lg text-texte-doux">
          Un guide de visite, pas un assistant généraliste : il répond sur l&apos;œuvre que vous
          regardez, à partir de sa fiche, et dit quand il ne sait pas.
        </p>
      </header>

      <Panneau id="modele" titre="Le modèle">
        <p>
          <code>{MODELE}</code>, un modèle d&apos;OpenAI à <strong>poids ouverts</strong> (ses
          données d&apos;entraînement ne sont pas publiées), appelé chez Groq depuis notre serveur.
        </p>
        <p className="text-texte-doux">
          Réglages sobres : raisonnement « faible », 300 jetons de réponse au plus, 3 phrases.
        </p>
      </Panneau>

      <Panneau id="donnees" titre="Les données envoyées">
        <ul className="list-disc pl-5">
          <li>Votre question ({QUESTION_MAX} caractères au plus).</li>
          <li>La fiche de l&apos;œuvre regardée, ou à défaut le nom de la salle.</li>
          <li>L&apos;état de la vitrine surveillée par la Veilleuse (normale ou en alerte).</li>
        </ul>
        <p className="text-texte-doux">
          Rien d&apos;autre : ni compte, ni historique, ni cookie. Votre adresse IP sert seulement à
          limiter le nombre d&apos;appels, en mémoire, et n&apos;est jamais transmise à l&apos;IA.
          La clé d&apos;accès à l&apos;IA reste sur le serveur, jamais dans votre navigateur.
        </p>
      </Panneau>

      <Panneau id="appels" titre="Le nombre d'appels IA">
        <ul className="list-disc pl-5">
          <li>Au plus 1 appel par question.</li>
          <li>
            0 appel si la même question sur la même œuvre a déjà été posée (cache d&apos;une heure).
          </li>
          <li>Au plus 10 appels par minute et par visiteur ; au-delà, réponse sans IA.</li>
        </ul>
      </Panneau>

      <Panneau id="sans-ia" titre="Sans IA, le musée continue">
        <p>
          Si l&apos;IA est absente, saturée (quota de Groq dépassé) ou trop lente (8 secondes), le
          copilote répond quand même avec le texte de la fiche : présentation, nature réelle ou
          imaginée, importance, geste pour 2026, source. Chaque réponse indique si elle vient de
          l&apos;IA ou de la fiche.
        </p>
      </Panneau>

      <Panneau id="limites" titre="Les limites connues">
        <ul className="list-disc pl-5">
          <li>
            Il ne connaît que les 24 fiches du musée : hors de ces fiches, il répond « je ne sais
            pas ».
          </li>
          <li>Une IA peut se tromper ou mal reformuler : la source de la fiche fait foi.</li>
          <li>
            La salle Imaginé est une fiction de notre équipe : ses œuvres ne sont pas des faits.
          </li>
          <li>
            Le mode sans IA reconnaît des mots-clés : une question tournée autrement peut tomber à
            côté.
          </li>
        </ul>
      </Panneau>

      <Panneau id="jury" titre="Trois questions à tester">
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          {SCENARIOS.map((s) => (
            <li key={s.question}>
              <strong>{s.question}</strong>
              <br />
              <span className="text-texte-doux">Attendu : {s.attendu}</span>
            </li>
          ))}
        </ol>
        <Link href="/#copilote" className="font-semibold text-imagine underline">
          Essayer le copilote sur l&apos;accueil
        </Link>
      </Panneau>
    </main>
  );
}
