import type { Metadata } from "next";
import Link from "next/link";
import { BILAN, CREDITS_IMAGES, type CreditImage } from "@/domain/creditsImages";
import { OEUVRES } from "@/domain/oeuvres";
import { SALLES } from "@/domain/salles";
import { CLASSE_SIGNALETIQUE } from "@/ui/Panneau";

export const metadata: Metadata = {
  title: "Crédits des images | Héritage 2046",
  description: "Auteur, licence et source de chaque image exposée dans le musée Héritage 2046.",
};

const PAR_ID = new Map(CREDITS_IMAGES.map((c) => [c.id, c]));

function Credit({ titre, credit }: Readonly<{ titre: string; credit: CreditImage }>) {
  return (
    <li className="flex flex-col gap-1 rounded-lg border border-bordure bg-panneau p-4">
      <h3 className="font-semibold">{titre}</h3>
      <p className="text-sm text-texte-doux">{credit.credit}</p>
      <p className="text-sm">
        {credit.lienLicence ? (
          <a href={credit.lienLicence} className="underline">
            {credit.licence}
          </a>
        ) : (
          credit.licence
        )}
        {credit.modifications && <> · {credit.modifications}</>}
      </p>
      {credit.page && (
        <a href={credit.page} className="text-sm text-texte-doux underline">
          Fichier original
        </a>
      )}
    </li>
  );
}

/** Une ligne par image : qui l'a faite, sous quelle licence, et ce que nous avons modifié. */
export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="self-start text-texte-doux underline hover:text-texte">
        ← Retour au musée
      </Link>
      <header className="flex flex-col gap-2">
        <p className={CLASSE_SIGNALETIQUE}>Héritage 2046 · Images et licences</p>
        <h1 className="text-4xl font-semibold tracking-tight">Crédits des images</h1>
        <p className="text-texte-doux">
          Chaque image vient de Wikimedia Commons, du domaine public, ou a été générée par IA pour
          la salle Imaginé. Aucune image de banque d&apos;images payante.
        </p>
        <p>
          {BILAN.wikimedia} images de Wikimedia Commons, dont {BILAN.attribution} sous licence CC BY
          ou CC BY-SA, et {BILAN.ia} illustrations générées par IA.
        </p>
      </header>
      {SALLES.map((salle) => (
        <section
          key={salle.id}
          aria-labelledby={`credits-${salle.id}`}
          className="flex flex-col gap-3"
        >
          <h2 id={`credits-${salle.id}`} className="text-2xl font-semibold">
            Salle {salle.nom}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {OEUVRES.filter((o) => o.salle === salle.id).map((o) => {
              const credit = PAR_ID.get(o.id);
              return (
                credit && <Credit key={o.id} titre={`${o.titre} (${o.annee})`} credit={credit} />
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}
