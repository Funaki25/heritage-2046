import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { ETAT_INITIAL } from "@/domain/store";
import { useVisite, VisiteProvider } from "@/domain/VisiteProvider";
import { Cartel, SELECTEUR_ENTRER } from "./Cartel";

function Temoin() {
  return <p>Œuvre ouverte : {useVisite((s) => s.oeuvreId) ?? "aucune"}</p>;
}

function monter(oeuvreId: string | null, onCopilote = vi.fn()) {
  render(
    <VisiteProvider etatInitial={{ ...ETAT_INITIAL, oeuvreId }}>
      <Cartel onCopilote={onCopilote} />
      <Temoin />
    </VisiteProvider>,
  );
  return onCopilote;
}

const reelle = OEUVRES.find((o) => o.salle === "realise" && o.source)!;
const imaginee = OEUVRES.find((o) => o.salle === "imagine")!;

describe("Cartel", () => {
  it("n'affiche rien quand aucune œuvre n'est ouverte", () => {
    monter(null);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("présente l'œuvre ouverte : titre, salle, texte, importance, geste 2026 et source", () => {
    monter(reelle.id);
    const titre = screen.getByRole("heading", { level: 2, name: reelle.titre });
    const fiche = screen.getByRole("dialog", { name: reelle.titre });
    // Élément <dialog> natif, ouvert sans être modal (Sonar S6819).
    expect(fiche.tagName).toBe("DIALOG");
    expect(fiche).toHaveAttribute("open");
    // Téléphone : la fiche occupe le haut de l'écran et laisse le bas au copilote.
    expect(fiche).toHaveClass("max-h-[55dvh]", "sm:max-h-[calc(100dvh-1.5rem)]");
    expect(titre).toHaveFocus();
    expect(
      screen.getByText(`Salle Réalisé · ${reelle.annee} · ${reelle.statut}`),
    ).toBeInTheDocument();
    expect(screen.getByText(reelle.importance)).toBeInTheDocument();
    expect(screen.getByText(reelle.action2026)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: new URL(reelle.source!).hostname })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    expect(screen.queryByText(/Fiction/)).not.toBeInTheDocument();
  });

  it("signale clairement qu'une œuvre du futur est une fiction", () => {
    monter(imaginee.id);
    expect(screen.getByText(/Fiction : ce futur est imaginé/)).toBeInTheDocument();
  });

  it("ouvre le copilote, et se ferme avec Échap ou « Reprendre la visite »", () => {
    const onCopilote = monter(reelle.id);
    fireEvent.click(screen.getByRole("button", { name: "Demander au copilote" }));
    expect(onCopilote).toHaveBeenCalledOnce();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByText("Œuvre ouverte : aucune")).toBeInTheDocument();
  });

  it("reprend la visite en recapturant la souris", () => {
    monter(reelle.id);
    const reprendre = screen.getByRole("button", { name: "Reprendre la visite" });
    expect(reprendre.matches(SELECTEUR_ENTRER)).toBe(true);
    fireEvent.click(reprendre);
    expect(screen.getByText("Œuvre ouverte : aucune")).toBeInTheDocument();
  });

  it("crédite l'image : auteur, licence avec son lien, modifications et fichier original", () => {
    monter("iphone");
    expect(screen.getByText(/Image : Carl Berkeley/)).toHaveTextContent(
      "Redimensionnée et convertie en WebP",
    );
    expect(screen.getByRole("link", { name: "CC BY-SA 2.0" })).toHaveAttribute(
      "href",
      "https://creativecommons.org/licenses/by-sa/2.0",
    );
    expect(screen.getByRole("link", { name: "Fichier original" }).getAttribute("href")).toMatch(
      /^https:\/\/commons\.wikimedia\.org\//,
    );
  });

  it("indique qu'une illustration est générée par IA", () => {
    monter("fusion");
    expect(screen.getByText(/Image : Illustration générée par IA \(ChatGPT\)/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Fichier original" })).not.toBeInTheDocument();
  });

  it("renvoie vers la page de tous les crédits sans quitter la visite", () => {
    monter("iphone");
    const lien = screen.getByRole("link", { name: "Tous les crédits" });
    expect(lien).toHaveAttribute("href", "/credits");
    expect(lien).toHaveAttribute("target", "_blank");
  });
});
