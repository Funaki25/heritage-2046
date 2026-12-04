"use client";

import { useEffect, useMemo, useState } from "react";

/** Délai entre deux mots : environ 25 mots par seconde, une réponse de 3 phrases en 2 s. */
export const DELAI_MOT_MS = 40;

function mouvementReduit(): boolean {
  return (
    typeof globalThis.matchMedia === "function" &&
    globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Texte qui s'écrit mot après mot, comme une réponse qu'on rédige.
 * - `aria-busy` tant que l'écriture dure : le lecteur d'écran annonce la réponse entière
 *   une seule fois, à la fin, au lieu de chaque mot.
 * - Mouvement réduit demandé par le système : texte affiché d'un coup.
 * - Un seul minuteur à la fois, plus aucun une fois le texte écrit (GreenSkill).
 */
export function Ecriture({ texte }: Readonly<{ texte: string }>) {
  const mots = useMemo(() => texte.split(" "), [texte]);
  const [visibles, setVisibles] = useState(() => (mouvementReduit() ? mots.length : 0));
  const enCours = visibles < mots.length;

  useEffect(() => {
    if (!enCours) return;
    const id = setTimeout(() => setVisibles((n) => n + 1), DELAI_MOT_MS);
    return () => clearTimeout(id);
  }, [enCours, visibles]);

  return (
    <span aria-busy={enCours}>
      {mots.slice(0, visibles).join(" ")}
      {enCours && (
        <span aria-hidden="true" className="ml-0.5 inline-block animate-pulse">
          ▍
        </span>
      )}
    </span>
  );
}
