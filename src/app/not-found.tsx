import Link from "next/link";
import { CLASSE_SIGNALETIQUE } from "@/ui/Panneau";

/** Page introuvable : on reste dans le musée et on propose de revenir à l'entrée. */
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-8 sm:px-6 sm:py-12">
      <p className={CLASSE_SIGNALETIQUE}>Héritage 2046 · Erreur 404</p>
      <h1 className="text-4xl font-semibold tracking-tight">Cette salle n’existe pas</h1>
      <p className="text-texte-doux">
        Ce souvenir s’est effacé, ou il n’a jamais été exposé. Les trois salles du musée vous
        attendent à l’entrée.
      </p>
      <Link
        href="/"
        className="w-full rounded-md bg-texte px-6 py-3 text-center font-semibold text-fond hover:bg-white sm:w-auto sm:self-start"
      >
        Retour à l’entrée
      </Link>
    </main>
  );
}
