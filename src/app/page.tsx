import Link from "next/link";
import { REGISTRE } from "@/domain/registre/donnees";
import { SALLES } from "@/domain/salles";
import { ControleRegistre } from "@/ui/registre/ControleRegistre";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <h1 className="text-3xl font-semibold">Héritage 2046</h1>
      <p className="text-lg">
        Le musée des réussites de l&apos;Humanité, de 2006 à 2046. Nos souvenirs du futur
        s&apos;effacent : visitez-les avant qu&apos;ils disparaissent.
      </p>
      <Link
        href="/visite"
        className="self-start rounded bg-black px-4 py-2 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Entrer dans le musée 3D
      </Link>
      <nav aria-label="Salles du musée">
        <ol className="flex flex-col gap-2">
          {SALLES.map((salle) => (
            <li key={salle.id}>
              <span className="font-medium">{salle.nom}</span>{" "}
              <span>
                ({salle.debut === salle.fin ? salle.debut : `${salle.debut}-${salle.fin}`})
              </span>
              {salle.fiction && <span> : fiction assumée</span>}
            </li>
          ))}
        </ol>
      </nav>
      <ControleRegistre entrees={REGISTRE} />
      <p>
        <Link href="/sentinelle" className="underline">
          La Veilleuse : la sentinelle qui protège nos vitrines
        </Link>
      </p>
    </main>
  );
}
