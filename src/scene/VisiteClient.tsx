"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useVisite } from "@/domain/VisiteProvider";
import { infoSalle } from "@/domain/salles";
import { ATTRIBUT_ENTRER, Cartel, SELECTEUR_ENTRER } from "@/ui/cartel/Cartel";
import { Copilote } from "@/ui/copilote/Copilote";
import { IconeCopilote, IconeFermer } from "@/ui/copilote/IconeCopilote";

// ssr: false n'est permis que dans un composant client (doc officielle Next.js) :
// Three.js a besoin du navigateur (WebGL).
const Musee = dynamic(() => import("./Musee"), {
  ssr: false,
  loading: () => <p className="p-6 text-white">Chargement du musée…</p>,
});

/** Écran de visite : la 3D en plein écran et le mode d'emploi tant que la souris n'est pas capturée. */
export function VisiteClient() {
  const [dedans, setDedans] = useState(false);
  const [copiloteOuvert, setCopiloteOuvert] = useState(false);
  const questionDemandee = useRef(false);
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
  const lieu = salle ? `Salle ${infoSalle(salle).nom}` : "Entrée ou couloir";

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <Musee
        declencheur={SELECTEUR_ENTRER}
        onEntrer={() => setDedans(true)}
        onSortir={() => setDedans(false)}
      />
      <output className="absolute bottom-3 left-3 rounded bg-black/70 px-3 py-1 text-white">
        {lieu}
      </output>
      {dedans && (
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
          className="absolute top-3 right-3 z-10 flex max-h-[calc(100dvh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] flex-col gap-3 overflow-y-auto rounded-xl border border-bordure bg-panneau/95 p-4 text-texte"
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
            <ul className="list-disc pl-5">
              <li>Cliquez sur « Entrer dans le musée », puis bougez la souris pour regarder.</li>
              <li>Z Q S D (W A S D en QWERTY) ou les flèches pour marcher.</li>
              <li>
                Visez un tableau et cliquez (ou E) pour lire sa fiche et interroger le copilote.
              </li>
              <li>Échap pour libérer la souris.</li>
            </ul>
            <button
              type="button"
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
