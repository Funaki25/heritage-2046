import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useVisite, VisiteProvider } from "@/domain/VisiteProvider";
import { Veilleuse } from "./Veilleuse";

function TemoinAlerte() {
  const alerte = useVisite((s) => s.alerte);
  return <p>Alerte partagée : {alerte ? "oui" : "non"}</p>;
}

function afficher() {
  return render(
    <VisiteProvider>
      <Veilleuse graine={42} />
      <TemoinAlerte />
    </VisiteProvider>,
  );
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("Veilleuse", () => {
  it("présente l'objet : nom, mesures, lieu et utilité", () => {
    afficher();
    expect(screen.getByRole("heading", { name: /La Veilleuse/ })).toBeInTheDocument();
    expect(screen.getByText(/mesure la lumière et l'humidité/)).toBeInTheDocument();
  });

  it("affiche lumière et humidité sur des jauges accessibles", () => {
    afficher();
    expect(screen.getByRole("meter", { name: /Lumière/ })).toHaveAttribute("max", "250");
    expect(screen.getByRole("meter", { name: /Humidité/ })).toHaveAttribute("max", "100");
  });

  it("se met à jour toute seule chaque seconde", () => {
    afficher();
    const jauge = screen.getByRole("meter", { name: /Lumière/ });
    const avant = jauge.getAttribute("value");
    act(() => vi.advanceTimersByTime(5000));
    expect(jauge.getAttribute("value")).not.toBe(avant);
    expect(screen.getByText("Mesures en direct depuis 5 s")).toBeInTheDocument();
  });

  it("réagit immédiatement au bouton « Simuler un dépassement »", () => {
    afficher();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Alerte partagée : non")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Simuler un dépassement" }));

    expect(screen.getByRole("alert")).toHaveTextContent(/Lumière trop forte/);
    expect(screen.getByRole("img", { name: /vitrine assombrie/i })).toBeInTheDocument();
    expect(screen.getByText("Alerte partagée : oui")).toBeInTheDocument();
  });

  it("revient à la normale quand la vitrine est de nouveau protégée", () => {
    afficher();
    fireEvent.click(screen.getByRole("button", { name: "Simuler un dépassement" }));
    act(() => vi.advanceTimersByTime(40_000));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByRole("img", { name: /vitrine protégée/i })).toBeInTheDocument();
    expect(screen.getByText("Alerte partagée : non")).toBeInTheDocument();
  });

  it("tire sa propre graine quand aucune n'est imposée", () => {
    render(
      <VisiteProvider>
        <Veilleuse />
      </VisiteProvider>,
    );
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("Mesures en direct depuis 3 s")).toBeInTheDocument();
  });

  it("arrête ses mesures quand on quitte la page (pas de minuteur qui fuit)", () => {
    const { unmount } = afficher();
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("se met en pause quand l'onglet est caché, puis reprend (GreenSkill)", () => {
    const changerVisibilite = (etat: "hidden" | "visible") => {
      Object.defineProperty(document, "visibilityState", { value: etat, configurable: true });
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
    };
    afficher();
    changerVisibilite("hidden");
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText("Mesures en direct depuis 0 s")).toBeInTheDocument();
    changerVisibilite("visible");
    expect(vi.getTimerCount()).toBe(1);
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByText("Mesures en direct depuis 3 s")).toBeInTheDocument();
  });
});
