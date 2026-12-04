"use client";

import Link from "next/link";
import { useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { repondreSansIA } from "@/domain/copilote/sansIA";
import { OEUVRES, trouverOeuvre } from "@/domain/oeuvres";
import { SALLES } from "@/domain/salles";
import { useVisite } from "@/domain/VisiteProvider";
import { CLASSE_BOUTON } from "../Panneau";
import { Ecriture } from "./Ecriture";

export const QUESTIONS_JURY = [
  "Que montre cette œuvre ?",
  "Est-ce réel ou imaginé ?",
  "Qui a gagné le Mondial 2038 ?",
] as const;

const MAX = 500;

export type Demande = {
  question: string;
  salle: string | null;
  oeuvreId: string | null;
  alerte: boolean;
};
export type Reponse = { reponse: string; mode: "ia" | "sans-ia" };

async function envoyerAuServeur(demande: Demande): Promise<Reponse> {
  const r = await fetch("/api/copilote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(demande),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as Reponse;
}

type Echange = { question: string } & Reponse;

type Props = Readonly<{
  /** Sur l'accueil : choisir l'œuvre dans une liste (pendant la visite : l'œuvre regardée). */
  choixOeuvre?: boolean;
  envoyer?: (d: Demande) => Promise<Reponse>;
}>;

/** Copilote de visite : répond depuis la fiche de l'œuvre, avec ou sans IA, au clavier. */
export function Copilote({ choixOeuvre = false, envoyer = envoyerAuServeur }: Props) {
  const id = useId();
  const salleVisite = useVisite((s) => s.salle);
  const oeuvreVisite = useVisite((s) => s.oeuvreId);
  const alerte = useVisite((s) => s.alerte);
  const [oeuvreChoisie, setOeuvreChoisie] = useState<string>(OEUVRES[0].id);
  const [question, setQuestion] = useState("");
  const [echanges, setEchanges] = useState<Echange[]>([]);
  const [attente, setAttente] = useState(false);

  const oeuvreId = choixOeuvre ? oeuvreChoisie : oeuvreVisite;
  const oeuvre = trouverOeuvre(oeuvreId);
  const salle = oeuvre?.salle ?? salleVisite;

  async function demander(texte: string) {
    const q = texte.trim().slice(0, MAX);
    if (!q || attente) return;
    setAttente(true);
    let r: Reponse;
    try {
      r = await envoyer({ question: q, salle, oeuvreId, alerte });
    } catch {
      // Serveur injoignable : le musée reste utilisable, réponse tirée de la fiche dans le navigateur.
      r = { reponse: repondreSansIA(q, { salle, oeuvre, alerte }).reponse, mode: "sans-ia" };
    }
    setEchanges((e) => [...e, { question: q, ...r }]);
    setQuestion("");
    setAttente(false);
  }

  function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void demander(question);
  }

  /** Entrée envoie, Maj+Entrée va à la ligne (comme une messagerie). */
  function toucheQuestion(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    void demander(question);
  }

  return (
    <div className="flex flex-col gap-4">
      {choixOeuvre ? (
        <label className="flex flex-col gap-1">
          <span className="text-sm text-texte-doux">Œuvre</span>
          <span className="relative">
            <select
              value={oeuvreChoisie}
              onChange={(e) => setOeuvreChoisie(e.target.value)}
              className="w-full cursor-pointer appearance-none rounded-md border border-bordure bg-fond p-2 pr-9 hover:border-texte-doux"
            >
              {SALLES.map((salle) => (
                <optgroup key={salle.id} label={`Salle ${salle.nom}`}>
                  {OEUVRES.filter((o) => o.salle === salle.id).map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.annee} · {o.titre}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <svg
              viewBox="0 0 20 20"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-texte-doux"
            >
              <path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" fill="none" strokeWidth={2} />
            </svg>
          </span>
        </label>
      ) : (
        <p className="text-sm text-texte-doux">
          {oeuvre
            ? `Œuvre regardée : ${oeuvre.titre} (${oeuvre.annee})`
            : "Aucune œuvre ouverte : cliquez sur un tableau (ou touchez-le sur mobile) pour lire sa fiche."}
        </p>
      )}

      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm text-texte-doux">Questions à essayer</legend>
        {QUESTIONS_JURY.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void demander(q)}
            disabled={attente}
            className={CLASSE_BOUTON}
          >
            {q}
          </button>
        ))}
      </fieldset>

      <form onSubmit={soumettre} className="flex flex-col gap-2">
        <label htmlFor={`${id}-q`}>Votre question</label>
        <textarea
          id={`${id}-q`}
          value={question}
          maxLength={MAX}
          rows={2}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={toucheQuestion}
          aria-describedby={`${id}-compteur`}
          className="rounded-md border border-bordure bg-fond p-2"
        />
        <div className="flex items-center justify-between gap-2">
          <span id={`${id}-compteur`} className="text-sm text-texte-doux">
            {question.length} / {MAX} caractères · Entrée pour envoyer
          </span>
          <button type="submit" disabled={attente || !question.trim()} className={CLASSE_BOUTON}>
            Demander
          </button>
        </div>
      </form>

      <div aria-live="polite" className="flex flex-col gap-3">
        {attente && <p className="text-texte-doux">Le copilote cherche dans la fiche…</p>}
        {echanges.length > 0 && (
          <button
            type="button"
            onClick={() => setEchanges([])}
            disabled={attente}
            className={`${CLASSE_BOUTON} text-sm`}
          >
            Effacer la conversation
          </button>
        )}
        {echanges.length > 0 && (
          <ol className="flex flex-col gap-3">
            {echanges.map((e, i) => (
              <li
                key={`${i}-${e.question}`}
                className="rounded-lg border border-bordure bg-fond p-3"
              >
                <p className="font-semibold">{e.question}</p>
                <p>
                  <Ecriture texte={e.reponse} />
                </p>
                <p className="text-xs text-texte-doux">
                  {e.mode === "ia"
                    ? "Réponse IA (gpt-oss-20b), à partir de la fiche"
                    : "Réponse sans IA, tirée de la fiche"}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>

      <p className="text-sm text-texte-doux">
        Le copilote peut se tromper : vérifiez la source de la fiche.{" "}
        <Link href="/copilote" className="underline">
          Comment marche notre copilote ?
        </Link>
      </p>
    </div>
  );
}
