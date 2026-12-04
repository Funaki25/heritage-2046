import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { ETAT_INITIAL } from "@/domain/store";
import { VisiteProvider } from "@/domain/VisiteProvider";
import type { MuseeProps } from "./Musee";
import { VisiteClient } from "./VisiteClient";

// WebGL n'existe pas dans jsdom : on remplace la 3D par un double qui expose ses rappels.
const rappels: { props?: MuseeProps } = {};
vi.mock("next/dynamic", () => ({
  default: () =>
    function MuseeDouble(props: MuseeProps) {
      rappels.props = props;
      return <div data-testid="musee-3d" />;
    },
}));

afterEach(() => vi.unstubAllGlobals());

describe("VisiteClient", () => {
  it("affiche le mode d'emploi et le bouton qui capture la souris", () => {
    render(
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>,
    );
    expect(screen.getByRole("heading", { name: "Comment visiter" })).toBeInTheDocument();
    const bouton = screen.getByRole("button", { name: "Entrer dans le musée" });
    expect(bouton.matches(rappels.props!.declencheur)).toBe(true);
    expect(screen.getByTestId("musee-3d")).toBeInTheDocument();
  });

  it("masque le mode d'emploi pendant la visite et le réaffiche avec Échap", () => {
    render(
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>,
    );
    act(() => rappels.props?.onEntrer?.());
    expect(screen.queryByRole("heading", { name: "Comment visiter" })).toBeNull();
    act(() => rappels.props?.onSortir?.());
    expect(screen.getByRole("heading", { name: "Comment visiter" })).toBeInTheDocument();
  });

  it("annonce où se trouve le visiteur", () => {
    const { unmount } = render(
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Entrée ou couloir");
    unmount();
    render(
      <VisiteProvider etatInitial={{ ...ETAT_INITIAL, salle: "imagine" }}>
        <VisiteClient />
      </VisiteProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Salle Imaginé");
  });

  it("ouvre et replie le copilote, à droite de la scène", () => {
    render(
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>,
    );
    const bouton = screen.getByRole("button", { name: "Ouvrir le copilote" });
    expect(bouton).toHaveAttribute("aria-expanded", "false");
    act(() => bouton.click());
    expect(screen.getByRole("button", { name: "Replier le copilote" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByLabelText("Votre question")).toBeInTheDocument();
    // Téléphone : panneau en bas d'écran ; ordinateur : colonne à droite.
    expect(screen.getByRole("complementary", { name: "Copilote" })).toHaveClass(
      "bottom-3",
      "max-h-[45dvh]",
      "sm:top-3",
    );
    // Échap ailleurs ne touche pas au panneau ; Échap dedans le replie et rend le focus au bouton rond.
    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.getByRole("complementary", { name: "Copilote" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByLabelText("Votre question"), { key: "Escape" });
    expect(screen.queryByRole("complementary", { name: "Copilote" })).toBeNull();
    expect(screen.getByRole("button", { name: "Ouvrir le copilote" })).toHaveFocus();
    act(() => screen.getByRole("button", { name: "Ouvrir le copilote" }).click());
    // Le bouton est une icône de bibliothécaire-robot, nommée pour les lecteurs d'écran.
    act(() => screen.getByRole("button", { name: "Replier le copilote" }).click());
    const icone = screen.getByRole("button", { name: "Ouvrir le copilote" });
    expect(icone.textContent).toBe("");
    expect(icone.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("montre un simple viseur pendant la visite, sans texte collé au pointeur", () => {
    render(
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>,
    );
    expect(screen.queryByTestId("viseur")).toBeNull();
    act(() => rappels.props?.onEntrer?.());
    expect(screen.getByTestId("viseur").textContent).toBe("");
  });

  it("affiche la fiche du tableau ouvert, sans le mode d'emploi, et passe la main au copilote", () => {
    const oeuvre = OEUVRES[3];
    render(
      <VisiteProvider etatInitial={{ ...ETAT_INITIAL, salle: oeuvre.salle, oeuvreId: oeuvre.id }}>
        <VisiteClient />
      </VisiteProvider>,
    );
    expect(screen.getByRole("dialog", { name: oeuvre.titre })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Comment visiter" })).toBeNull();
    act(() => screen.getByRole("button", { name: "Demander au copilote" }).click());
    expect(screen.getByLabelText("Votre question")).toHaveFocus();
    expect(
      screen.getByText(`Œuvre regardée : ${oeuvre.titre} (${oeuvre.annee})`),
    ).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Reprendre la visite" }).click());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("sur écran tactile, entre sans capture de souris et propose joystick et mode d'emploi", () => {
    vi.stubGlobal("matchMedia", (requete: string) => ({
      matches: requete === "(pointer: coarse)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    render(
      <VisiteProvider>
        <VisiteClient />
      </VisiteProvider>,
    );
    expect(rappels.props?.tactile).toBe(true);
    expect(screen.getByText(/Le joystick en bas à gauche fait marcher/)).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Entrer dans le musée" }).click());
    expect(screen.getByTestId("joystick")).toBeInTheDocument();
    expect(screen.queryByTestId("viseur")).toBeNull();
    act(() => screen.getByRole("button", { name: "Ouvrir le copilote" }).click());
    expect(screen.queryByTestId("joystick")).toBeNull();
    act(() => screen.getByRole("button", { name: "Replier le copilote" }).click());
    expect(screen.getByTestId("joystick")).toBeInTheDocument();
    act(() => screen.getByRole("button", { name: "Mode d'emploi" }).click());
    expect(screen.getByRole("heading", { name: "Comment visiter" })).toBeInTheDocument();
  });
});
