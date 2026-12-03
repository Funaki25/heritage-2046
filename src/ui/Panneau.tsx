import type { ReactNode } from "react";

/** Style commun des panneaux du musée (accueil, registre, Veilleuse, futurs cartel et copilote). */
export const CLASSE_PANNEAU = "flex flex-col gap-4 rounded-xl border border-bordure bg-panneau p-6";

/** Titres façon signalétique de musée. */
export const CLASSE_SIGNALETIQUE =
  "text-xs font-semibold uppercase tracking-[0.2em] text-texte-doux";

/** Boutons secondaires communs. */
export const CLASSE_BOUTON =
  "self-start rounded-md border border-bordure px-3 py-1.5 text-texte hover:border-texte-doux";

type Props = Readonly<{
  id: string;
  titre: string;
  surtitre?: string;
  className?: string;
  children: ReactNode;
}>;

export function Panneau({ id, titre, surtitre, className = "", children }: Props) {
  return (
    <section aria-labelledby={id} className={`${CLASSE_PANNEAU} ${className}`.trim()}>
      <header className="flex flex-col gap-1">
        {surtitre && <p className={CLASSE_SIGNALETIQUE}>{surtitre}</p>}
        <h2 id={id} className="text-xl font-semibold">
          {titre}
        </h2>
      </header>
      {children}
    </section>
  );
}
