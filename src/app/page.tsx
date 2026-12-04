import Link from "next/link";
import { REGISTRE } from "@/domain/registre/donnees";
import { SALLES } from "@/domain/salles";
import type { Salle } from "@/domain/types";
import { CLASSE_SIGNALETIQUE, Panneau } from "@/ui/Panneau";
import { Copilote } from "@/ui/copilote/Copilote";
import { ControleRegistre } from "@/ui/registre/ControleRegistre";
import { VisiteProvider } from "@/domain/VisiteProvider";

/** Classes écrites en entier pour que Tailwind les détecte (couleurs de palette.ts). */
const PORTES: Record<Salle, { bordure: string; texte: string; description: string }> = {
  realise: {
    bordure: "border-t-realise",
    texte: "text-realise",
    description: "Ce que l'Humanité a déjà accompli.",
  },
  encours: {
    bordure: "border-t-encours",
    texte: "text-encours",
    description: "Ce qui se construit sous nos yeux.",
  },
  imagine: {
    bordure: "border-t-imagine",
    texte: "text-imagine",
    description: "Ce que 2046 pourrait raconter.",
  },
};

export default function Home() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-4 py-10 sm:gap-12 sm:px-6 sm:py-16">
        <header className="flex flex-col gap-5">
          <p className={CLASSE_SIGNALETIQUE}>
            Musée des réussites de l&apos;Humanité · 2006 – 2046
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Héritage 2046</h1>
          <p className="max-w-2xl text-lg text-texte-doux">
            Nous revenons de 2046 et nos souvenirs s&apos;effacent. Traversez trois salles, du passé
            au futur, et retrouvez ce que l&apos;Humanité a réussi avant qu&apos;il ne disparaisse.
          </p>
          <Link
            href="/visite"
            className="w-full rounded-md bg-texte px-6 py-3 text-center font-semibold text-fond hover:bg-white sm:w-auto sm:self-start"
          >
            Entrer dans le musée
          </Link>
        </header>

        <nav aria-label="Salles du musée">
          <ol className="grid gap-4 sm:grid-cols-3">
            {SALLES.map((salle, i) => {
              const porte = PORTES[salle.id];
              return (
                <li
                  key={salle.id}
                  className={`flex flex-col gap-2 rounded-xl border border-t-4 border-bordure bg-panneau p-5 ${porte.bordure}`}
                >
                  <span className={CLASSE_SIGNALETIQUE}>Salle {i + 1}</span>
                  <span className="text-2xl font-semibold">{salle.nom}</span>
                  <span className={`font-semibold ${porte.texte}`}>
                    {salle.debut === salle.fin ? salle.debut : `${salle.debut}-${salle.fin}`}
                  </span>
                  <span className="text-texte-doux">{porte.description}</span>
                  {salle.fiction && (
                    <span className={`text-sm font-semibold ${porte.texte}`}>Fiction assumée</span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <Panneau id="copilote" titre="Copilote de visite" surtitre="Guide IA responsable">
          <p className="text-texte-doux">
            Posez une question sur une œuvre : le copilote répond à partir de sa fiche, dit si
            c&apos;est réel, en cours ou imaginé, et reconnaît quand il ne sait pas. Il marche aussi
            sans IA.
          </p>
          <VisiteProvider>
            <Copilote choixOeuvre />
          </VisiteProvider>
        </Panneau>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ControleRegistre entrees={REGISTRE} />
          </div>
          <Panneau id="veilleuse-accueil" titre="La Veilleuse" surtitre="Salle Imaginé · 2040">
            <p className="text-texte-doux">
              La sentinelle qui veille sur la lumière et l&apos;humidité de nos vitrines.
            </p>
            <Link href="/sentinelle" className="font-semibold text-imagine underline">
              Voir la Veilleuse en direct
            </Link>
          </Panneau>
        </div>
      </main>
      {/* Hors de <main> : c'est le pied de page du site (repère « contentinfo »). */}
      <footer className="mx-auto flex w-full max-w-5xl flex-wrap gap-x-6 gap-y-2 border-t border-bordure px-4 py-6 text-sm text-texte-doux sm:px-6">
        <Link href="/copilote" className="underline hover:text-texte">
          Comment marche notre copilote ?
        </Link>
        <Link href="/credits" className="underline hover:text-texte">
          Crédits des images
        </Link>
        <a href="https://github.com/Funaki25/heritage-2046" className="underline hover:text-texte">
          Code source
        </a>
        <span>Nuit de l&apos;Info 2026 · équipe MM Restaurant</span>
      </footer>
    </>
  );
}
