import { render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ETAT_INITIAL } from "./store";
import { useVisite, useVisiteApi, VisiteProvider } from "./VisiteProvider";

function Cartel() {
  const oeuvreId = useVisite((s) => s.oeuvreId);
  const fermerOeuvre = useVisite((s) => s.fermerOeuvre);
  return (
    <div>
      <p>Œuvre : {oeuvreId ?? "aucune"}</p>
      <button type="button" onClick={fermerOeuvre}>
        Fermer
      </button>
    </div>
  );
}

function Scene() {
  const api = useVisiteApi();
  return (
    <button type="button" onClick={() => api.getState().ouvrirOeuvre("crispr")}>
      Touche E
    </button>
  );
}

describe("VisiteProvider", () => {
  it("partage la même visite entre la scène et le cartel", async () => {
    const user = userEvent.setup();
    render(
      <VisiteProvider>
        <Scene />
        <Cartel />
      </VisiteProvider>,
    );
    expect(screen.getByText("Œuvre : aucune")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Touche E" }));
    expect(screen.getByText("Œuvre : crispr")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Fermer" }));
    expect(screen.getByText("Œuvre : aucune")).toBeInTheDocument();
  });

  it("peut démarrer d'un état donné", () => {
    render(
      <VisiteProvider etatInitial={{ ...ETAT_INITIAL, oeuvreId: "arnm" }}>
        <Cartel />
      </VisiteProvider>,
    );
    expect(screen.getByText("Œuvre : arnm")).toBeInTheDocument();
  });

  it("garde le même store quand le Provider se ré-affiche", () => {
    const { result, rerender } = renderHook(() => useVisiteApi(), { wrapper: VisiteProvider });
    const premier = result.current;
    rerender();
    expect(result.current).toBe(premier);
  });

  it("explique l'erreur si on l'utilise hors du Provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useVisite((s) => s.salle))).toThrow(
      "useVisite et useVisiteApi doivent être utilisés dans <VisiteProvider>.",
    );
  });
});
