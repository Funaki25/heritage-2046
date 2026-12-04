import type { Metadata } from "next";
import Link from "next/link";
import { VisiteProvider } from "@/domain/VisiteProvider";
import { CLASSE_SIGNALETIQUE } from "@/ui/Panneau";
import { Veilleuse } from "@/ui/sentinelle/Veilleuse";

export const metadata: Metadata = {
  title: "La Veilleuse : sentinelle des vitrines | Héritage 2046",
  description:
    "Jumeau numérique d'un capteur de 2040 qui protège les vitrines du musée : lumière et humidité en direct.",
};

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="self-start text-texte-doux underline hover:text-texte">
        ← Retour au musée
      </Link>
      <header className="flex flex-col gap-2">
        <p className={CLASSE_SIGNALETIQUE}>Héritage 2046 · Ctrl+Alt+Lab</p>
        <h1 className="text-4xl font-semibold tracking-tight">Sentinelle des vitrines</h1>
      </header>
      <VisiteProvider>
        <Veilleuse />
      </VisiteProvider>
    </main>
  );
}
