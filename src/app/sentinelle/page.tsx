import type { Metadata } from "next";
import Link from "next/link";
import { VisiteProvider } from "@/domain/VisiteProvider";
import { Veilleuse } from "@/ui/sentinelle/Veilleuse";

export const metadata: Metadata = {
  title: "La Veilleuse : sentinelle des vitrines | Héritage 2046",
  description:
    "Jumeau numérique d'un capteur de 2040 qui protège les vitrines du musée : lumière et humidité en direct.",
};

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-12">
      <Link href="/" className="underline">
        ← Retour au musée
      </Link>
      <h1 className="text-3xl font-semibold">Sentinelle des vitrines</h1>
      <VisiteProvider>
        <Veilleuse />
      </VisiteProvider>
    </main>
  );
}
