import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DELAI_MOT_MS, Ecriture } from "./Ecriture";

const TEXTE = "C'est réel : une avancée de 2012.";

/** Laisse passer n mots (chaque mot programme le suivant après le rendu). */
function ecrire(n: number) {
  for (let i = 0; i < n; i++) act(() => vi.advanceTimersByTime(DELAI_MOT_MS));
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Ecriture", () => {
  it("écrit la réponse mot après mot, puis s'arrête", () => {
    const { container } = render(<Ecriture texte={TEXTE} />);
    const zone = container.firstElementChild!;
    expect(zone).toHaveAttribute("aria-busy", "true");
    expect(zone.textContent).toBe("▍");
    ecrire(2);
    expect(zone.textContent).toBe("C'est réel▍");
    ecrire(10);
    expect(zone.textContent).toBe(TEXTE);
    expect(zone).toHaveAttribute("aria-busy", "false");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("affiche tout d'un coup quand le système demande moins d'animations", () => {
    vi.stubGlobal("matchMedia", (requete: string) => ({
      matches: requete === "(prefers-reduced-motion: reduce)",
    }));
    render(<Ecriture texte={TEXTE} />);
    expect(screen.getByText(TEXTE)).toHaveAttribute("aria-busy", "false");
    expect(vi.getTimerCount()).toBe(0);
  });
});
