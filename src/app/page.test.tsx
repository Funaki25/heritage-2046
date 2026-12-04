import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("page d'accueil", () => {
  it("présente le musée et ses 3 salles dans l'ordre, avec leur période", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Héritage 2046" })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Salles du musée" });
    const salles = within(nav).getAllByRole("listitem");
    expect(salles).toHaveLength(3);
    expect(salles[0]).toHaveTextContent(/Réalisé.*2006-2025/);
    expect(salles[1]).toHaveTextContent(/En cours.*2026/);
    expect(salles[2]).toHaveTextContent(/Imaginé.*2027-2046.*Fiction assumée/);
    expect(salles[0]).not.toHaveTextContent("Fiction");
  });

  it("affiche le chiffre du registre et son contrôle Data Detective", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Registre des collections" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(
      "25 œuvres exposées (résultat à vérifier)",
    );
    expect(screen.getByRole("button", { name: "Peut-on s'y fier ?" })).toBeInTheDocument();
  });

  it("mène à la page de la Veilleuse", () => {
    render(<Home />);
    expect(screen.getByRole("region", { name: "La Veilleuse" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir la Veilleuse en direct" })).toHaveAttribute(
      "href",
      "/sentinelle",
    );
  });

  it("propose d'entrer dans le musée 3D", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: "Entrer dans le musée" })).toHaveAttribute(
      "href",
      "/visite",
    );
  });

  it("présente le copilote de visite, utilisable sans quitter l'accueil", () => {
    render(<Home />);
    const copilote = screen.getByRole("region", { name: "Copilote de visite" });
    expect(within(copilote).getByLabelText("Œuvre")).toBeInTheDocument();
    expect(
      within(copilote).getByRole("button", { name: "Qui a gagné le Mondial 2038 ?" }),
    ).toBeInTheDocument();
  });

  it("donne sur téléphone un grand bouton d'entrée facile à toucher", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: "Entrer dans le musée" })).toHaveClass(
      "w-full",
      "py-3",
      "sm:w-auto",
    );
  });

  it("relie en pied de page le copilote, les crédits des images et le code source", () => {
    render(<Home />);
    const pied = screen.getByRole("contentinfo");
    expect(
      within(pied).getByRole("link", { name: "Comment marche notre copilote ?" }),
    ).toHaveAttribute("href", "/copilote");
    expect(within(pied).getByRole("link", { name: "Crédits des images" })).toHaveAttribute(
      "href",
      "/credits",
    );
    expect(within(pied).getByRole("link", { name: "Code source" })).toHaveAttribute(
      "href",
      "https://github.com/Funaki25/heritage-2046",
    );
  });
});
