"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { useVisite } from "@/domain/VisiteProvider";
import { infoSalle } from "@/domain/salles";
import { Copilote } from "@/ui/copilote/Copilote";

const ID_ENTRER = "entrer-musee";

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
  const salle = useVisite((s) => s.salle);
  const lieu = salle ? `Salle ${infoSalle(salle).nom}` : "Entrée ou couloir";

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <Musee
        declencheur={`#${ID_ENTRER}`}
        onEntrer={() => setDedans(true)}
        onSortir={() => setDedans(false)}
      />
      <output className="absolute bottom-3 left-3 rounded bg-black/70 px-3 py-1 text-white">
        {lieu}
      </output>
      <aside
        aria-label="Copilote"
        className="absolute top-3 right-3 z-10 flex max-h-[calc(100dvh-1.5rem)] w-[min(24rem,calc(100vw-1.5rem))] flex-col gap-3 overflow-y-auto rounded-xl border border-bordure bg-panneau/95 p-4 text-texte"
      >
        <button
          type="button"
          aria-expanded={copiloteOuvert}
          aria-controls="copilote-visite"
          onClick={() => setCopiloteOuvert((o) => !o)}
          className="self-end text-sm font-semibold underline"
        >
          {copiloteOuvert ? "Replier le copilote" : "Ouvrir le copilote"}
        </button>
        {copiloteOuvert && (
          <div id="copilote-visite">
            <Copilote />
          </div>
        )}
      </aside>
      {!dedans && (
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
              <li>Échap pour libérer la souris.</li>
            </ul>
            <button
              id={ID_ENTRER}
              type="button"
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
