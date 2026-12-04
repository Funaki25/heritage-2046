"use client";

import Link from "next/link";
import { CLASSE_BOUTON, CLASSE_SIGNALETIQUE } from "@/ui/Panneau";

type Props = Readonly<{ error: unknown; retry: () => void }>;

/** La 3D a planté (WebGL absent, mémoire graphique pleine…) : on le dit et on garde le musée utilisable. */
export default function ErreurVisite({ retry }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <p className={CLASSE_SIGNALETIQUE}>Héritage 2046 · Visite 3D</p>
      <h1 className="text-4xl font-semibold tracking-tight">La visite 3D n’a pas pu s’ouvrir</h1>
      <p className="text-texte-doux">
        Votre navigateur ou votre carte graphique n’a pas réussi à afficher le musée en 3D. Vous
        pouvez réessayer, ou interroger le copilote sur chaque œuvre depuis l’accueil.
      </p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className={CLASSE_BOUTON}>
          Réessayer
        </button>
        <Link href="/" className={CLASSE_BOUTON}>
          Retour à l’accueil
        </Link>
      </div>
    </main>
  );
}
