import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("page d'accueil", () => {
  it("présente le musée et ses 3 salles dans l'ordre", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Héritage 2046" })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Salles du musée" });
    const salles = within(nav)
      .getAllByRole("listitem")
      .map((li) => li.textContent);
    expect(salles).toEqual([
      "Réalisé (2006-2025)",
      "En cours (2026)",
      "Imaginé (2027-2046) : fiction assumée",
    ]);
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
    expect(screen.getByRole("link", { name: /La Veilleuse/ })).toHaveAttribute(
      "href",
      "/sentinelle",
    );
  });

  it("propose d'entrer dans le musée 3D", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: "Entrer dans le musée 3D" })).toHaveAttribute(
      "href",
      "/visite",
    );
  });
});
