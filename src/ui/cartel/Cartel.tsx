"use client";

import { useEffect, useRef } from "react";
import { creditImage } from "@/domain/creditsImages";
import { trouverOeuvre } from "@/domain/oeuvres";
import { infoSalle } from "@/domain/salles";
import { useVisite, useVisiteApi } from "@/domain/VisiteProvider";
import { EPOQUES } from "../palette";
import { CLASSE_BOUTON, CLASSE_SIGNALETIQUE } from "../Panneau";

/** Attribut des boutons qui (re)capturent la souris pour marcher dans le musée. */
export const ATTRIBUT_ENTRER = "data-entrer-musee";
export const SELECTEUR_ENTRER = `[${ATTRIBUT_ENTRER}]`;

type Props = Readonly<{ onCopilote: () => void }>;

/**
 * Fiche de l'œuvre ouverte dans la visite (clic ou E sur un tableau), dans un <dialog> natif
 * non modal : la scène reste visible et le copilote reste utilisable. Échap la ferme.
 */
export function Cartel({ onCopilote }: Props) {
  const oeuvre = trouverOeuvre(useVisite((s) => s.oeuvreId));
  const api = useVisiteApi();
  const titre = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!oeuvre) return;
    titre.current?.focus();
    const echap = (e: KeyboardEvent) => {
      if (e.key === "Escape") api.getState().fermerOeuvre();
    };
    document.addEventListener("keydown", echap);
    return () => document.removeEventListener("keydown", echap);
  }, [oeuvre, api]);

  if (!oeuvre) return null;
  const salle = infoSalle(oeuvre.salle);
  const fermer = () => api.getState().fermerOeuvre();

  return (
    <dialog
      open
      aria-labelledby="cartel-titre"
      className="absolute top-3 right-auto bottom-auto left-3 z-20 m-0 flex max-h-[55dvh] w-[calc(100vw-1.5rem)] flex-col gap-3 overflow-y-auto overscroll-contain rounded-xl border-0 border-l-4 border-solid bg-panneau/95 p-4 text-texte sm:max-h-[calc(100dvh-1.5rem)] sm:w-[min(32rem,calc(100vw-1.5rem))] sm:p-5"
      style={{ borderLeftColor: EPOQUES[oeuvre.salle].accent }}
    >
      <p className={CLASSE_SIGNALETIQUE}>
        Salle {salle.nom} · {oeuvre.annee} · {oeuvre.statut}
      </p>
      <h2 id="cartel-titre" ref={titre} tabIndex={-1} className="text-2xl font-semibold">
        {oeuvre.titre}
      </h2>
      {salle.fiction && (
        <p className="font-semibold" style={{ color: EPOQUES.imagine.accent }}>
          Fiction : ce futur est imaginé par notre équipe, ce n&apos;est pas un fait.
        </p>
      )}
      <p>{oeuvre.resume}</p>
      <h3 className="font-semibold">Pourquoi c&apos;est important</h3>
      <p className="text-texte-doux">{oeuvre.importance}</p>
      <h3 className="font-semibold">Ce que vous pouvez faire en 2026</h3>
      <p className="text-texte-doux">{oeuvre.action2026}</p>
      {oeuvre.source && (
        <p className="text-sm">
          Source :{" "}
          <a href={oeuvre.source} target="_blank" rel="noopener noreferrer" className="underline">
            {new URL(oeuvre.source).hostname}
          </a>
        </p>
      )}
      <CreditDeLImage id={oeuvre.id} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onCopilote} className={CLASSE_BOUTON}>
          Demander au copilote
        </button>
        <button
          type="button"
          onClick={fermer}
          {...{ [ATTRIBUT_ENTRER]: "" }}
          className={CLASSE_BOUTON}
        >
          Reprendre la visite
        </button>
      </div>
    </dialog>
  );
}

/** Crédit de l'image exposée : auteur, licence et son lien, modifications, source (CC BY / BY-SA). */
function CreditDeLImage({ id }: Readonly<{ id: string }>) {
  const c = creditImage(id);
  if (!c) return null;
  return (
    <p className="text-xs text-texte-doux">
      Image : {c.credit} ·{" "}
      {c.lienLicence ? (
        <a href={c.lienLicence} target="_blank" rel="noopener noreferrer" className="underline">
          {c.licence}
        </a>
      ) : (
        c.licence
      )}
      {c.modifications && <> · {c.modifications}</>}
      {c.page && (
        <>
          {" · "}
          <a href={c.page} target="_blank" rel="noopener noreferrer" className="underline">
            Fichier original
          </a>
        </>
      )}
      {" · "}
      {/* Nouvel onglet : la visite 3D reste ouverte derrière. */}
      <a href="/credits" target="_blank" className="underline">
        Tous les crédits
      </a>
    </p>
  );
}
