"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useVisite } from "@/domain/VisiteProvider";
import { infoSalle } from "@/domain/salles";
import { ATTRIBUT_ENTRER, Cartel, SELECTEUR_ENTRER } from "@/ui/cartel/Cartel";
import { Copilote } from "@/ui/copilote/Copilote";
import { useEcranTactile } from "./ecranTactile";
import { Joystick } from "./Joystick";
import { creerManette } from "./manette";
import { IconeCopilote, IconeFermer } from "@/ui/copilote/IconeCopilote";

// ssr: false n'est permis que dans un composant client (doc officielle Next.js) :
// Three.js a besoin du navigateur (WebGL).
const Musee = dynamic(() => import("./Musee"), {
  ssr: false,
  loading: () => <p className="p-6 text-white">Chargement du musée…</p>,
});

/**
 * Écran de visite : la 3D en plein écran et le mode d'emploi tant qu'on n'est pas entré.
 * Souris capturée sur ordinateur, joystick et doigt sur écran tactile.
 */
export function VisiteClient() {
  const [dedans, setDedans] = useState(false);
  const tactile = useEcranTactile();
  const [manette] = useState(creerManette);
  const [copiloteOuvert, setCopiloteOuvert] = useState(false);
  const questionDemandee = useRef(false);
  const rendreFocus = useRef(false);
  const panneauCopilote = useRef<HTMLElement>(null);
  const salle = useVisite((s) => s.salle);
  const oeuvreOuverte = useVisite((s) => s.oeuvreId) !== null;

  // « Demander au copilote » depuis la fiche : le panneau s'ouvre, curseur dans la question.
  const ecrireQuestion = () =>
    document.querySelector<HTMLTextAreaElement>("#copilote-visite textarea")?.focus();
  useEffect(() => {
    if (copiloteOuvert && questionDemandee.current) {
      questionDemandee.current = false;
      ecrireQuestion();
    }
  }, [copiloteOuvert]);
  // Échap dans le panneau du copilote le replie et rend le focus au bouton rond
  // (écouteur sur le document : l'<aside> n'est pas un élément interactif).
  useEffect(() => {
    if (!copiloteOuvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !panneauCopilote.current?.contains(e.target as Node)) return;
      rendreFocus.current = true;
      setCopiloteOuvert(false);
    };
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, [copiloteOuvert]);
  const lieu = salle ? `Salle ${infoSalle(salle).nom}` : "Entrée ou couloir";

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <Musee
        declencheur={SELECTEUR_ENTRER}
        onEntrer={() => setDedans(true)}
        onSortir={() => setDedans(false)}
        tactile={tactile}
        manette={manette}
      />
      <output className="absolute bottom-3 left-3 rounded bg-black/70 px-3 py-1 text-white">
        {lieu}
      </output>
      {dedans && tactile && (
        <>
          {/* Fiche ou copilote ouverts : le pouce sert à lire et écrire, pas à marcher. */}
          {!oeuvreOuverte && !copiloteOuvert && <Joystick manette={manette} />}
          <button
            type="button"
            onClick={() => setDedans(false)}
            className="absolute top-3 left-3 z-10 rounded-full bg-black/70 px-3 py-1.5 text-sm font-semibold text-white"
          >
            Mode d&apos;emploi
          </button>
        </>
      )}
      {dedans && !tactile && (
        <div
          data-testid="viseur"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="size-2 rounded-full bg-white/90 ring-2 ring-black/60" />
        </div>
      )}
      <Cartel
        onCopilote={() => {
          if (copiloteOuvert) {
            ecrireQuestion();
          } else {
            questionDemandee.current = true;
            setCopiloteOuvert(true);
          }
        }}
      />
      {copiloteOuvert ? (
        <aside
          aria-label="Copilote"
          ref={panneauCopilote}
          className="absolute inset-x-3 bottom-3 z-30 flex max-h-[45dvh] flex-col gap-3 overflow-y-auto overscroll-contain rounded-xl border border-bordure bg-panneau/95 p-4 text-texte sm:top-3 sm:right-3 sm:bottom-auto sm:left-auto sm:max-h-[calc(100dvh-1.5rem)] sm:w-[min(24rem,calc(100vw-1.5rem))]"
        >
          <header className="flex items-center gap-3">
            <IconeCopilote className="size-9 text-imagine" />
            <h2 className="flex-1 text-lg font-semibold">Copilote de visite</h2>
            <button
              type="button"
              aria-expanded="true"
              aria-controls="copilote-visite"
              aria-label="Replier le copilote"
              title="Replier le copilote"
              onClick={() => setCopiloteOuvert(false)}
              className="rounded-full p-1.5 hover:bg-fond"
            >
              <IconeFermer className="size-5" />
            </button>
          </header>
          <div id="copilote-visite">
            <Copilote />
          </div>
        </aside>
      ) : (
        <button
          ref={(bouton) => {
            if (bouton && rendreFocus.current) {
              rendreFocus.current = false;
              bouton.focus();
            }
          }}
          type="button"
          aria-expanded="false"
          aria-controls="copilote-visite"
          aria-label="Ouvrir le copilote"
          title="Ouvrir le copilote"
          onClick={() => setCopiloteOuvert(true)}
          className="absolute right-4 bottom-4 z-10 grid size-[4.5rem] place-items-center rounded-full border-4 border-fond bg-imagine text-fond shadow-[0_0_24px_rgba(79,216,255,0.6)] ring-2 ring-imagine transition hover:scale-105"
        >
          <IconeCopilote className="size-12" />
        </button>
      )}
      {!dedans && !oeuvreOuverte && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70 p-6">
          <section
            aria-labelledby="comment-visiter"
            className="flex max-w-md flex-col gap-3 rounded-lg bg-neutral-900 p-6 text-white"
          >
            <h1 id="comment-visiter" className="text-2xl font-semibold">
              Comment visiter
            </h1>
            {tactile ? (
              <ul className="list-disc pl-5">
                <li>
                  Le joystick en bas à gauche fait marcher : poussez plus loin pour aller plus vite.
                </li>
                <li>Glissez le doigt sur la scène pour regarder autour de vous.</li>
                <li>Touchez un tableau pour lire sa fiche et interroger le copilote.</li>
              </ul>
            ) : (
              <ul className="list-disc pl-5">
                <li>Cliquez sur « Entrer dans le musée », puis bougez la souris pour regarder.</li>
                <li>Z Q S D (W A S D en QWERTY) ou les flèches pour marcher.</li>
                <li>
                  Visez un tableau et cliquez (ou E) pour lire sa fiche et interroger le copilote.
                </li>
                <li>Échap pour libérer la souris.</li>
              </ul>
            )}
            <button
              type="button"
              // Sur écran tactile, pas de capture de souris : on entre directement.
              onClick={tactile ? () => setDedans(true) : undefined}
              {...{ [ATTRIBUT_ENTRER]: "" }}
              className="rounded bg-white px-4 py-2 font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Entrer dans le musée
            </button>
            <Link href="/" className="underline">
              Retour à l&apos;accueil
            </Link>
          </section>
        </div>
      )}
    </div>
  );
}
